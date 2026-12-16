import { test } from "node:test";
import assert from "node:assert/strict";
import { COURSES } from "../course/registry.ts";
import { LOCALES, getDictionary } from "./index.ts";
import { de } from "./dictionaries/de.ts";
import { en } from "./dictionaries/en.ts";
import { fr } from "./dictionaries/fr.ts";
import { gsw } from "./dictionaries/gsw.ts";
import { it } from "./dictionaries/it.ts";
import { rm } from "./dictionaries/rm.ts";
import { ru } from "./dictionaries/ru.ts";
import { COURSE_TOKEN, courseWords } from "./course-words.ts";

const RAW = { de, en, fr, gsw, it, rm, ru } as const;

/**
 * Where a dictionary may name a course outright: pages ABOUT one place or
 * one dialect (the dialect pages, photos of Zurich, films, the about page)
 * and course content still kept in the dictionaries (`practice.lessons`,
 * `grammar.topics`, the situation scenes), which belongs in the pack and is
 * listed in docs/product/scale-audit-2026-12-14.md as such. Everything else is
 * product interface, and names the course through a token.
 */
const ABOUT_A_PLACE = new Set([
  "reading", "dialects", "dialect", "photos", "listening", "languages", "technology", "contribute", "culture",
  "about", "vision", "research", "method", "home", "footer", "meta", "nav", "organisations", "privacy",
]);
const COURSE_CONTENT = [/^situations\.(scenes|domains)\./, /^practice\.lessons\./, /^grammar\.(topics|bands|lead)/, /^warmup\.(lead|resultTitle)$/, /originExample$/];

/**
 * Strings that name Swiss Standard German as the language the course is NOT:
 * what a voice really speaks, the bridge a learner may answer in, «write it
 * in the standard language, not dialect». Since Swiss Standard German became
 * a course of its own (`de-ch`, building), its name matches; a `{variety}`
 * token here would print the active course, the opposite of what is meant.
 */
const NOT_THE_COURSE = new Set(["voice.claim.swissStandard", "voice.settingsBody", "speaking.varietyBridge", "chat.moves.swiss.say"]);

/**
 * Strings that name the language the INTERFACE is in, to its reader: «this
 * text does not exist in Romansh yet», «you got this link because you speak
 * Romansh». Since Romansh became a course of its own (`rm`, building), its
 * name matches; a `{variety}` token here would print the course being
 * learnt, not the language being read.
 */
const THE_READERS_LANGUAGE = new Set(["language.notYet", "interfaceReview.intro"]);

function interfaceKey(key: string): boolean {
  if (ABOUT_A_PLACE.has(key.split(".")[0]!)) return false;
  if (NOT_THE_COURSE.has(key)) return false;
  if (THE_READERS_LANGUAGE.has(key)) return false;
  return !COURSE_CONTENT.some((re) => re.test(key));
}

function strings(value: unknown, at = ""): [string, string][] {
  if (typeof value === "string") return [[at, value]];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => strings(v, at ? `${at}.${k}` : k));
  return [];
}

test("no interface string names a course; it says {variety} and the course fills it", () => {
  for (const locale of LOCALES) {
    const names = COURSES.flatMap((course) => {
      const words = courseWords(course, locale);
      return Object.values(words).filter((w) => w.length >= 4);
    });
    const found = strings(RAW[locale])
      .filter(([k]) => interfaceKey(k))
      .filter(([, v]) => names.some((n) => v.toLocaleLowerCase(locale).includes(n.toLocaleLowerCase(locale))))
      .map(([k, v]) => `${locale} ${k}: ${v.slice(0, 80)}`);
    assert.deepEqual(found, [], "write the course name as a token (lib/i18n/course-words.ts)");
  }
});

test("every course gives every form the dictionaries use, in every locale", () => {
  for (const locale of LOCALES) {
    const used = new Set<string>();
    for (const [, v] of strings(RAW[locale])) for (const m of v.matchAll(COURSE_TOKEN)) used.add(m[1]!);
    for (const course of COURSES) {
      const words = courseWords(course, locale);
      const missing = [...used].filter((t) => !(t in words));
      assert.deepEqual(missing, [], `${course.id} has no ${locale} form for these tokens`);
    }
  }
});

test("the served dictionary has no token left", () => {
  for (const locale of LOCALES) {
    const left = strings(getDictionary(locale)).filter(([, v]) => new RegExp(COURSE_TOKEN.source).test(v));
    assert.deepEqual(left.map(([k]) => k), []);
  }
});

test("courseWords: capitalised twins, English when a locale has no names", () => {
  const w = courseWords({ names: { en: { name: "Zurich German", in: "in Zurich German" }, fr: { name: "zurichois", in: "en zurichois" } } }, "fr");
  assert.equal(w.Variety, "Zurichois");
  assert.equal(w.VarietyIn, "En zurichois");
  assert.equal(courseWords({ names: { en: { name: "Bernese", in: "in Bernese" } } }, "ru").variety, "Bernese");
});
