import { test } from "node:test";
import assert from "node:assert/strict";
import type { Locale } from "../../i18n/locales.ts";
import type { Texts } from "../../i18n/hand-written.ts";
import { textIn } from "../../i18n/hand-written.ts";
import { ZURICH_CHECKPOINTS, ZURICH_LESSONS, ZURICH_PATHS, ZURICH_ROLE_PLAYS } from "./gsw-zh-guided.ts";
import { SWISS_STANDARD_CHECKPOINTS, SWISS_STANDARD_LESSONS, SWISS_STANDARD_PATHS, SWISS_STANDARD_ROLE_PLAYS } from "./de-ch-guided.ts";
import type { LearningPath } from "../../domain/paths/path.ts";

/**
 * The texts a guided path shows ABOUT its lessons (path names, goals, «why it
 * follows» lines, role plays, checkpoints) in the interface languages their
 * readers use. A learner of Zurich German on `/fr` read «Joining a
 * conversation» and «Work out where someone lives.» between French buttons
 * (walked 2026-12-17); Swiss Standard German on `/fr`, `/it` and `/rm` the same.
 */

type Lesson = Texts & { why?: Texts };

/** Every hand-written text of a course's guided paths, named for the failure message. */
function guidedTexts(
  paths: readonly LearningPath[],
  lessons: Readonly<Record<string, Lesson>>,
  rolePlays: Readonly<Record<string, Texts>>,
  checkpoints: Readonly<Record<string, Texts>>,
): [string, Texts][] {
  return [
    ...paths.map((path) => [`path ${path.id}`, path.title] as [string, Texts]),
    ...Object.entries(lessons).flatMap(([id, lesson]) => [
      [`goal ${id}`, lesson] as [string, Texts],
      ...(lesson.why ? [[`why ${id}`, lesson.why] as [string, Texts]] : []),
    ]),
    ...Object.entries(rolePlays).map(([id, text]) => [`role play ${id}`, text] as [string, Texts]),
    ...Object.entries(checkpoints).map(([id, text]) => [`checkpoint ${id}`, text] as [string, Texts]),
  ];
}

const ZURICH = guidedTexts(ZURICH_PATHS, ZURICH_LESSONS, ZURICH_ROLE_PLAYS, ZURICH_CHECKPOINTS);
const SWISS_STANDARD = guidedTexts(SWISS_STANDARD_PATHS, SWISS_STANDARD_LESSONS, SWISS_STANDARD_ROLE_PLAYS, SWISS_STANDARD_CHECKPOINTS);

function missing(texts: [string, Texts][], locales: readonly Locale[]): string[] {
  return texts.flatMap(([name, text]) => locales.filter((locale) => !text[locale]?.trim()).map((locale) => `${name}: ${locale}`));
}

test("every Zurich German guided text reads in French, Italian, Romansh and Russian", () => {
  assert.ok(ZURICH.length > 80, "the walk covers the whole pack");
  assert.deepEqual(missing(ZURICH, ["fr", "it", "rm", "ru"]), []);
});

test("every Swiss Standard German guided text reads in French, Italian and Romansh", () => {
  assert.ok(SWISS_STANDARD.length > 50, "the walk covers the whole pack");
  assert.deepEqual(missing(SWISS_STANDARD, ["fr", "it", "rm"]), []);
});

test("a reader on /fr sees the French goal, marked as French, not the English one", () => {
  assert.deepEqual(textIn(ZURICH_LESSONS.neighbours!, "fr"), { text: "Comprends où quelqu’un habite.", lang: "fr" });
  assert.equal(textIn(ZURICH_PATHS[0]!.title, "ru").lang, "ru");
});

/**
 * NO GUESSED GENDER, the dictionaries' rule (`i18n/register.test.ts`) for the
 * pack's texts: a Russian past tense right after «ты», an Italian «solo/sola»
 * or a French «seul(e)» names the reader's gender.
 */
test("no guided text guesses the reader's gender", () => {
  const guesses: [Locale, RegExp][] = [
    ["ru", /(?<![а-яё])ты (не )?[а-яё]+(л|лся|ёл|ёлся)(?![а-яё])|\((а|ла)\)/iu],
    ["it", /\b(solo|sola|da sol[oa])\b/i],
    ["fr", /\bseule?s?\b|\(e\)/i],
  ];
  assert.match("Ты сказал.", guesses[0]![1]);
  const found = [...ZURICH, ...SWISS_STANDARD].flatMap(([name, text]) =>
    guesses.filter(([locale, pattern]) => pattern.test((text[locale] ?? "").replace(/«[^»]*»/g, ""))).map(([locale]) => `${name}: ${locale}`),
  );
  assert.deepEqual(found, []);
});

test("every path, lesson, role play and checkpoint is written in each language the course is explained in", async () => {
  // French and Italian readers of the English course read «TRAVELLING IN ENGLISH» over their lesson (live, 2026-12-24).
  const { COURSES, offered } = await import("../../course/registry.ts");
  const { courseData } = await import("../../course/data.ts");
  const { explanationLocales } = await import("../../course/explained.ts");
  const { guidedFor } = await import("../guided.ts");
  const missing: string[] = [];
  for (const { id } of COURSES.filter(offered)) {
    const guided = guidedFor(courseData(id).pack);
    const texts = guidedTexts(guided.paths, guided.lessons, guided.rolePlays, guided.checkpoints);
    for (const locale of explanationLocales(id)) for (const [key, text] of texts) if (!(text as unknown as Record<string, unknown>)[locale]) missing.push(`${id} ${locale} ${key}`);
  }
  assert.deepEqual(missing, []);
});
