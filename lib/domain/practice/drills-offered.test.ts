import { test } from "node:test";
import assert from "node:assert/strict";
import { COURSES } from "../../course/registry.ts";
import { courseData } from "../../course/data.ts";
import { DRILL_SKILLS } from "./scope.ts";
import { offeredDrills } from "./mode.ts";

test("a drill is offered only where its sitting has questions, in every course", () => {
  const offered: Record<string, string[]> = {};
  for (const course of COURSES) {
    const data = courseData(course.id);
    const drills = offeredDrills(data.pool.sittingPool);
    offered[course.id] = drills.map((d) => d.id);
    for (const d of drills) assert.ok(d.count > 0, `${course.id}: ${d.id}`);
    for (const id of DRILL_SKILLS.filter((s) => !offered[course.id]!.includes(s))) {
      assert.equal(data.pool.sittingPool({ kind: "skill", id }).length, 0, `${course.id}: ${id} has questions and is not offered`);
    }
  }
  // Measured 2026-12-17: the Zurich course fills all four; Swiss Italian fills none of them.
  assert.deepEqual(offered["gsw-zh"], [...DRILL_SKILLS]);
  assert.deepEqual(offered["it-ch"], []);
});
