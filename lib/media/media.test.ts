import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { PHOTOS, PHOTO_IDS } from "../config/photos.ts";
import { hashOf, keysOf, sourceFiles } from "../../scripts/media/build-photos.mjs";
import { decide, servedRight, withBase } from "../../scripts/media/ensure.mjs";
import { variantKeys } from "../../scripts/media/upload-photos.mjs";
import { IMAGE_OPTIMISER_LIMITS, imagesConfig } from "../../next.config.mjs";
import manifest from "./manifest.json" with { type: "json" };
import blurs from "./blurs.json" with { type: "json" };
import { FORMATS, WIDTHS, createPhotoLoader, mediaBase, pickWidth, stemOf, variantKey, widthsFor } from "./variants.mjs";

const PUBLIC = new URL("../../public/", import.meta.url);
const photos: Record<string, { hash: string; width: number; height: number; widths: number[] }> = manifest.photos;
const blur: Record<string, string> = blurs;

test("every photograph in the registry has every variant in the manifest, named for its current bytes", () => {
  for (const id of PHOTO_IDS) {
    const { src, width, height } = PHOTOS[id];
    const stem = stemOf(src);
    assert.ok(stem, `${id}: ${src} is not a photograph's path`);
    const entry = photos[stem];
    assert.ok(entry, `${id}: ${stem} is not in lib/media/manifest.json — run node scripts/media/build-photos.mjs --manifest`);
    const bytes = readFileSync(new URL(`.${src}`, PUBLIC));
    assert.equal(entry.hash, hashOf(bytes), `${id}: the manifest names an older ${src} — run node scripts/media/build-photos.mjs --manifest`);
    assert.deepEqual([entry.width, entry.height], [width, height], `${id}: size`);
    assert.deepEqual(entry.widths, widthsFor(width), `${id}: rendered widths`);
    const keys = keysOf(stem, entry).map((k: { key: string }) => k.key);
    assert.equal(keys.length, entry.widths.length * FORMATS.length);
    for (const w of entry.widths) for (const f of FORMATS) assert.ok(keys.includes(`photos/${stem}.${entry.hash}/${w}.${f}`), `${id}: ${w} ${f}`);
    assert.match(blur[stem] ?? "", /^data:image\/webp;base64,/u, `${id}: no blur`);
    assert.ok(blur[stem]!.length < 1200, `${id}: a blur of ${blur[stem]!.length} characters is not small`);
  }
});

test("the manifest lists exactly the sources, and the upload sends exactly its keys", () => {
  assert.deepEqual(Object.keys(photos).sort(), sourceFiles().map((f: string) => f.replace(/\.webp$/u, "")).sort());
  assert.deepEqual(new Set(Object.keys(photos)), new Set(PHOTO_IDS.map((id) => stemOf(PHOTOS[id].src))), "a source no page uses, or a page's photo with no source");
  assert.deepEqual(Object.keys(blur).sort(), Object.keys(photos).sort());
  const keys = variantKeys(manifest);
  assert.equal(new Set(keys).size, keys.length);
  for (const key of keys) assert.match(key, /^photos\/[a-z0-9-]+\.[0-9a-f]{12}\/\d+\.(avif|webp)$/u);
});

test("the widths and the key scheme are Solon's", () => {
  assert.deepEqual([...WIDTHS], [640, 960, 1280, 1920, 2560]);
  assert.deepEqual(widthsFor(1600), [640, 960, 1280, 1600]);
  assert.deepEqual(widthsFor(1920), [640, 960, 1280, 1920]);
  assert.deepEqual(widthsFor(3000), [640, 960, 1280, 1920, 2560]);
  assert.deepEqual(widthsFor(500), [500]);
  assert.equal(variantKey("zurich-tram", { hash: "0123456789ab" }, 960, "avif"), "photos/zurich-tram.0123456789ab/960.avif");
});

test("the loader names the nearest rendered width in the bucket, and leaves everything else alone", () => {
  const m = { photos: { "zurich-tram": { hash: "0123456789ab", width: 1600, height: 900, widths: [640, 960, 1280, 1600] } } };
  const avif = createPhotoLoader({ manifest: m, base: "https://media.example.test/heidi/" });
  assert.equal(avif({ src: "/photos/zurich-tram.webp", width: 750 }), "https://media.example.test/heidi/photos/zurich-tram.0123456789ab/960.avif");
  assert.equal(avif({ src: "/photos/zurich-tram.webp", width: 2560 }), "https://media.example.test/heidi/photos/zurich-tram.0123456789ab/1600.avif");
  const webp = createPhotoLoader({ manifest: m, base: "https://media.example.test", format: "webp" });
  assert.equal(webp({ src: "/photos/zurich-tram.webp", width: 640 }), "https://media.example.test/photos/zurich-tram.0123456789ab/640.webp");
  // An image the manifest does not know is its own file: /_next/image is off with a custom loader.
  assert.equal(avif({ src: "/icon.png", width: 640 }), "/icon.png");
  // No base: next/image's own optimiser, as before.
  const local = createPhotoLoader({ manifest: m, base: undefined });
  assert.equal(local({ src: "/photos/zurich-tram.webp", width: 640, quality: 85 }), "/_next/image?url=%2Fphotos%2Fzurich-tram.webp&w=640&q=85");
  assert.equal(mediaBase("not a url"), null);
  assert.equal(mediaBase("  "), null);
  assert.equal(pickWidth([640, 960], 961), 960);
});

test("the custom loader is on only with a base, so the box's optimiser keeps working without one", () => {
  for (const base of [undefined, "", "  ", "not a url"]) {
    const c = imagesConfig(base) as { loader?: string; deviceSizes?: number[] };
    assert.equal(c.loader, undefined, String(base));
    assert.equal(c.deviceSizes, undefined, String(base));
  }
  const on = imagesConfig("https://media.example.test") as { loader?: string; loaderFile?: string; deviceSizes: number[] };
  assert.equal(on.loader, "custom");
  assert.equal(on.loaderFile, "./lib/media/loader.mjs");
  assert.deepEqual(on.deviceSizes, [...WIDTHS]);
});

test("the box's own optimiser encodes WebP only, one image at a time, with no sharp cache", () => {
  for (const base of [undefined, "https://media.example.test"]) {
    assert.deepEqual((imagesConfig(base) as { formats: string[] }).formats, ["image/webp"], String(base));
  }
  assert.deepEqual({ ...IMAGE_OPTIMISER_LIMITS }, { imgOptConcurrency: 1, imgOptOperationCache: false, imgOptSequentialRead: true });
});

const S3 = { PHOTOS_S3_ENDPOINT: "https://x.r2.cloudflarestorage.com", PHOTOS_S3_BUCKET: "b", PHOTOS_S3_ACCESS_KEY_ID: "k", PHOTOS_S3_SECRET_ACCESS_KEY: "s" };

test("the build turns the bucket on only with everything it needs, and an explicit base wins", () => {
  assert.equal(decide({}).action, "off");
  assert.equal(decide({ ...S3, MEDIA_PUBLIC_BASE: "https://media.example.test" }).action, "off", "not on a laptop's build");
  const local = decide({ SELF_HOST: "1", ...S3 });
  assert.equal(local.action, "local");
  assert.match(local.reason, /MEDIA_PUBLIC_BASE/u);
  const partial = decide({ SELF_HOST: "1", PHOTOS_S3_BUCKET: "b", MEDIA_PUBLIC_BASE: "https://media.example.test" });
  assert.equal(partial.action, "local");
  assert.match(partial.reason, /PHOTOS_S3_ENDPOINT, PHOTOS_S3_ACCESS_KEY_ID, PHOTOS_S3_SECRET_ACCESS_KEY/u);
  assert.equal(decide({ SELF_HOST: "1", ...S3, MEDIA_PUBLIC_BASE: "not a url" }).action, "local");
  assert.deepEqual(decide({ SELF_HOST: "1", ...S3, MEDIA_PUBLIC_BASE: "https://media.example.test/" }), { action: "ensure", reason: "photographs from https://media.example.test", base: "https://media.example.test" });
  const override = decide({ SELF_HOST: "1", NEXT_PUBLIC_MEDIA_BASE: "https://cdn.example.test" });
  assert.equal(override.action, "override");
  assert.equal(override.base, "https://cdn.example.test");
});

test("the base is written into .env.production.local, and taken out again, keeping the other lines", () => {
  assert.equal(withBase("", "https://m.test"), "NEXT_PUBLIC_MEDIA_BASE=https://m.test\n");
  assert.equal(withBase("A=1", "https://m.test"), "A=1\nNEXT_PUBLIC_MEDIA_BASE=https://m.test\n");
  assert.equal(withBase("A=1\nNEXT_PUBLIC_MEDIA_BASE=https://old.test\nB=2\n", "https://m.test"), "A=1\nB=2\nNEXT_PUBLIC_MEDIA_BASE=https://m.test\n");
  assert.equal(withBase("A=1\nNEXT_PUBLIC_MEDIA_BASE=https://old.test\n", null), "A=1\n");
  assert.equal(withBase("", null), "");
});

test("a probe counts only as a 200 with the variant's own type", () => {
  assert.ok(servedRight(200, "image/webp", "webp"));
  assert.ok(servedRight(200, "image/webp; charset=binary", "webp"));
  assert.ok(!servedRight(200, "text/html", "webp"), "a landing page is not the photograph");
  assert.ok(!servedRight(404, "image/webp", "webp"));
  assert.ok(!servedRight(200, null, "webp"));
});
