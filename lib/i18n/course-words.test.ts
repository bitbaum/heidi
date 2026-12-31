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
import { COURSE_TOKEN, courseListWords, courseWords, withCourse } from "./course-words.ts";
import { MOMENTS } from "../situations/moments/index.ts";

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
 * learnt, not the language being read. English became a course too (`en`,
 * building): the languages a text exists in, the reader's languages, the
 * language explanations are given in and the label of an English meaning are
 * the same kind of name. The voice that would read with «an English mouth» is
 * the wrong voice for every course but English, which says its own sentence.
 * The microphone names the reader's language while it listens for it
 * (`chat.micListening`); where it listens for the course, a token names it.
 */
const THE_READERS_LANGUAGE = new Set([
  "language.notYet", "language.byDesign", "interfaceReview.intro", "vocabulary.known.names.en", "situationRun.follow.english", "chat.explanationsIn", "voice.claim.none", "chat.micListening",
]);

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
      const words = { ...courseWords(course, locale), ...courseListWords(COURSES, locale) };
      const missing = [...used].filter((t) => !(t in words));
      assert.deepEqual(missing, [], `${course.id} has no ${locale} form for these tokens`);
    }
  }
});

test("the lists of open and coming courses follow the registry, in every locale", () => {
  const courses = [
    { names: { en: { name: "A", in: "" }, rm: { name: "talian", in: "" } } },
    { names: { en: { name: "B", in: "" }, rm: { name: "englais", in: "" } } },
    { names: { en: { name: "C", in: "" } }, status: "building" as const },
  ];
  assert.deepEqual(courseListWords(courses, "en"), { openCourses: "A and B", nextCourses: "C" });
  assert.equal(courseListWords(courses, "rm").openCourses, "talian ed englais");
  assert.equal(courseListWords(courses, "ru").openCourses, "A и B");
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

/**
 * A course's name fills the slot whole (A06). Russian strings once read «на
 * {varietyPrep} немецком», which only works where the name is an adjective
 * of German: Romansh read «на романшском немецком», Swiss Standard German «на
 * швейцарском литературном немецком немецком». The course's forms now carry
 * their noun; no string may add the language after (or before) the token.
 * Italian «tedesco» and French «allemand» are held the same way.
 */
const LANGUAGE_AFTER_TOKEN: Partial<Record<keyof typeof RAW, RegExp>> = {
  ru: /\{[vV]ariety\w*\}\s+(?:[а-яё]+\s+)?немецк|немецк[а-яё]*\s+\{[vV]ariety\w*\}/u,
  it: /\{(?:[vV]ariety|[tT]heVariety|[oO]fTheVariety)\w*\}\s+(?:\p{L}+\s+)?tedesc|tedesc\p{L}*\s+\{[vV]ariety\w*\}/u,
  fr: /\{[vV]ariety\w*\}\s+(?:\p{L}+\s+)?allemand|allemand\p{L}*\s+\{[vV]ariety\w*\}/u,
};

test("no string names German beside the course's token: the course's own forms fill the slot", () => {
  for (const [locale, pattern] of Object.entries(LANGUAGE_AFTER_TOKEN)) {
    const found = strings(RAW[locale as keyof typeof RAW]).filter(([, v]) => pattern!.test(v)).map(([k, v]) => `${locale} ${k}: ${v.slice(0, 80)}`);
    assert.deepEqual(found, [], "write the token alone; the course's forms carry the noun (lib/course/registry.ts)");
  }
});

test("filled for every course, a Russian sentence never doubles the language's noun", () => {
  for (const course of COURSES) {
    const doubled = strings(getDictionary("ru", course)).filter(([, v]) => /(немецк|французск|итальянск|романшск)[а-яё]*\s+немецк/u.test(v));
    assert.deepEqual(doubled.map(([k, v]) => `${course.id} ${k}: ${v.slice(0, 80)}`), []);
  }
});

test("French joins the small word before a course whose name starts with a vowel", () => {
  const english = COURSES.find((c) => c.id === "en")!;
  const french = COURSES.find((c) => c.id === "fr-ch")!;
  const words = courseWords(english, "fr");
  assert.equal(withCourse("Combien de {variety} comprends-tu ?", words), "Combien d’anglais comprends-tu ?");
  assert.equal(withCourse("Le {variety}, au {variety}, du {variety}", words), "L’anglais, à l’anglais, de l’anglais");
  assert.equal(withCourse("Entraîne-toi {varietyIn}", words), "Entraîne-toi en anglais");
  assert.equal(withCourse("Combien de {variety} ?", courseWords(french, "fr")), "Combien de français de Suisse romande ?");
  const left = strings(getDictionary("fr", english)).filter(([, v]) => /(?<!\p{L})(le|de|du|au|que) anglais/iu.test(v));
  assert.deepEqual(left, []);
});

test("a shared situation has its title in every dictionary, whatever the course", () => {
  for (const locale of LOCALES) for (const moment of MOMENTS) assert.ok((getDictionary(locale).situations.scenes as Record<string, { title: string } | undefined>)[moment.id]?.title, `${locale} ${moment.id}`);
});
