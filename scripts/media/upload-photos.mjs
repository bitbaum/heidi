#!/usr/bin/env node
/**
 * Put every photograph's variants in the bucket BY HAND (Cloudflare R2): for
 * a run from a laptop. The deploy does not need it — its build does the same
 * by itself (`ensure.mjs`).
 *
 *   node scripts/media/upload-photos.mjs            # dry run: says what it would do
 *   node scripts/media/upload-photos.mjs --upload   # does it
 *
 * Renders any variant not yet in `.media/` first (`build-photos.mjs`), then
 * sends each key the manifest (`lib/media/manifest.json`) promises:
 * `photos/<name>.<hash>/<width>.<avif|webp>`, with its Content-Type and a
 * year-long, immutable Cache-Control. IDEMPOTENT: an object already there
 * with the same bytes is skipped, so a second run uploads nothing; a dry run
 * with the settings present asks the bucket, so it says exactly what would go.
 *
 *   PHOTOS_S3_ENDPOINT           https://<account>.r2.cloudflarestorage.com
 *   PHOTOS_S3_BUCKET             the bucket
 *   PHOTOS_S3_ACCESS_KEY_ID      an R2 API token's key id
 *   PHOTOS_S3_SECRET_ACCESS_KEY  and its secret
 *   PHOTOS_S3_REGION             optional; R2 takes "auto"
 *
 * It refuses while the manifest in git is not the sources' (run
 * `build-photos.mjs --manifest` and commit).
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { FORMATS, variantKey } from "../../lib/media/variants.mjs";
import { MANIFEST, OUT, describeAll, loadSharp, manifestText, renderMissing } from "./build-photos.mjs";
import { contentTypeOf, exists, put, settings } from "./s3.mjs";

const DIR = fileURLToPath(new URL("../../public/photos/", import.meta.url));

/** The sources in `public/photos/`: what the variants are rendered from. */
export function photoFiles(dir = DIR) {
  return readdirSync(dir)
    .filter((file) => statSync(join(dir, file)).isFile() && contentTypeOf(file))
    .sort();
}

/** Every object key a manifest promises, in a stable order. */
export function variantKeys(manifest = JSON.parse(readFileSync(MANIFEST, "utf8"))) {
  return Object.entries(manifest.photos).flatMap(([name, entry]) => entry.widths.flatMap((w) => FORMATS.map((format) => variantKey(name, entry, w, format))));
}

async function main() {
  const upload = process.argv.includes("--upload");
  const s = settings();
  if (upload && !s) {
    console.error("PHOTOS_S3_ENDPOINT, PHOTOS_S3_BUCKET, PHOTOS_S3_ACCESS_KEY_ID and PHOTOS_S3_SECRET_ACCESS_KEY are needed to upload.");
    process.exitCode = 1;
    return;
  }
  const sharp = await loadSharp();
  const { manifest } = await describeAll(sharp);
  if (manifestText(manifest) !== readFileSync(MANIFEST, "utf8")) {
    console.error("lib/media/manifest.json is not the photographs in public/photos/: run node scripts/media/build-photos.mjs --manifest, commit, and run this again.");
    process.exitCode = 1;
    return;
  }
  const made = await renderMissing(sharp, manifest);
  if (made) console.log(`${made} variants rendered into .media/.`);
  if (!s) console.log("Dry run without bucket settings: listing what would be uploaded.");
  else if (!upload) console.log(`Dry run against ${s.bucket}: nothing is written. Add --upload to write.`);
  const keys = variantKeys(manifest);
  let sent = 0;
  let skipped = 0;
  let bytes = 0;
  for (const key of keys) {
    const body = readFileSync(join(OUT, key));
    bytes += body.length;
    if (s && (await exists(s, key, createHash("md5").update(body).digest("hex")))) {
      skipped++;
      continue;
    }
    if (!upload) {
      console.log(`would  ${key}  ${contentTypeOf(key)}  ${Math.round(body.length / 1024)} KB`);
      continue;
    }
    await put(s, key, body);
    sent++;
    console.log(`put    ${key}  ${contentTypeOf(key)}  ${Math.round(body.length / 1024)} KB`);
  }
  console.log(`${keys.length} variants (${Math.round(bytes / 1024 / 1024)} MB): ${upload ? `${sent} uploaded` : `${keys.length - skipped} to upload`}, ${skipped} already there.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
