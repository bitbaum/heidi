import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { PHOTOS, PHOTO_IDS, type Photo } from "./photos.ts";

const PUBLIC = fileURLToPath(new URL("../../public", import.meta.url));
const ALLOWED = new Set(["Public domain", "CC0 1.0", "CC BY 2.0", "CC BY 4.0", "CC BY-SA 2.0", "CC BY-SA 3.0", "CC BY-SA 4.0"]);

test("every photo names its author, its licence and the page both can be checked on", () => {
  assert.ok(PHOTO_IDS.length > 0);
  for (const id of PHOTO_IDS) {
    const photo: Photo = PHOTOS[id];
    assert.ok(photo.author.trim(), `${id}: no author`);
    assert.ok(photo.file.trim(), `${id}: no Commons file name`);
    assert.ok(ALLOWED.has(photo.licence), `${id}: "${photo.licence}" is not a licence this site may use`);
    assert.match(photo.page, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, `${id}: the source is not a Commons file page`);
    if (photo.licence === "Public domain") continue;
    assert.match(photo.licenceUrl ?? "", /^https:\/\/creativecommons\.org\//, `${id}: a Creative Commons licence without its link`);
  }
});

test("every photo's file is there, is the size it says, and is small enough for a phone", () => {
  for (const id of PHOTO_IDS) {
    const photo: Photo = PHOTOS[id];
    // A remote address is not a file in this repository; nothing to stat.
    if (!photo.src.startsWith("/")) continue;
    const path = `${PUBLIC}${photo.src}`;
    assert.ok(existsSync(path), `${id}: ${photo.src} is registered and not in public/`);
    assert.match(photo.src, /\.webp$/, `${id}: not WebP`);
    assert.ok(statSync(path).size < 250 * 1024, `${id}: ${Math.round(statSync(path).size / 1024)} KB — over 250 KB`);
    assert.ok(photo.width > 0 && photo.height > 0, `${id}: no dimensions`);
  }
});

test("every photo is described in every language", () => {
  for (const locale of LOCALES) {
    const alt = getDictionary(locale).photos.alt;
    for (const id of PHOTO_IDS) assert.ok(alt[id]?.trim(), `${locale}: no alt text for ${id}`);
  }
});

test("every photo resolves to its file today, and under the media base once one is set", async () => {
  const { photoSrc } = await import("./photos.ts");
  const { remotePatternFor } = await import("./media.ts");
  const { mediaRemotePatterns } = await import("../../next.config.mjs");
  for (const id of PHOTO_IDS) {
    // Unset (or empty): the file under public/, which must be there.
    for (const base of [undefined, "", "  "]) {
      const local = photoSrc(id, base);
      assert.equal(local, PHOTOS[id].src, `${id}: unset base`);
      assert.ok(existsSync(`${PUBLIC}${local}`), `${id}: ${local} is not in public/`);
    }
    // Set: <base>/photos/<file>, with or without a trailing slash or a path.
    const file = PHOTOS[id].src.replace(/^\/photos\//, "");
    assert.equal(photoSrc(id, "https://media.example.test"), `https://media.example.test/photos/${file}`);
    assert.equal(photoSrc(id, "https://media.example.test/"), `https://media.example.test/photos/${file}`);
    assert.equal(photoSrc(id, "https://cdn.example.test/heidi/"), `https://cdn.example.test/heidi/photos/${file}`);
  }
  // A value that is not an http(s) address is no base at all.
  assert.equal(photoSrc(PHOTO_IDS[0]!, "not a url"), PHOTOS[PHOTO_IDS[0]!].src);
  // next.config.mjs gives next/image the same host the photos resolve to.
  for (const base of [undefined, "", "https://media.example.test", "https://cdn.example.test/heidi/", "http://localhost:9000/b"]) {
    const pattern = remotePatternFor(base);
    assert.deepEqual(mediaRemotePatterns(base), pattern ? [pattern] : [], String(base));
  }
  for (const id of PHOTO_IDS) {
    const src = new URL(photoSrc(id, "https://cdn.example.test/heidi"));
    const [pattern] = mediaRemotePatterns("https://cdn.example.test/heidi");
    assert.equal(src.hostname, pattern.hostname);
    assert.ok(src.pathname.startsWith(pattern.pathname.replace("**", "")), `${id}: ${src.pathname} is outside ${pattern.pathname}`);
  }
});

/** A WebP file's own width and height, from its header (VP8, VP8L or VP8X). */
function webpSize(bytes: Buffer): [number, number] {
  const chunk = bytes.toString("ascii", 12, 16);
  if (chunk === "VP8X") return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)];
  if (chunk === "VP8L") {
    const bits = bytes.readUInt32LE(21);
    return [1 + (bits & 0x3fff), 1 + ((bits >> 14) & 0x3fff)];
  }
  return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
}

test("every photo's width and height are its file's own, which next/image lays out by", () => {
  for (const id of PHOTO_IDS) {
    const photo: Photo = PHOTOS[id];
    if (!photo.src.startsWith("/")) continue;
    assert.deepEqual(webpSize(readFileSync(`${PUBLIC}${photo.src}`)), [photo.width, photo.height], id);
  }
});
