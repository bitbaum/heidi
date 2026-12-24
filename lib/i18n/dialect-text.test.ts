import { test } from "node:test";
import assert from "node:assert/strict";
import { COURSES, courseById, type Course } from "../course/registry.ts";
import { packOf } from "../variety/active.ts";
import { check } from "../variety/check.ts";
import { ZURICH_GERMAN } from "../variety/packs/gsw-zh.ts";
import { COURSE_TEXT } from "./dictionaries/course-text.ts";
import { COURSE_TOPICS } from "./dictionaries/course-topics.ts";
import { DIALECT_TEXT } from "./dictionaries/course-text-dialect.ts";
import { courseWords, withCourse } from "./course-words.ts";
import { getDictionary } from "./index.ts";
import { LOCALES, type Locale } from "./locales.ts";

/**
 * NO DIALECT WHERE THE COURSE HAS NONE (`course-text-dialect.ts`).
 *
 * Walked 2026-12-17 in Swiss French, Swiss Italian, Romansh and Swiss Standard
 * German: «Direction: dialect → German» over the word list, «DIALECT →
 * MEANING» on every card, «Podcasts, shows and series in dialect» in the
 * menu, «Try the next line in dialect» at the Stammtisch, «formal, with
 * «Sie»» over French lines. The sentences a dialect course says live in one
 * place now; this holds that a course whose pack is no dialect (no `family`)
 * reads none of them, and that the shared sentence it reads instead makes no
 * dialect claim in any of the seven languages.
 */
function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
}

function at(dict: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((v, k) => (v as Record<string, unknown> | undefined)?.[k], dict);
}

const isDialect = (course: Course) => packOf(course).family !== undefined;
const DIALECT_COURSES = COURSES.filter(isDialect);
const OTHER_COURSES = COURSES.filter((course) => !isDialect(course));

/** The word for a dialect, and Zurich, in each interface language. */
const DIALECT_WORD: Record<Locale, RegExp> = {
  en: /\bdialects?\b|z[uü]rich/i,
  de: /dialekt|mundart|z[uü]rich/i,
  gsw: /dialäkt|mundart|züri/i,
  fr: /dialecte|zurich/i,
  it: /dialett|zurigo/i,
  rm: /dialect|idiom|turitg/i,
  ru: /диалект|цюрих/i,
};

test("there is a dialect course, and others to hold to this", () => {
  assert.ok(DIALECT_COURSES.length > 0 && OTHER_COURSES.length > 0);
});

test("the dialect-only sentences are written in all seven languages, each over a shared one", () => {
  const paths = new Set(leaves(DIALECT_TEXT.en).map(([path]) => path));
  for (const locale of LOCALES) assert.deepEqual(new Set(leaves(DIALECT_TEXT[locale]).map(([path]) => path)), paths, locale);
});

test("exactly the courses with a dialect family read the dialect sentences", () => {
  for (const course of COURSES) {
    for (const locale of LOCALES) {
      const own = COURSE_TEXT[course.id]?.[locale];
      const laid = leaves(DIALECT_TEXT[locale]).every(([path, value]) => at(own, path) === value);
      assert.equal(laid, isDialect(course), `${course.id} ${locale}`);
    }
  }
});

test("a course that is no dialect renders none of the dialect-only strings, and its own make no dialect claim", () => {
  const failures: string[] = [];
  for (const course of OTHER_COURSES) {
    for (const locale of LOCALES) {
      const dict = getDictionary(locale, course);
      for (const [path, value] of leaves(DIALECT_TEXT[locale])) {
        const shown = at(dict, path) as string;
        if (shown === withCourse(value, courseWords(course, locale))) failures.push(`${course.id} ${locale} ${path}: the dialect sentence`);
        else if (DIALECT_WORD[locale].test(shown)) failures.push(`${course.id} ${locale} ${path}: «${shown}»`);
      }
    }
  }
  assert.deepEqual(failures, []);
});

test("the Zurich course reads its dialect sentences word for word", () => {
  const zurich = courseById("gsw-zh")!;
  for (const locale of LOCALES) {
    const dict = getDictionary(locale, zurich);
    for (const [path, value] of leaves(DIALECT_TEXT[locale])) assert.equal(at(dict, path), withCourse(value, courseWords(zurich, locale)), `${locale} ${path}`);
  }
});

test("a register label names the course's own «you»: every course that reads the shared label has its pronouns", () => {
  for (const course of COURSES) {
    const pronouns = packOf(course).orthography.address;
    for (const locale of LOCALES) {
      const { formal, informal } = getDictionary(locale, course).situationRun.registers;
      const tokens = formal.includes("{polite}") && informal.includes("{familiar}");
      if (tokens) assert.ok(pronouns, `${course.id} reads «${formal}» and its pack names no polite «you»`);
      else assert.ok(!/\{\w+\}/.test(formal + informal), `${course.id} ${locale}: a token left in «${formal}» / «${informal}»`);
    }
  }
  assert.equal(packOf(courseById("fr-ch")!).orthography.address?.polite, "vous");
  assert.equal(packOf(courseById("it-ch")!).orthography.address?.polite, "Lei");
  assert.equal(packOf(courseById("rm")!).orthography.address?.polite, "Vus");
});

test("the Swiss German that the other courses read passes Heidi's own dialect gate", () => {
  // The gate test (`gsw.test.ts`) reads the Zurich course's Swiss German; a
  // sentence only the other courses read is held here, the same way.
  const zurich = getDictionary("gsw", courseById("gsw-zh")!);
  const failures: string[] = [];
  for (const course of OTHER_COURSES) {
    const dict = getDictionary("gsw", course);
    for (const [path, value] of leaves(dict)) {
      if (at(zurich, path) === value) continue;
      // The block that IS the German one (`learning`), the chat's examples in the taught language, and words of it inside «…».
      if (path.startsWith("learning.") || path.startsWith("mail.") || path.startsWith("chat.examples")) continue;
      // A grammar topic nobody has written in Swiss German yet is read in German, on purpose (`topicWords`): the
      // reader's written language, not a dialect sentence gone wrong. One that IS written in Swiss German is held.
      const topic = /^grammar\.topics\.([^.]+)\./.exec(path)?.[1];
      if (topic && COURSE_TOPICS[course.id] && !COURSE_TOPICS[course.id]!.gsw?.[topic]) continue;
      // The course's name, filled in, is the taught language's or German's, not a dialect form.
      const text = value.replace(/«[^»]*»/g, "«»").replace(courseWords(course, "gsw").variety!, "").replace(courseWords(course, "gsw").varietyIn!, "");
      const findings = check(text, ZURICH_GERMAN, "dispreferred").findings;
      if (findings.length > 0) failures.push(`${course.id} ${path}: ${findings.map((f) => f.form).join(", ")}`);
    }
  }
  assert.deepEqual([...new Set(failures)], []);
});
