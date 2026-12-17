import { test } from "node:test";
import assert from "node:assert/strict";
import { FR_CH_TEXT, IT_CH_TEXT, RM_TEXT } from "./dictionaries/course-text-from-zero.ts";
import { getDictionary } from "./index.ts";
import { COURSES, DEFAULT_COURSE } from "../course/registry.ts";
import { check } from "../variety/check.ts";
import { ZURICH_GERMAN } from "../variety/packs/gsw-zh.ts";
import { bridgeHeading, displayFor } from "../variety/display.ts";

/**
 * The words the courses entered from zero say in their own way
 * (`dictionaries/course-text-from-zero.ts`): what a learner of each reads, and
 * the Swiss German ones held to Heidi's own dialect gate, as the shared
 * dictionary's are (`gsw.test.ts`).
 */
function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
}

test("a learner of Swiss French reads English meanings labelled so, no dialect excuse, the course's own chat examples", () => {
  const french = COURSES.find((c) => c.id === "fr-ch")!;
  const fr = getDictionary("fr", french);
  // The heading over a meaning names the bridge actually shown (`bridgeHeading`, `variety/display.ts`).
  assert.equal(bridgeHeading(displayFor(french).bridgeTag, fr.situationRun.follow), "En anglais");
  assert.doesNotMatch(fr.situationRun.turn.speakNote, /dialecte/);
  assert.match(fr.chat.examples[0]!.text, /apéro/);
  assert.equal(fr.chat.examples[1]!.kind, "compose", "the shared request stays between the two");
  assert.match(getDictionary("en", french).home.headline, /Swiss French/);
  assert.equal(bridgeHeading(displayFor(DEFAULT_COURSE).bridgeTag, getDictionary("en", DEFAULT_COURSE).situationRun.follow), "In German");
  // Swiss Standard German is learnt from zero with an English bridge too: «По-немецки» stood over English.
  const standard = COURSES.find((c) => c.id === "de-ch")!;
  assert.equal(bridgeHeading(displayFor(standard).bridgeTag, getDictionary("ru", standard).situationRun.follow), "По-английски");
});

test("the Swiss German words of the courses from zero pass Heidi's own dialect gate", () => {
  const failures: string[] = [];
  for (const [course, text] of Object.entries({ "fr-ch": FR_CH_TEXT, "it-ch": IT_CH_TEXT, rm: RM_TEXT })) {
    for (const [path, value] of leaves(text.gsw)) {
      // The chat's example messages are the taught language, not Swiss German.
      if (path.startsWith("chat.examples")) continue;
      // A word inside «…» is the taught language's, quoted.
      const findings = check(value.replace(/«[^»]*»/g, "«»"), ZURICH_GERMAN, "dispreferred").findings;
      if (findings.length > 0) failures.push(`${course} ${path}: ${findings.map((f) => f.form).join(", ")}`);
    }
  }
  assert.deepEqual(failures, []);
});

test("the writing path of Swiss French and Swiss Italian says how its own language is written, not German", () => {
  // Walked 2026-12-17: «ss instead of the sharp s, « », 14.30 Uhr» over Swiss French convention questions.
  const german = /(?<!\p{L})ss(?!\p{L})|Uhr(?!\p{L})|Standard German|Hochdeutsch|Hochdütsch|allemand standard|tedesco standard|tudestg standard|литературн/iu;
  for (const id of ["fr-ch", "it-ch"]) {
    const course = COURSES.find((c) => c.id === id)!;
    for (const locale of ["en", "de", "gsw", "fr", "it", "rm", "ru"] as const) {
      const t = getDictionary(locale, course).writing;
      for (const text of [t.title, t.lead, ...Object.values(t.lessons)]) assert.doesNotMatch(text, german, `${id} ${locale}: ${text}`);
    }
  }
});
