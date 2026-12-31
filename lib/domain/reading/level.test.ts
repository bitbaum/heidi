import { test } from "node:test";
import assert from "node:assert/strict";
import { courseData } from "../../course/data.ts";
import { ACTIVE_COURSE, COURSES } from "../../course/registry.ts";
import type { SituationPack } from "../../situations/pack.ts";
import { declaredLevel, ordered } from "./text.ts";

/**
 * HOW HARD A TEXT IS, by how its course is entered (`exchangeLevelFor`). A
 * course entered from zero was measured against its English gloss, found
 * nothing given away and put every text at 3: «easiest first» meant
 * «shortest first» (Swiss French, 18 texts at 3, 2026-12-17). Its writers
 * declared a CEFR band on every line; that is what levels it now.
 */

const pack = (levels: readonly ("A1" | "A2" | "B1" | undefined)[]): SituationPack =>
  ({
    situations: [{ id: "scene", phrases: levels.map((level, i) => ({ target: `t${i}`, bridge: `b${i}`, direction: "hear", source: "s", ...(level ? { level } : {}) })) }],
  }) as unknown as SituationPack;
const lines = (n: number) => Array.from({ length: n }, (_, line) => ({ target: `t${line}`, line }));

test("a declared level is the mean of its lines' bands, as practice's three steps", () => {
  assert.equal(declaredLevel([pack(["A1", "A1", "A1"])])("scene", lines(3)), 1);
  assert.equal(declaredLevel([pack(["A1", "A2", "A2"])])("scene", lines(3)), 2);
  assert.equal(declaredLevel([pack(["B1", "B1", "A2"])])("scene", lines(3)), 3);
});

test("a line that declares nothing adds nothing, and a text with no band at all is everyday speech", () => {
  assert.equal(declaredLevel([pack(["A1", undefined, undefined])])("scene", lines(3)), 1);
  assert.equal(declaredLevel([pack([undefined, undefined])])("scene", lines(2)), 3);
  assert.equal(declaredLevel([pack(["A1"])])("another scene", lines(1)), 3);
});

test("a course from zero whose lines declare bands has texts at more than one level, easiest first", () => {
  for (const id of ["de-ch", "fr-ch"]) {
    const shelf = courseData(id).reading.shelf;
    const levels = new Set(shelf.map((text) => text.level));
    assert.ok(levels.size >= 2, `${id}: every text at ${[...levels].join(", ")}`);
    assert.ok(levels.has(1), `${id}: no text at the first level`);
    assert.deepEqual(shelf.map((t) => t.id), ordered(shelf).map((t) => t.id), `${id}: not easiest first`);
  }
});

test("the default course is levelled by distance, as before: most texts at 3", () => {
  assert.equal(COURSES.find((c) => c.id === ACTIVE_COURSE.id)?.entry, "sibling");
  const shelf = courseData(ACTIVE_COURSE.id).reading.shelf;
  const at = (level: number) => shelf.filter((t) => t.level === level).length;
  // Two in five at 2 since the shared conversations joined the shelf (40 and 68, 2026-12-31); 18 and 43 before.
  assert.ok(at(2) >= 18 && at(3) > at(2) && at(2) + at(3) === shelf.length, `${at(2)} and ${at(3)} of ${shelf.length}`);
});
