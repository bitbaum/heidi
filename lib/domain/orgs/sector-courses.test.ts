import { test } from "node:test";
import assert from "node:assert/strict";
import { courseData } from "../../course/data.ts";
import { COURSES, offered } from "../../course/registry.ts";
import { SECTORS } from "../../config/sectors.ts";
import { organisationCourses, sceneIdsOf, sectorCourses } from "./sector-courses.ts";

const OPEN = COURSES.filter(offered).map((course) => course.id);

test("every situation a sector names is one its course has, each once", () => {
  for (const sector of SECTORS) {
    for (const id of Object.keys(sector.courseScenes)) assert.ok(OPEN.includes(id), `${sector.id} names ${id}, which is not open`);
    for (const course of OPEN) {
      const has = new Set(courseData(course).situations.flatMap((pack) => pack.situations).map((scene) => scene.id));
      const ids = sceneIdsOf(sector, course);
      assert.deepEqual(ids.filter((id) => !has.has(id)), [], `${sector.id} in ${course}`);
      assert.equal(new Set(ids).size, ids.length, `${sector.id} in ${course} names one twice`);
    }
  }
});

test("every sector can train in every open course, and the page says only what is there", () => {
  for (const sector of SECTORS) {
    const rows = sectorCourses(sector);
    assert.deepEqual(rows.map((row) => row.course), OPEN, sector.id);
    for (const row of rows) {
      assert.ok(row.situations > 0 && row.lines > row.situations, `${sector.id} ${row.course}`);
      assert.equal(row.check, courseData(row.course).bank.checks.has(sector.id), `${sector.id} ${row.course}`);
    }
  }
});

test("care is measured before and after in every open course", () => {
  const care = SECTORS.find((sector) => sector.id === "care")!;
  assert.deepEqual(sectorCourses(care).filter((row) => !row.check), []);
});

test("the hub names every open course", () => {
  assert.deepEqual(organisationCourses().map((course) => course.id), OPEN);
});
