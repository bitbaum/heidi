import { test } from "node:test";
import assert from "node:assert/strict";
import { courseData } from "../../course/data.ts";
import { COURSES, offered } from "../../course/registry.ts";
import { SECTORS } from "../../config/sectors.ts";
import { industryScenes } from "../../situations/industries/index.ts";
import { organisationCourses, sceneIdsOf, sectorCourses } from "./sector-courses.ts";

const OPEN = COURSES.filter(offered).map((course) => course.id);
/** English is no language of a place here: it is offered to a sector only where the course has that sector's work (offices, language schools). */
const EVERY_SECTOR = OPEN.filter((id) => id !== "en");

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

test("every sector can train in every open language of the country, in English where it has the scenes, and the page says only what is there", () => {
  for (const sector of SECTORS) {
    const rows = sectorCourses(sector);
    assert.deepEqual(rows.map((row) => row.course).filter((id) => id !== "en"), EVERY_SECTOR, sector.id);
    assert.equal(rows.some((row) => row.course === "en"), sceneIdsOf(sector, "en").length > 0, sector.id);
    for (const row of rows) {
      assert.ok(row.situations > 0 && row.lines > row.situations, `${sector.id} ${row.course}`);
      assert.equal(row.check, courseData(row.course).bank.checks.has(sector.id), `${sector.id} ${row.course}`);
    }
  }
});

test("an industry's situations reach its employers in every course that has them, without a list", () => {
  for (const sector of SECTORS) {
    for (const course of OPEN) {
      const has = new Set(courseData(course).situations.flatMap((pack) => pack.situations).map((scene) => scene.id));
      const offered = new Set(sceneIdsOf(sector, course));
      for (const id of (sector.industries ?? []).flatMap(industryScenes)) if (has.has(id)) assert.ok(offered.has(id), `${sector.id} in ${course} hides ${id}`);
    }
  }
});

test("a team that shares English at work can train in it", () => {
  assert.ok(sectorCourses(SECTORS.find((sector) => sector.id === "employers")!).some((row) => row.course === "en"));
});

test("care is measured before and after in every open course", () => {
  const care = SECTORS.find((sector) => sector.id === "care")!;
  assert.deepEqual(sectorCourses(care).filter((row) => !row.check), []);
});

test("the hub names every open course", () => {
  assert.deepEqual(organisationCourses().map((course) => course.id), OPEN);
});

test("a manager is told the languages a course is really explained in", async () => {
  const { explainedIn, explanationLocales } = await import("../../course/explained.ts");
  const { glossLocales } = await import("../../variety/packs/glosses/index.ts");
  for (const course of OPEN) {
    const told = explanationLocales(course);
    for (const locale of glossLocales(course)) assert.ok(told.includes(locale), `${course} hides ${locale}`);
    assert.equal(new Set(told).size, told.length, course);
  }
  assert.ok(!explanationLocales("en").includes("en"), "a course is not explained in the language it teaches");
  assert.equal(explainedIn("de-ch", "de"), "Englisch, Französisch, Italienisch oder Russisch");
});
