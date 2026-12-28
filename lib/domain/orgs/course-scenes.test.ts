import { test } from "node:test";
import assert from "node:assert/strict";
import { COURSES, offered } from "../../course/registry.ts";
import { SITUATIONS } from "../../situations/active.ts";
import { ORG_WORDS } from "../../i18n/dictionaries/org-course.ts";
import { LOCALES } from "../../i18n/locales.ts";
import { orgScenes } from "./course-scenes.ts";
import { exampleCourse, exampleLead } from "./example.ts";
import { orgStarts } from "./start.ts";

const NOW = new Date("2026-12-28T09:00:00.000Z");

test("every area the owner can choose has situations in Zurich German, and a course with a check has them in its language", () => {
  for (const { id } of SITUATIONS) assert.ok(orgScenes(id, "gsw-zh").length > 0, id);
  const open = COURSES.filter(offered).map((course) => course.id);
  for (const { id } of SITUATIONS) for (const start of orgStarts({ sector: id, courses: open })) if (start.check) assert.ok(orgScenes(id, start.course).length > 0, `${id} ${start.course}`);
});

test("the public example follows the rules of a real team, and none of its links joins one", () => {
  const lead = exampleLead(NOW, "de", "Seeblick");
  assert.equal(lead.stage, "second-check");
  assert.doesNotMatch(lead.joinUrl + lead.courseUrl, /org\/join|me\/course/);
  assert.deepEqual([exampleCourse(NOW).path.step, exampleCourse(NOW).path.reached], ["practise", 5]);
});

test("every language has every word, with the same blanks to fill", () => {
  const blanks = (text: string) => [...text.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort();
  for (const locale of LOCALES) {
    for (const [part, words] of Object.entries(ORG_WORDS.de)) {
      for (const [key, german] of Object.entries(words)) {
        const text = (ORG_WORDS[locale] as Record<string, Record<string, string>>)[part]?.[key];
        assert.ok(text?.trim(), `${locale} ${part}.${key}`);
        assert.deepEqual(blanks(text), blanks(german), `${locale} ${part}.${key}`);
      }
    }
  }
});
