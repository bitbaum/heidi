import { test } from "node:test";
import assert from "node:assert/strict";
import { COURSES } from "../course/registry.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { PLANNED_LANGUAGES, STATUS_LABEL_MAX, SWISS_LANGUAGES, type LanguageStatus, type SwissLanguage } from "./languages.ts";

/** Read as the type says it, not as today's rows: with every course open, no row is «written», and the rule must still be there for the next one. */
const ROWS: readonly SwissLanguage[] = SWISS_LANGUAGES;

test("a language marked written names a course that exists and is still closed", () => {
  for (const language of ROWS.filter((l) => l.status === "written")) {
    const course = COURSES.find((c) => c.id === language.course);
    assert.ok(course, `${language.id}: no course ${language.course ?? "(none)"}`);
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

test("a status label fits its one line on the narrowest phone, in every interface language", () => {
  const states: LanguageStatus[] = ["available", "written", "planned"];
  const long: string[] = [];
  for (const course of COURSES) {
    for (const locale of LOCALES) {
      const labels = getDictionary(locale, course).languages.status;
      for (const state of states) {
        // The available one is shown with «✓ » in front of it.
        const shown = (state === "available" ? "✓ " : "") + labels[state];
        if ([...shown].length > STATUS_LABEL_MAX) long.push(`${course.id} ${locale} ${state}: «${shown}» is ${[...shown].length} letters`);
      }
    }
  }
  assert.deepEqual(long, []);
});
