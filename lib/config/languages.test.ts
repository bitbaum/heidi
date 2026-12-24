import { test } from "node:test";
import assert from "node:assert/strict";
import { COURSES } from "../course/registry.ts";
import { PLANNED_LANGUAGES, SWISS_LANGUAGES } from "./languages.ts";

test("a language marked written names a course that exists and is still closed", () => {
  for (const language of SWISS_LANGUAGES.filter((l) => l.status === "written")) {
    const course = COURSES.find((c) => "course" in language && c.id === language.course);
    assert.ok(course, `${language.id}: no course ${"course" in language ? language.course : "(none)"}`);
    assert.equal(course.status, "building", `${language.id}: its course is open; mark it available`);
  }
});

test("an available language with a course names one that is offered", () => {
  for (const language of SWISS_LANGUAGES.filter((l) => l.status === "available" && "course" in l)) {
    const course = COURSES.find((c) => "course" in language && c.id === language.course);
    assert.ok(course && course.status === undefined, `${language.id}: its course is not offered`);
  }
});

test("every closed course of the registry shows on the languages page as written", () => {
  const written: string[] = SWISS_LANGUAGES.flatMap((l) => ("course" in l ? [l.course] : []));
  for (const course of COURSES.filter((c) => c.status === "building")) assert.ok(written.includes(course.id), `${course.id} is not on /languages`);
});

test("written languages still take a wish: only the available one does not", () => {
  assert.deepEqual(PLANNED_LANGUAGES.map((l) => l.id), SWISS_LANGUAGES.filter((l) => l.status !== "available").map((l) => l.id));
});
