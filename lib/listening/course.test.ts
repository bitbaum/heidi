import { test } from "node:test";
import assert from "node:assert/strict";
import { COURSES, courseById } from "../course/registry.ts";
import { packOf } from "../variety/active.ts";
import { HEARD, LISTENING_SOURCES } from "./sources.ts";
import { earOf, inTarget, serves, sourcesFor, teachesStandard } from "./course.ts";
import { suggested } from "./suggested.ts";

/**
 * The listen page lists, per course, only the rows its learner can use
 * (`course.ts`). Walked 2026-12-17: Swiss German dialect media under «radio …
 * in dialect» in the Swiss French, Swiss Italian and Romansh courses.
 */
const pack = (id: string) => packOf(courseById(id)!);

test("every kind of row is heard in at least one language", () => {
  for (const [spoken, languages] of Object.entries(HEARD)) assert.ok(languages.length > 0, spoken);
});

test("the Zurich course keeps every row: the dialect, the German its learner has, and both", () => {
  assert.deepEqual(earOf(pack("gsw-zh")), { target: "gsw", sibling: "de" });
  assert.equal(sourcesFor(earOf(pack("gsw-zh"))).length, LISTENING_SOURCES.length);
  assert.equal(teachesStandard(earOf(pack("gsw-zh"))), false);
});

test("Swiss Standard German lists the rows confirmed as Standard German, never one that mixes in dialect", () => {
  const ear = earOf(pack("de-ch"));
  const rows = sourcesFor(ear);
  assert.ok(rows.length > 0);
  assert.deepEqual(new Set(rows.map((row) => row.spoken)), new Set(["standard"]));
  assert.deepEqual(rows.map((row) => row.id), LISTENING_SOURCES.filter((row) => row.spoken === "standard").map((row) => row.id));
  assert.ok(rows.every((row) => inTarget(ear, row)), "Standard German is this learner's target, not a bridge");
  assert.equal(teachesStandard(ear), true);
});

test("a course in another language lists none of this register", () => {
  for (const id of ["fr-ch", "it-ch", "rm"]) assert.deepEqual(sourcesFor(earOf(pack(id))), [], id);
});

test("every course's suggestions are rows it lists, and none is marked as the other language in Swiss Standard German", () => {
  for (const course of COURSES) {
    const ear = earOf(packOf(course));
    for (const { source } of suggested(packOf(course))) assert.ok(serves(ear, source), `${course.id}: ${source.id}`);
  }
  assert.ok(suggested(pack("de-ch")).every(({ candidate }) => !candidate.standard));
  assert.ok(suggested(pack("gsw-zh")).some(({ candidate }) => candidate.standard), "a Standard German row is still marked for a dialect learner");
});
