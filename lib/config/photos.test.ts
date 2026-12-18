import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { COURSES, DEFAULT_COURSE } from "../course/registry.ts";
import { situationsFor } from "../situations/active.ts";
import { COURSE_PHOTOS, PHOTOS, PHOTO_IDS, coursePhotos, readingPhotos, scenePhotos, type Photo, type PhotoId } from "./photos.ts";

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

// A SOURCE, not what a reader downloads: the reader gets a variant rendered
// from it at the width the screen needs (lib/media/). Sharp enough to render
// a 1920-pixel variant from, small enough for the repository.
test("every photo's file is there, is WebP, and is a sensible source", () => {
  for (const id of PHOTO_IDS) {
    const photo: Photo = PHOTOS[id];
    // A remote address is not a file in this repository; nothing to stat.
    if (!photo.src.startsWith("/")) continue;
    const path = `${PUBLIC}${photo.src}`;
    assert.ok(existsSync(path), `${id}: ${photo.src} is registered and not in public/`);
    assert.match(photo.src, /\.webp$/, `${id}: not WebP`);
    assert.ok(statSync(path).size < 400 * 1024, `${id}: ${Math.round(statSync(path).size / 1024)} KB — over 400 KB`);
    assert.ok(photo.width <= 1920, `${id}: ${photo.width} pixels wide — a source needs no more than 1920`);
    assert.ok(photo.width > 0 && photo.height > 0, `${id}: no dimensions`);
  }
});

test("every photo is described in every language", () => {
  for (const locale of LOCALES) {
    const alt = getDictionary(locale).photos.alt;
    for (const id of PHOTO_IDS) assert.ok(alt[id]?.trim(), `${locale}: no alt text for ${id}`);
  }
});

test("every photo's source is its file in public/, which every loader takes", async () => {
  const { photoSrc } = await import("./photos.ts");
  for (const id of PHOTO_IDS) {
    assert.equal(photoSrc(id), PHOTOS[id].src);
    assert.ok(existsSync(`${PUBLIC}${photoSrc(id)}`), `${id}: ${photoSrc(id)} is not in public/`);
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

/** Every picture a course's pages can open with. */
function openersOf(course: string): Set<PhotoId> {
  const photos = coursePhotos(course);
  const places = [photos.place, photos.situations, readingPhotos(course), ...Object.values(photos.domains ?? {}), ...Object.values(photos.scenes ?? {})];
  return new Set(places.flatMap((place) => [place.light, place.dark]));
}

// The deployment's own course opened on these before courses had pictures of
// their own (2026-12-17), and must still: scene, domain, light, dark, position.
const ZURICH_OPENERS: readonly (readonly [string, string, PhotoId, PhotoId, string])[] = [
  ["tram", "everyday", "tramEvening", "tramEvening", "38% 50%"],
  ["municipality", "everyday", "townHallDay", "townHallDay", "50% 50%"],
  ["asking-the-way", "everyday", "stationDay", "stationDim", "70% 50%"],
  ["badi", "everyday", "badiDay", "badiDay", "50% 60%"],
  ["bakery", "everyday", "bakeryDay", "bakeryDay", "30% 50%"],
  ["restaurant", "everyday", "guildHousesDay", "guildHousesNight", "72% 50%"],
  ["apero", "everyday", "lakeDay", "zurichNight", "50% 50%"],
  ["small-talk", "everyday", "lakeDay", "zurichNight", "50% 50%"],
  ["verein", "everyday", "clubDay", "clubDay", "30% 50%"],
  ["post-office", "everyday", "postDay", "postDay", "88% 50%"],
  ["neighbours", "everyday", "courtyardDay", "courtyardDay", "40% 50%"],
  ["laundry-room", "everyday", "courtyardDay", "courtyardDay", "40% 50%"],
  ["buenzli", "everyday", "courtyardDay", "courtyardDay", "40% 50%"],
  ["handover", "care", "lakeDay", "zurichNight", "50% 50%"],
  ["shopping", "everyday", "zurichDay", "limmatNight", "35% 50%"],
  ["team-meeting", "employers", "zurichDay", "limmatNight", "35% 50%"],
];

test("the deployment's own course opens where it always has", () => {
  const own = DEFAULT_COURSE.id;
  for (const [scene, domain, light, dark, position] of ZURICH_OPENERS) {
    const photo = scenePhotos(scene, domain, own);
    assert.deepEqual([photo.light, photo.dark, photo.position], [light, dark, position], scene);
  }
  assert.equal(scenePhotos("tram", "everyday", own).night, true);
  assert.deepEqual(coursePhotos(own).situations, { light: "guildHousesDay", dark: "guildHousesNight", position: "72% 50%" });
  assert.deepEqual(readingPhotos(own), { light: "lakeDay", dark: "limmatNight", position: "50% 50%" });
});

test("the reading page opens in its course's place, not in Zurich", () => {
  for (const course of Object.keys(COURSE_PHOTOS)) {
    assert.deepEqual(readingPhotos(course), coursePhotos(course).reading ?? coursePhotos(course).place, course);
  }
  assert.deepEqual(readingPhotos("a-course-with-no-pictures"), coursePhotos("a-course-with-no-pictures").place);
});

test("no other course opens on the deployment's own course's places, and one with no pictures opens on Switzerland's", () => {
  const own = openersOf(DEFAULT_COURSE.id);
  for (const course of [...Object.keys(COURSE_PHOTOS), "a-course-with-no-pictures"]) {
    if (course === DEFAULT_COURSE.id) continue;
    const borrowed = [...openersOf(course)].filter((id) => own.has(id));
    assert.deepEqual(borrowed, [], `${course} opens on the default course's places`);
  }
  assert.deepEqual(coursePhotos("a-course-with-no-pictures"), coursePhotos("another-course-with-none"));
});

test("a course's pictures are keyed by its own id, scenes and domains", () => {
  for (const [id, photos] of Object.entries(COURSE_PHOTOS)) {
    const course = COURSES.find((c) => c.id === id);
    assert.ok(course, `${id}: not a course (lib/course/registry.ts)`);
    const packs = situationsFor({ tag: course.pack });
    const domains = new Set(packs.map((pack) => pack.id));
    const scenes = new Set(packs.flatMap((pack) => pack.situations.map((s) => s.id)));
    for (const domain of Object.keys(photos.domains ?? {})) assert.ok(domains.has(domain), `${id}: no domain ${domain}`);
    for (const scene of Object.keys(photos.scenes ?? {})) assert.ok(scenes.has(scene), `${id}: no scene ${scene}`);
  }
});
