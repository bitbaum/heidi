import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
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
