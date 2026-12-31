import { test } from "node:test";
import { readdirSync, readFileSync } from "node:fs";
import { getDictionary } from "../i18n/index.ts";
import { explainedLine, explainedTo } from "./choice.ts";
import assert from "node:assert/strict";
import { COURSES, offered } from "./registry.ts";
import { packOf } from "../variety/active.ts";
import { bridgeLanguageTag } from "../variety/pack.ts";
import { guidedFor } from "../variety/guided.ts";
import { glossLocales, loadGlosses } from "../variety/packs/glosses/index.ts";
import { COURSE_TOPICS, topicWords } from "../i18n/dictionaries/course-topics.ts";
import { textIn, type Texts } from "../i18n/hand-written.ts";
import { LOCALES, READ_IN } from "../i18n/locales.ts";
import { germanOrEnglish, readIn, unwrittenIn, writtenIn } from "./read-in.ts";

/**
 * ONE LANGUAGE PAIR PER SCREEN, FOR EVERY COURSE AND EVERY SITE LANGUAGE.
 *
 * A learner chooses what they learn and the language Heidi speaks to them
 * in. Where a course is not written in that language they get ONE other,
 * named on the screen (`read-in.ts`). A Russian reader of the English course
 * had three: Russian buttons, English goals and rules, German translations.
 *
 * No line below names a course it checks, except the table of what each
 * reader gets, which is the record a person reads and changes on purpose.
 */
const LIVE = COURSES.filter(offered);

/** The texts a course writes by hand (`hand-written.ts`): whatever carries a German and an English string. */
function handWritten(value: unknown, found: Texts[] = []): Texts[] {
  if (Array.isArray(value)) for (const item of value) handWritten(item, found);
  else if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.de === "string" && typeof record.en === "string") found.push(record as unknown as Texts);
    for (const inner of Object.values(record)) handWritten(inner, found);
  }
  return found;
}

function textsOf(course: (typeof COURSES)[number]): Texts[] {
  const { paths, rolePlays, lessons, checkpoints } = guidedFor(packOf(course));
  return handWritten([paths, rolePlays, lessons, checkpoints]);
}

/**
 * WHAT EACH READER GETS, by course and site language: the language the
 * course's meanings, goals and rules reach them in. `*` marks one that is not
 * their own, which the screen says (`CourseLine`). Adding a set of meanings
 * changes a cell here, and that is the moment to read the row.
 */
const GETS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  "gsw-zh": { de: "de", gsw: "de", fr: "fr", it: "it", rm: "de*", en: "en", ru: "ru" },
  "de-ch": { de: "en*", gsw: "en*", fr: "fr", it: "it", rm: "en*", en: "en", ru: "ru" },
  "fr-ch": { de: "de", gsw: "de", fr: "en*", it: "en*", rm: "en*", en: "en", ru: "ru" },
  "it-ch": { de: "de", gsw: "de", fr: "fr", it: "en*", rm: "en*", en: "en", ru: "ru" },
  rm: { de: "de", gsw: "de", fr: "fr", it: "it", rm: "en*", en: "en", ru: "ru" },
  en: { de: "de", gsw: "de", fr: "fr", it: "it", rm: "de*", en: "de*", ru: "ru" },
};

test("the course list names each course's bridge language as its pack does", () => {
  for (const course of COURSES) {
    assert.equal(course.bridge, bridgeLanguageTag(packOf(course)), `${course.id}: registry.ts says "${course.bridge}", its pack's first bridge is another`);
  }
});

test("every offered course has a row saying what each reader gets, and the rule gives exactly that", () => {
  for (const course of LIVE) {
    const row = GETS[course.id];
    assert.ok(row, `${course.id} is offered: add its row to GETS, one cell per site language`);
    for (const locale of LOCALES) {
      const got = readIn(course.id, locale);
      assert.equal(`${got.language}${got.own ? "" : "*"}`, row[locale], `${course.id} read in ${locale}`);
      assert.ok(writtenIn(course.id).includes(got.language), `${course.id} read in ${locale}: "${got.language}" is not a language the course has meanings in`);
    }
  }
});

test("a text the course writes by hand reaches a reader in their own language or in the one its meanings are in, never a third", () => {
  for (const course of LIVE) {
    const texts = textsOf(course);
    assert.ok(texts.length > 0, `${course.id} has no hand-written text: this test would pass on nothing`);
    for (const locale of LOCALES) {
      const allowed = new Set<string>([locale, readIn(course.id, locale).language]);
      for (const text of texts) {
        const shown = textIn(text, locale, unwrittenIn(course.id, locale));
        assert.ok(allowed.has(shown.lang), `${course.id} read in ${locale}: «${text.en.slice(0, 50)}» is shown in ${shown.lang}, beside meanings in ${readIn(course.id, locale).language}`);
      }
    }
  }
});

test("a grammar rule reaches a reader in their own language or in the one the meanings are in, never a third", () => {
  for (const course of LIVE) {
    const own = COURSE_TOPICS[course.id];
    if (!own) continue;
    for (const locale of LOCALES) {
      const words = topicWords(course.id, locale)!;
      const allowed = new Set<string>([locale, ...(READ_IN[locale] ? [READ_IN[locale]] : []), readIn(course.id, locale).language]);
      for (const [id, shown] of Object.entries(words)) {
        const lang = Object.keys(own).find((l) => (own as Readonly<Record<string, Readonly<Record<string, unknown>> | undefined>>)[l]?.[id] === shown);
        assert.ok(lang && allowed.has(lang), `${course.id} read in ${locale}: the rule "${id}" is shown in ${lang}, beside meanings in ${readIn(course.id, locale).language}`);
      }
    }
  }
});

test("a course that has meanings in a language is whole in it: every hand-written text and every grammar rule", () => {
  for (const course of LIVE) {
    for (const language of glossLocales(course.id)) {
      for (const text of textsOf(course)) {
        assert.ok((text as Readonly<Record<string, string | undefined>>)[language]?.trim(), `${course.id} has meanings in ${language}, but «${text.en.slice(0, 50)}» is not written in it`);
      }
      const topics = COURSE_TOPICS[course.id];
      if (!topics) continue;
      for (const id of Object.keys(topics.en)) {
        assert.ok((topics as Readonly<Record<string, Readonly<Record<string, unknown>> | undefined>>)[language]?.[id], `${course.id} has meanings in ${language}, but the grammar rule "${id}" is not written in it (i18n/dictionaries/topics/)`);
      }
    }
  }
});

test("a text that exists in German and English only: the reader's own of the two, else the one the meanings are in", () => {
  for (const course of LIVE) {
    assert.equal(germanOrEnglish(course.id, "de"), "de");
    assert.equal(germanOrEnglish(course.id, "en"), "en");
    for (const locale of LOCALES) {
      const other = unwrittenIn(course.id, locale);
      const { language } = readIn(course.id, locale);
      if (language === "de" || language === "en") assert.equal(other, language, `${course.id} read in ${locale}`);
      else assert.ok(other === "de" || other === "en");
    }
  }
});

test("a language this site does not speak gets the course's bridge, and it is nobody's own", () => {
  for (const course of LIVE) assert.deepEqual(readIn(course.id, "xx"), { language: course.bridge, own: false });
});

test("a course menu says what the rule says: the language by its name in the reader's own, and the way out where it is not theirs", () => {
  const ru = explainedTo("fr-ch", "ru");
  assert.deepEqual(ru, { language: "русский", own: true, written: [], taught: false, fromStart: false });
  // Russian site, Zurich German: all of it in Russian, so a menu adds no line and a page no note.
  assert.deepEqual(explainedTo("gsw-zh", "ru"), { language: "русский", own: true, written: [], taught: false, fromStart: false });
  // The site read in the language the course teaches: it is explained in another, and «not in your language yet» is not said.
  for (const [course, locale] of [["de-ch", "de"], ["de-ch", "gsw"], ["fr-ch", "fr"], ["en", "en"]] as const) {
    const got = explainedTo(course, locale);
    assert.equal(got.own, false, `${course} ${locale}`);
    assert.equal(got.taught, true, `${course} ${locale}`);
    // Each of them begins at nothing, which is the reason a row gives (`explainedLine`).
    assert.equal(got.fromStart, true, `${course} ${locale}`);
    assert.ok(got.written.length > 0 && !got.written.includes(locale), `${course} ${locale}: ${got.written.join(",")}`);
  }
  // Every way out a screen offers is a site language the course is whole in.
  for (const course of COURSES.filter(offered)) {
    for (const locale of LOCALES) for (const other of explainedTo(course.id, locale).written) assert.equal(readIn(course.id, other).own, true, `${course.id} ${locale} → ${other}`);
  }
});

test("the English course's front page names the explanation language its reader really gets", () => {
  // It said «expliqué en allemand» on the French site after the French meanings were written.
  const english = COURSES.find((course) => course.id === "en")!;
  const GERMAN: Readonly<Record<string, RegExp>> = { en: /german/i, de: /deutsch/i, gsw: /dütsch/i, fr: /allemand/i, it: /tedesc/i, rm: /tudestg/i, ru: /немецк/i };
  for (const locale of LOCALES) {
    const eyebrow = getDictionary(locale, english).home.eyebrow;
    assert.equal(GERMAN[locale]!.test(eyebrow), readIn("en", locale).language === "de", `${locale}: «${eyebrow}», and the reader gets ${readIn("en", locale).language}`);
  }
});

test("the pages that show a course's written texts say so to a reader it is not written for", () => {
  // The grammar page was found without it on the live site (2026-12-28): German rules between Russian headings,
  // and the line that said why stood on another page.
  for (const page of ["practice/page.tsx", "settings/page.tsx", "grammar/page.tsx", "situations/[id]/lesson/page.tsx"]) {
    const source = readFileSync(new URL(`../../app/[locale]/${page}`, import.meta.url), "utf8");
    assert.match(source, /<CourseNote locale=\{locale\} course=\{[\w.]+\} t=\{(dict\.settings|t)\.course\}/, `${page} draws no CourseNote`);
  }
});

/**
 * «Explanations: English» stood bare under «Swiss Standard German» on the
 * German site, straight under the sentence that says explanations come in
 * the language of the site, and read as a fault (2026-12-29).
 */
test("a course read in the language it teaches says why it is explained in another", () => {
  const words = (locale: string) => getDictionary(locale as (typeof LOCALES)[number]).settings.course;
  assert.equal(explainedLine(explainedTo("de-ch", "de"), words("de")), "Von Anfang an · Erklärungen: Englisch");
  assert.equal(explainedLine(explainedTo("en", "en"), words("en")), "From the start · Explanations: German");
  assert.equal(explainedLine(explainedTo("fr-ch", "fr"), words("fr")), "Dès le début · Explications : anglais");
  // A course that is only not written in the reader's language yet gives no reason: the note beside it does.
  assert.equal(explainedLine(explainedTo("fr-ch", "ru"), words("ru")), "Язык объяснений: русский");
  for (const course of COURSES.filter(offered)) {
    for (const locale of LOCALES) {
      const got = explainedTo(course.id, locale);
      const t = words(locale);
      assert.ok(t.fromStart.trim(), `${locale}: no words for «from the start»`);
      // The reason is given exactly where the site is read in the language taught, and never for a reader's own.
      assert.equal(got.fromStart, got.taught, `${course.id} ${locale}: taught without a reason, or a reason without it`);
      assert.equal(explainedLine(got, t).startsWith(t.fromStart), got.fromStart, `${course.id} ${locale}`);
      if (got.own) assert.equal(got.fromStart, false, `${course.id} ${locale}`);
    }
  }
});

test("every screen prints the one line, none of its own", () => {
  // Five menus, sheets and notes each filled «Explanations: {language}» themselves, so a reason added to one would have missed four.
  const under = (dir: string): string[] =>
    readdirSync(new URL(dir, import.meta.url), { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory() ? under(`${dir}${entry.name}/`) : /\.tsx?$/.test(entry.name) && !/\.test\./.test(entry.name) ? [`${dir}${entry.name}`] : [],
    );
  const own = under("../../app/").filter((file) => /\bexplainedIn\b[^\n]*\{ language:/.test(readFileSync(new URL(file, import.meta.url), "utf8")));
  assert.deepEqual(own, [], "print `explainedLine(explained, t)` instead");
  const users = under("../../app/").filter((file) => readFileSync(new URL(file, import.meta.url), "utf8").includes("explainedLine("));
  assert.ok(users.length >= 4, `${users.length} screens print the line`);
});

test("the French bakery lesson gets its path, goal and cornet hint in Russian", async () => {
  const course = COURSES.find(({ id }) => id === "fr-ch")!;
  const guided = guidedFor(packOf(course));
  const path = guided.paths.find(({ id }) => id === "everyday-romandie")!;
  assert.deepEqual(textIn(path.title, "ru"), { text: "Повседневная жизнь в Романдии", lang: "ru" });
  assert.deepEqual(textIn(guided.lessons.bakery!, "ru"), {
    text: "Пойми, о чём тебя спрашивают в пекарне и сколько стоит заказ.",
    lang: "ru",
  });
  const gloss = await loadGlosses(course.id, "ru");
  assert.equal(gloss?.vocabulary["carrier bag (plastic or paper)"], "пакет (пластиковый или бумажный)");
});
