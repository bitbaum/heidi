#!/usr/bin/env node
/**
 * Render every photograph in `public/photos/` into the fixed widths and
 * formats of `lib/media/variants.mjs`, and write the manifest the loader reads.
 *
 *   node scripts/media/build-photos.mjs             # the manifest, and variants into .media/
 *   node scripts/media/build-photos.mjs --manifest  # the manifest only (no variants written)
 *   node scripts/media/build-photos.mjs --check     # exit 1 when the manifest is not the sources'
 *
 * The manifest (`lib/media/manifest.json`, with the inline blurs beside it in
 * `lib/media/blurs.json`) IS in git: the site is built with it, and
 * `lib/media/media.test.ts` holds it to the sources. The variants are not:
 * the deploy's build renders and uploads the ones the bucket lacks by itself
 * (`ensure.mjs`), and `.media/` is only for a run by hand (`upload-photos.mjs`).
 *
 * Imports nothing from the app (see `lib/media/variants.mjs`).
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ENCODER, FORMATS, variantKey, widthsFor } from "../../lib/media/variants.mjs";

export const SOURCES = fileURLToPath(new URL("../../public/photos/", import.meta.url));
export const OUT = fileURLToPath(new URL("../../.media/", import.meta.url));
export const MANIFEST = fileURLToPath(new URL("../../lib/media/manifest.json", import.meta.url));
export const BLURS = fileURLToPath(new URL("../../lib/media/blurs.json", import.meta.url));

/** The first twelve hex characters of the source's sha256: the hash in its variants' keys. */
export function hashOf(bytes) {
  return createHash("sha256").update(bytes).digest("hex").slice(0, 12);
}

/** The photographs: every WebP source in `public/photos/`, by name. */
export function sourceFiles(dir = SOURCES) {
  return readdirSync(dir)
    .filter((file) => /^[a-z0-9-]+\.webp$/u.test(file))
    .sort();
}

/** A manifest entry, from a source's bytes and its own size. */
export function describe(bytes, { width, height }) {
  return { hash: hashOf(bytes), width, height, widths: widthsFor(width) };
}

/** Every variant an entry promises: its key, width and format. */
export function keysOf(name, entry) {
  return entry.widths.flatMap((width) => FORMATS.map((format) => ({ key: variantKey(name, entry, width, format), width, format })));
}

/** The manifest as written: two-space JSON and a final newline, like Solon's. */
export function manifestText(manifest) {
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

/** Sharp, set for a small box: one thread, no cache. */
export async function loadSharp() {
  const { default: sharp } = await import("sharp");
  sharp.concurrency(1);
  sharp.cache(false);
  return sharp;
}

/** One variant's bytes, rendered in memory. */
export async function renderVariant(sharp, bytes, width, format) {
  const pipeline = sharp(bytes).resize({ width, withoutEnlargement: true });
  return (format === "avif" ? pipeline.avif(ENCODER.avif) : pipeline.webp(ENCODER.webp)).toBuffer();
}

/** Read every source: the manifest, and a small blur of each. */
export async function describeAll(sharp) {
  const manifest = { photos: {} };
  const blurs = {};
  for (const file of sourceFiles()) {
    const name = file.replace(/\.webp$/u, "");
    const bytes = readFileSync(join(SOURCES, file));
    const meta = await sharp(bytes).metadata();
    manifest.photos[name] = describe(bytes, { width: meta.width, height: meta.height });
    const blur = await sharp(bytes).resize({ width: ENCODER.blur.width }).webp({ quality: ENCODER.blur.quality }).toBuffer();
    blurs[name] = `data:image/webp;base64,${blur.toString("base64")}`;
  }
  return { manifest, blurs };
}

/** Render into `.media/` every variant of the manifest not there yet; returns how many were written. */
export async function renderMissing(sharp, manifest) {
  let made = 0;
  for (const [name, entry] of Object.entries(manifest.photos)) {
    const bytes = readFileSync(join(SOURCES, `${name}.webp`));
    for (const { key, width, format } of keysOf(name, entry)) {
      const path = join(OUT, key);
      if (existsSync(path)) continue;
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, await renderVariant(sharp, bytes, width, format));
      made++;
    }
  }
  return made;
}

async function main() {
  const check = process.argv.includes("--check");
  const manifestOnly = process.argv.includes("--manifest");
  const sharp = await loadSharp();
  const { manifest, blurs } = await describeAll(sharp);
  const text = manifestText(manifest);
  if (check) {
    const held = existsSync(MANIFEST) ? readFileSync(MANIFEST, "utf8") : "";
    if (held !== text) {
      console.error("lib/media/manifest.json is not the photographs in public/photos/: run node scripts/media/build-photos.mjs --manifest");
      process.exitCode = 1;
      return;
    }
    console.log(`manifest matches ${Object.keys(manifest.photos).length} photographs.`);
    return;
  }
  writeFileSync(MANIFEST, text);
  writeFileSync(BLURS, manifestText(blurs));
  const made = manifestOnly ? 0 : await renderMissing(sharp, manifest);
  console.log(`${Object.keys(manifest.photos).length} photographs; manifest written${manifestOnly ? "" : `, ${made} variants rendered into .media/`}.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
