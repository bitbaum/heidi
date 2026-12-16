import { test } from "node:test";
import assert from "node:assert/strict";
import { COURSES } from "./registry.ts";
import { courseData } from "./data.ts";
import { courseLean, leanTable, startLean } from "./lean.ts";

test("each course's lean table holds only its own practisable scenes and its own words", () => {
  for (const course of COURSES) {
    const data = courseData(course.id);
    const table = courseLean(data);
    const scenes = new Set(data.pool.practisable.scene);
    const words = new Set((data.pack.vocabulary ?? []).map((w) => w.target));
    for (const field of Object.values(table.interests)) {
      for (const id of field.scenes) assert.ok(scenes.has(id), `${course.id}: ${id}`);
      for (const word of field.words) assert.ok(words.has(word), `${course.id}: word ${word}`);
    }
    for (const ids of [...Object.values(table.reasons), ...Object.values(table.goals)]) for (const id of ids) assert.ok(scenes.has(id), `${course.id}: ${id}`);
  }
});

test("built from its inputs alone: a goal leans only to paths marked for it, and unpractisable scenes are dropped", () => {
  const table = leanTable({
    fields: { sport: { scenes: ["badi", "gone"], words: ["Ball"] }, games: { scenes: [], words: [] } },
    scenes: [{ id: "badi", reasons: ["everyday"] }, { id: "office", reasons: ["work"] }],
    paths: [{ lessons: ["office"], goals: ["start"] }, { lessons: ["badi"] }],
    practisable: ["badi", "office"],
  });
  assert.deepEqual(table.interests, { sport: { scenes: ["badi"], words: ["Ball"] } });
  assert.deepEqual(table.reasons, { everyday: ["badi"], work: ["office"] });
  assert.deepEqual(table.goals, { start: ["office"] });
  assert.deepEqual(startLean({ ...table, interests: { sport: { scenes: [], words: ["a", "b", "c"] } } }).interests.sport!.words, ["a"]);
});
