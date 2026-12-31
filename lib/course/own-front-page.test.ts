import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES, type Locale } from "../i18n/locales.ts";
import { courseData } from "./data.ts";
import { courseOffers, unoffered } from "./offers.ts";
import { COURSES, offered } from "./registry.ts";

/**
 * A COURSE'S FRONT PAGE AND MENU SPEAK OF THAT COURSE, in every site language.
 *
 * The front page was written for the dialect course and every other course
 * inherited it: a Russian reader who had chosen English read «Диалект, на
 * который можно положиться», «читает каждую цюрихскую строку», Zurich's
 * sound rules and the care home whose residents keep «the Zurich German of
 * their childhood», under a tab that said «понимать швейцарский немецкий»
 * (seen live, 2026-12-28). With four courses open that is how a product
 * stops saying what it teaches.
 *
 * So the dialect's sections are drawn for a course taught beside a language
 * its learner knows (`entry: "sibling"`), and what every other course draws
 * may not name the dialect or its city. The words are checked, not the
 * intent: a new sentence on the front page is read by this test in seven
 * languages the day it is written.
 */

/** How each site language names the dialect course, its family and its city. */
const DIALECTS: Readonly<Record<Locale, RegExp>> = {
  en: /dialect|zurich|swiss german/i,
  de: /dialekt|mundart|zür[ic]|schweizerdeutsch/i,
  gsw: /dialäkt|mundart|züri|schwiizerdütsch/i,
  fr: /dialecte|zurich|suisse allemand/i,
  it: /dialett|zurig|svizzero tedesco/i,
  rm: /dialect|turitg|tudestg svizzer/i,
  ru: /диалект|цюрих|швейцарск\S* немецк/i,
};

/** What the front page draws only for a dialect course (`home-view.tsx`, `sibling`), and the dialect pages' own words kept under `home`. */
const DIALECT_ONLY = new Set(["trust", "problems", "correspondencesTitle", "dialectTitle", "dialectBody", "dialectPlanned", "dialectOthers", "dialectLead"]);
const DIALECT_ONLY_POINTS = new Set(["review", "reviewBody"]);

/** Every string under a value, with the path it sits at. */
function strings(value: unknown, path: string): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => strings(v, `${path}.${k}`));
  return [];
}

const FROM_ZERO = COURSES.filter((course) => offered(course) && course.entry !== "sibling");

test("there are courses from zero to hold, and a dialect course they are held apart from", () => {
  assert.ok(FROM_ZERO.length >= 3, "the English, French and Standard German courses are open");
  assert.ok(COURSES.some((course) => offered(course) && course.entry === "sibling"));
});

test("the line the front page shows is explained by its own meaning", () => {
  // The Italian page said «C'è un'azione sul caffè.» means "Are you coming over tonight?": the dialect line's meaning (seen live, 2026-12-31).
  const own = COURSES.find((course) => course.entry === "sibling")!;
  for (const course of FROM_ZERO) {
    if (!courseData(course.id).display.showcase) continue;
    for (const locale of LOCALES) assert.notEqual(getDictionary(locale, course).home.demo.meaning, getDictionary(locale, own).home.demo.meaning, `${course.id} ${locale}`);
  }
});

test("the front page of a course from zero names no dialect and no Zurich, in any site language", () => {
  const found: string[] = [];
  for (const course of FROM_ZERO) {
    for (const locale of LOCALES) {
      const dict = getDictionary(locale, course);
      const home = Object.entries(dict.home).filter(([key]) => !DIALECT_ONLY.has(key));
      const drawn: [string, string][] = [
        ["meta.title", dict.meta.title],
        ...home.flatMap(([key, value]) =>
          key === "orgPoints"
            ? Object.entries(value as Record<string, string>).filter(([point]) => !DIALECT_ONLY_POINTS.has(point)).map(([point, text]): [string, string] => [`home.orgPoints.${point}`, text])
            : strings(value, `home.${key}`),
        ),
        // The lead of «for organisations» on such a page, and the phone row to the visitor's page.
        ["organisations.heroLead", dict.organisations.heroLead],
        ["nav.blurbs.welcome", dict.nav.blurbs.welcome],
      ];
      for (const [path, text] of drawn) if (DIALECTS[locale].test(text)) found.push(`${course.id} ${locale} ${path}: «${text}»`);
    }
  }
  assert.deepEqual(found, [], `a course from zero speaks of the dialect on its front page:\n  ${found.join("\n  ")}`);
});

test("the screens a learner of such a course uses every day do not ask about Swiss German or list the dialect check", () => {
  // «What do you need Swiss German for?» stood over the situations of the English course, and its settings said
  // «the two-minute check and the dialect check need no account» of a course that has neither.
  const found: string[] = [];
  for (const course of FROM_ZERO) {
    for (const locale of LOCALES) {
      const dict = getDictionary(locale, course);
      const drawn: [string, string][] = [
        ["mySituations.title", dict.mySituations.title],
        ["settings.accountBody", dict.settings.accountBody],
        ["auth.notSignedInBody", dict.auth.notSignedInBody],
      ];
      for (const [path, text] of drawn) {
        if (DIALECTS[locale].test(text)) found.push(`${course.id} ${locale} ${path}: «${text}»`);
        assert.doesNotMatch(text, /\{[vV]ariety|\{[tT]heVariety/, `${course.id} ${locale} ${path}: a name was not filled in`);
      }
    }
  }
  assert.deepEqual(found, [], `a course from zero speaks of the dialect on a learner's screen:\n  ${found.join("\n  ")}`);
  // The corrections of the voice settings are about forms of another dialect: drawn for a course whose check tells them apart.
  const settings = readFileSync(new URL("../../app/[locale]/settings/page.tsx", import.meta.url), "utf8");
  assert.match(settings, /<VoiceSection t=\{dict\.voice\} corrections=\{data\.display\.speech\.dialectGate\} \/>/);
});

test("its tab names the course, not Swiss German", () => {
  for (const course of FROM_ZERO) {
    for (const locale of LOCALES) {
      const dict = getDictionary(locale, course);
      const own = getDictionary(locale).meta.title;
      assert.notEqual(dict.meta.title, own, `${course.id} ${locale}: the tab still reads «${own}»`);
      assert.doesNotMatch(dict.meta.title, /\{/, `${course.id} ${locale}: a name was not filled in: «${dict.meta.title}»`);
      assert.match(dict.meta.title, /^Heidi — \S/, `${course.id} ${locale}: «${dict.meta.title}»`);
    }
  }
});

test("its menu describes no page by the dialect", () => {
  const found: string[] = [];
  for (const course of FROM_ZERO) {
    const hidden: readonly string[] = unoffered(courseOffers(courseData(course.id)));
    assert.ok(hidden.includes("dialect"), `${course.id}: the dialect pages are in the menu of a course without dialects`);
    for (const locale of LOCALES) {
      for (const [page, text] of Object.entries(getDictionary(locale, course).nav.blurbs)) {
        if (!hidden.includes(page) && DIALECTS[locale].test(text)) found.push(`${course.id} ${locale} nav.blurbs.${page}: «${text}»`);
      }
    }
  }
  assert.deepEqual(found, [], `a menu line of a course from zero speaks of the dialect:\n  ${found.join("\n  ")}`);
});

test("the front page draws the dialect's sections for a dialect course only, with that course's own examples", () => {
  const page = readFileSync(new URL("../../app/[locale]/home-view.tsx", import.meta.url), "utf8");
  assert.match(page, /const sibling = !front && course\.course\.entry === "sibling";/);
  assert.match(page, /\{sibling && <TrustSection [^>]*variety=\{course\.display\}/);
  assert.match(page, /\{sibling && <ProblemsSection /);
  assert.match(page, /\{course\.display\.correspondences\.length > 0 && \(/);
  assert.match(page, /<CorrespondenceFigure correspondences=\{course\.display\.correspondences\} \/>/);
  assert.match(page, /\{offers\.dialects && <RowLink href=\{href\(locale, "dialect"\)\}/);
  // The care home's argument and the recording are the dialect course's; the figures are the visitor's course's.
  assert.match(page, /lead=\{sibling \? dict\.situations\.domains\.care\.lead : dict\.organisations\.heroLead\}/);
  assert.match(page, /const care = course\.domains\.find\(/);
  assert.doesNotMatch(page, /\bDOMAINS\b|\bDISPLAY\b/, "the front page reads the deployment's course, not the visitor's");
  // The examples and the sound rules are handed in: neither component may read the deployment's.
  for (const file of ["home/trust-section.tsx", "dialect/correspondence-figure.tsx"]) {
    const code = readFileSync(new URL(`../../app/[locale]/_components/${file}`, import.meta.url), "utf8");
    assert.doesNotMatch(code, /import \{[^}]*\bDISPLAY\b[^}]*\} from/, `${file} reads the deployment's course`);
  }
});

test("the tab's title is read from the visitor's course", () => {
  const layout = readFileSync(new URL("../../app/[locale]/layout.tsx", import.meta.url), "utf8");
  assert.match(layout, /const dict = await pageDictionary\(isLocale\(raw\) \? raw : DEFAULT_LOCALE\);\s[\s\S]{0,400}title: \{ default: dict\.meta\.title/);
});
