import { test } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { COURSES, offered } from "./registry.ts";

/**
 * WHAT A LEARNER OF ANOTHER COURSE READS ABOUT SWISS GERMAN.
 *
 * The site began with one course, and its dictionaries named that course in
 * hundreds of sentences. Most now say `{variety}` and are filled per course
 * (`i18n/course-words.ts`). The ones that were missed came to light one
 * screen at a time: a tab's title, the front page, the account's sentences,
 * and on 2026-12-29 the Progress screen («not about Swiss German as a
 * whole», read by a learner of French), conversation practice («Une
 * conversation en Züridütsch», for every course) and four Italian sentences
 * («nello svizzero inglese»).
 *
 * So this walks every text of every other course in every site language.
 * The dialect is named only where a reason is written down below, and a
 * sentence added tomorrow fails here instead of in front of a learner.
 */
const DIALECT =
  /züri(tüütsch|dütsch)|zürichdeutsch|zurich german|swiss german|schweizerdeutsch|schwiizerdütsch|suisse[- ]allemand|zurichois|svizzero[- ]tedesc|zurighes|швейцарск\S* немецк|швейцарск\S* диалект|цюрихск\S* (немецк|диалект)|по-цюрихски|tudestg svizzer|tudestg da turitg/iu;

/** Where the dialect is named for every course, and why that is right. A path counts from its first part. */
const NAMED: Readonly<Record<string, string>> = {
  // Pages about the product as a whole, or about the dialect itself: the same in every course.
  about: "the page about the product",
  contribute: "the page that asks speakers of the dialect to check its lines",
  "culture.native": "the same request, on the culture page",
  dialect: "the page about the dialect check",
  dialects: "the pages about the dialects and their map",
  howWeKnow: "how the dialect's lines are checked",
  languages: "the list of courses, which names each",
  "meta.description": "the product's one description, which lists every open course",
  "privacy.detail": "what is stored for the dialect's reviews and tables",
  research: "a page about the product",
  technology: "a page about the product",
  vision: "a page about the product",
  home: "the front page draws the dialect's sections for a dialect course only (own-front-page.test.ts)",
  "nav.blurbs.dialect": "the menu's line for the dialect page, which a course from zero does not list (own-front-page.test.ts)",
  // The Swiss German interface speaking of itself, in Swiss German.
  interfaceReview: "asks speakers to read the Swiss German interface",
  "language.notYet": "says a text is not in Swiss German yet, to somebody reading the site in it",
  "chat.micListening": "the microphone's label names the language of the site, here Swiss German",
  "warmup.dialectBody": "the offer to read the site in Swiss German: a site language, not the course",
  "warmup.dialectYes": "its button",
  // Learning screens: each of these is drawn in the dialect course only, by the rule named.
  "listening.commentary": "a note on one programme, shown with its row; a row serves a course only when all that is heard in it is its language (listening/course.ts)",
  "listening.filmsBody": "stands beside the films, which are all in dialect",
  "practice.lessons": "the dialect's own rules, attached to its questions only (packs/authored/gsw-zh)",
  "reading.article.retold": "under a retold article, which one course has (reading/retold-course.ts)",
  "reading.gate.harvest": "the dialect's own harvest (course.reading.harvest)",
  "reading.texts": "the dialect course's own texts, by id",
  "situations.scenes": "the dialect course's own scenes, by id",
  "situations.domains.care.lead": "the front page of a course learnt from a close language only (home-view.tsx)",
  "situationRun.follow.close": "said only where a pack lists other Swiss regions (swissOrigins), which the dialect's alone does",
  "voice.correctionLevels": "a setting of the dialect course only (settings/voice-section.tsx)",
  "voice.correctionHelp": "the same setting",
};

const under = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}.`);

type Text = { path: string; text: string };

/** Every text a course's learner can be shown in one site language, with its place in the dictionary. */
function texts(course: (typeof COURSES)[number], locale: (typeof LOCALES)[number]): Text[] {
  const out: Text[] = [];
  const walk = (node: unknown, path: string) => {
    if (typeof node === "string") out.push({ path, text: node });
    else if (node && typeof node === "object") for (const [key, value] of Object.entries(node)) walk(value, path ? `${path}.${key}` : key);
  };
  walk(getDictionary(locale, course), "");
  return out;
}

/** Those of them that name the dialect. */
const named = (course: (typeof COURSES)[number], locale: (typeof LOCALES)[number]): Text[] => texts(course, locale).filter(({ text }) => DIALECT.test(text));

const others = COURSES.filter(offered).filter((course) => course.entry !== "sibling");

test("there are other courses to hold, and the dialect course beside them", () => {
  assert.ok(others.length >= 2, `${others.length} courses from zero`);
  assert.ok(COURSES.filter(offered).some((course) => course.entry === "sibling"));
});

test("a learner of another course reads the dialect's name only where a reason is written down", () => {
  const stray: string[] = [];
  for (const course of others) {
    for (const locale of LOCALES) {
      for (const { path, text } of named(course, locale)) {
        if (!Object.keys(NAMED).some((prefix) => under(path, prefix))) stray.push(`${course.id} ${locale} ${path}: ${text.slice(0, 110)}`);
      }
    }
  }
  assert.deepEqual(stray, [], "say `{variety}` and its forms (i18n/course-words.ts), or write the reason into NAMED");
});

test("every written reason is still needed", () => {
  // A reason nobody needs hides the next sentence that lands under it.
  const used = new Set<string>();
  for (const course of others) {
    for (const locale of LOCALES) {
      for (const { path } of named(course, locale)) for (const prefix of Object.keys(NAMED)) if (under(path, prefix)) used.add(prefix);
    }
  }
  assert.deepEqual(Object.keys(NAMED).filter((prefix) => !used.has(prefix)), []);
});

/**
 * Sentences that rested on German, the language one course is learnt from.
 * They were read by every course: «this time without the German», «your
 * German», «how far from German», «I listen and answer in Standard German»,
 * the word list «sounds almost like Standard German», «half of them are
 * Standard German», and a Standard German voice reading dialect. The dialect
 * course keeps them (`course-text-dialect.ts`); no other course may.
 */
const RESTED_ON_GERMAN = [
  "situationRun.replay.lead",
  "settings.learningMoved",
  "progressBy.lead",
  "progressBy.byLevel",
  "placement.produce.options.none.hint",
  "vocabulary.guessableNote",
  "vocabulary.guessableShort",
  "profile.chat.help",
  "voice.dialectCaveat",
  "channels.suggestedBody",
  "practice.why.8.detail",
];

const GERMAN = /german|deutsch|dütsch|düütsch|allemand|tedesc|tudestg|немецк/iu;

const read = (course: (typeof COURSES)[number], locale: (typeof LOCALES)[number], path: string) =>
  path.split(".").reduce<unknown>((value, key) => (value as Record<string, unknown>)[key], getDictionary(locale, course)) as string;

test("a learner of another course is not told about German where the sentence only meant the dialect course's bridge", () => {
  const stray: string[] = [];
  for (const course of others) {
    for (const locale of LOCALES) {
      for (const path of RESTED_ON_GERMAN) {
        // The course's own name may itself say «German» (Swiss Standard German).
        const own = course.names[locale]?.name ?? course.names.en.name;
        const text = read(course, locale, path).split(own).join("");
        if (GERMAN.test(text)) stray.push(`${course.id} ${locale} ${path}: ${text.slice(0, 100)}`);
      }
    }
  }
  assert.deepEqual(stray, []);
});

test("the dialect course still says what it rests on", () => {
  const zurich = COURSES.find((course) => course.entry === "sibling")!;
  assert.equal(read(zurich, "en", "situationRun.replay.lead"), "The whole exchange in order, this time without the German.");
  assert.equal(read(zurich, "en", "progressBy.byLevel"), "How far from German");
  assert.match(read(zurich, "de", "voice.dialectCaveat"), /Hochdeutsch-Stimme/);
});

test("the sentences found on 2026-12-29 name the course being learned", () => {
  const french = COURSES.find((course) => course.id === "fr-ch")!;
  const english = COURSES.find((course) => course.id === "en")!;
  assert.match(getDictionary("en", french).review.masteredNote, /not about the language as a whole\. These hold — it does not follow that a conversation in Swiss French will\.$/);
  assert.match(getDictionary("fr", french).chat.talk.lead, /^Une conversation en français de Suisse romande, à ton niveau\./);
  assert.match(getDictionary("rm", english).chat.talk.homeNote, /^In discurs en englais sin tes nivel/);
  const it = getDictionary("it", english);
  assert.match(it.chat.learn.explainItem, /^Sto imparando l'inglese\. /);
  assert.equal(it.play.challengeShareText, "Riesci a fare meglio di me? Dieci domande di inglese: {subject}");
  // «svizzero» stood before the course's name in four Italian sentences, written when there was one course.
  for (const course of COURSES.filter(offered)) {
    const name = (course.names.it ?? course.names.en).name.toLowerCase();
    const doubled = texts(course, "it").filter(({ text }) => text.toLowerCase().includes(`svizzero ${name}`));
    assert.deepEqual(doubled, [], `${course.id}: «svizzero ${name}»`);
  }
});
