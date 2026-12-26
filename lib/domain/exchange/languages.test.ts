import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { LOCALES, LOCALE_TAGS } from "../../i18n/locales.ts";
import { displayName, findLangs, langEntries, langLabel, ownDisplayName, speakOrder } from "./lang-search.ts";
import { VARIETY_LANG, LANGS, LEARN_LANGS, courseLang, firstSpoken, learnLangsFor, MAX_LANGS, SEARCH_TOGETHER, SPEAK_FIRST, SPEAK_LANGS, SPEAK_ONLY_LANGS, isLang, isLearnLang, parseLearned, parseSpoken, storedLearned } from "./languages.ts";
import { COURSES, DEFAULT_COURSE, courseById } from "../../course/registry.ts";
import { exchangeOf, partnersFor, type ExchangeCandidate } from "./match.ts";
import { home, optIn } from "./service.ts";
import * as store from "./store.ts";
import { becomeTutor, createTable } from "./tutors.ts";

const read = (path: string) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");

/**
 * The exchange's two language lists: «I speak» is broad, «I learn» is
 * curated. Same codes, same columns, no migration: only what may be picked
 * and what a parser accepts.
 */
describe("the two language lists", () => {
  test("«I learn» is the curated list, in the order the picker shows it", () => {
    assert.deepEqual([...LEARN_LANGS], [VARIETY_LANG, "de", "en", "fr", "it", "es", "pt", "ja", "ko", "zh", "he", "ar", "ru", "tr", "uk", "pl", "rm", "sq", "sr", "hr", "ta", "nl"]);
  });

  test("«I speak» is everything one can learn plus the languages spoken here; no code twice; every learnable language can be spoken", () => {
    assert.deepEqual([...SPEAK_LANGS], [...LEARN_LANGS, "ti", "fa", "hi", "bs", "ro", "el", "cs", "hu", "vi", "th", "ur", "ku", "am"]);
    assert.equal(new Set(SPEAK_LANGS).size, SPEAK_LANGS.length);
    assert.equal(new Set(LEARN_LANGS).size, LEARN_LANGS.length);
    for (const code of LEARN_LANGS) assert.ok((SPEAK_LANGS as readonly string[]).includes(code), code);
    for (const code of SPEAK_ONLY_LANGS) assert.equal(isLearnLang(code), false, code);
    assert.equal(LANGS, SPEAK_LANGS);
    for (const code of SPEAK_FIRST) assert.ok(isLang(code));
    // Serbian, Croatian and Bosnian stay three entries.
    assert.deepEqual(SEARCH_TOGETHER.map((group) => [...group]), [["sr", "hr", "bs"]]);
    for (const code of ["sr", "hr", "bs"]) assert.ok(isLang(code));
  });

  test("the parsers accept exactly their list and refuse anything else", () => {
    for (const code of SPEAK_LANGS) assert.deepEqual(parseSpoken([{ lang: code, level: "native" }]), [{ lang: code, level: "native" }], code);
    for (const code of LEARN_LANGS) assert.deepEqual(parseLearned([{ lang: code, level: 2 }]), [{ lang: code, level: 2 }], code);
    for (const code of SPEAK_ONLY_LANGS) assert.deepEqual(parseLearned([{ lang: code, level: 2 }]), [], `${code} cannot be learned here yet`);
    for (const code of ["xx", "", "JA", "jpn", "tlh", 7, null, "de-CH"]) {
      assert.deepEqual(parseSpoken([{ lang: code, level: "native" }]), [], String(code));
      assert.deepEqual(parseLearned([{ lang: code, level: 1 }]), [], String(code));
      // What a profile holds does not let an unknown code in either.
      assert.deepEqual(parseLearned([{ lang: code, level: 1 }], [String(code)]), [], String(code));
    }
    assert.equal(parseSpoken(SPEAK_LANGS.map((lang) => ({ lang }))).length, MAX_LANGS);
  });

  test("a learned language saved before the list was curated is kept: shown, removable, never added", () => {
    // Read from the row: nothing is dropped.
    assert.deepEqual(storedLearned([{ lang: "fa", level: 2 }, { lang: "ja", level: 1 }]), [{ lang: "fa", level: 2 }, { lang: "ja", level: 1 }]);
    // Sent back with the form by its owner: kept.
    assert.deepEqual(parseLearned([{ lang: "fa", level: 3 }, { lang: "de", level: 1 }], ["fa"]), [{ lang: "fa", level: 3 }, { lang: "de", level: 1 }]);
    // Removed by its owner: gone, and it cannot come back.
    assert.deepEqual(parseLearned([{ lang: "de", level: 1 }], ["fa"]), [{ lang: "de", level: 1 }]);
    assert.deepEqual(parseLearned([{ lang: "fa", level: 1 }], ["de"]), []);
  });
});

describe("a language's names", () => {
  test("every code has a name in every interface language and a name of its own: never blank", () => {
    for (const locale of LOCALES) {
      for (const code of SPEAK_LANGS) {
        const name = displayName(code, LOCALE_TAGS[locale]);
        assert.ok(name.trim().length > 0, `${code} in ${locale}`);
        // The course's variety is named by the dictionary (`names.ts`), every other code by the runtime: a real name, not the code.
        if (code !== VARIETY_LANG) assert.notEqual(name, code, `${code} in ${locale}`);
      }
    }
    for (const code of SPEAK_LANGS) {
      const own = ownDisplayName(code);
      assert.ok(own.trim().length > 0, code);
      if (code !== VARIETY_LANG) assert.notEqual(own, code, code);
    }
    assert.match(ownDisplayName("ja"), /\p{Script=Han}/u);
    assert.match(ownDisplayName("ko"), /\p{Script=Hangul}/u);
    assert.match(ownDisplayName("he"), /\p{Script=Hebrew}/u);
    assert.match(ownDisplayName("fa"), /\p{Script=Arabic}/u);
    assert.match(ownDisplayName("ti"), /\p{Script=Ethiopic}/u);
    // A code no runtime knows answers itself, and an entry is never blank whatever the resolver says.
    assert.equal(displayName("zz-not-a-tag!", "en"), "zz-not-a-tag!");
    assert.equal(ownDisplayName("!!"), "!!");
    assert.deepEqual(langEntries(["ja"], () => "", () => "  "), [{ code: "ja", name: "ja", own: "ja" }]);
  });

  test("the course's variety keeps its existing terms, and Mandarin is said by name", () => {
    const names = read("app/[locale]/_components/stammtisch/exchange/names.ts");
    assert.match(names, /if \(code === VARIETY_LANG\) return dialect;/);
    assert.match(names, /if \(code === "zh" && mandarin\) return mandarin;/);
    assert.match(names, /return code === VARIETY_LANG \? dialectOwn : ownDisplayName\(code\);/);
    assert.match(read("lib/i18n/dictionaries/en.ts"), /mandarin: "Mandarin Chinese"/);
    for (const locale of LOCALES) assert.match(read(`lib/i18n/dictionaries/${locale}.ts`), /\n      mandarin: "[^"]+",/, locale);
  });

  test("a row says the own name and the reader's name, once when they are the same word", () => {
    assert.deepEqual(langLabel({ code: "ja", name: "Japanese", own: "日本語" }), { own: "日本語", name: "Japanese" });
    assert.deepEqual(langLabel({ code: "en", name: "English", own: "English" }), { own: null, name: "English" });
    assert.deepEqual(langLabel({ code: "fr", name: "Français", own: "français" }), { own: null, name: "Français" });
    assert.deepEqual(langLabel({ code: "xx", name: "xx", own: "xx" }), { own: null, name: "xx" });
  });
});

describe("the picker's list and search", () => {
  const en = (codes: readonly string[]) => langEntries(codes, (code) => (code === VARIETY_LANG ? "Zurich German" : code === "zh" ? "Mandarin Chinese" : displayName(code, "en")), (code) => (code === VARIETY_LANG ? "Züridütsch" : ownDisplayName(code)));
  const codes = (found: readonly { code: string }[]) => found.map((entry) => entry.code);

  test("«I learn» is shown as listed; «I speak» has the most spoken first and the rest by name in the reader's language", () => {
    assert.deepEqual(codes(en(LEARN_LANGS)), [...LEARN_LANGS]);
    const speak = speakOrder(en(SPEAK_LANGS), "en");
    assert.deepEqual(codes(speak).slice(0, 5), [VARIETY_LANG, "de", "en", "fr", "it"]);
    const rest = speak.slice(5).map((entry) => entry.name);
    assert.deepEqual(rest, [...rest].sort((a, b) => a.localeCompare(b, "en")));
    assert.equal(speak.length, SPEAK_LANGS.length);
    // The same list in German is sorted by its German names.
    const de = speakOrder(langEntries(SPEAK_LANGS, (code) => displayName(code, "de-CH"), ownDisplayName), "de-CH").slice(5).map((entry) => entry.name);
    assert.deepEqual(de, [...de].sort((a, b) => a.localeCompare(b, "de-CH")));
  });

  test("found by the reader's name, by the own name in its own script, and by the code", () => {
    const all = en(SPEAK_LANGS);
    assert.deepEqual(codes(findLangs(all, "Japanese")), ["ja"]);
    assert.deepEqual(codes(findLangs(all, "japan")), ["ja"]);
    assert.deepEqual(codes(findLangs(all, "日本語")), ["ja"]);
    assert.deepEqual(codes(findLangs(all, "עברית")), ["he"]);
    assert.deepEqual(codes(findLangs(all, "한국어")), ["ko"]);
    assert.ok(codes(findLangs(all, "Mandarin")).includes("zh"));
    assert.ok(codes(findLangs(all, "ti")).includes("ti"));
    assert.ok(codes(findLangs(all, "Züridütsch")).includes(VARIETY_LANG));
    assert.deepEqual(findLangs(all, "qqqqqq"), []);
    assert.deepEqual(codes(findLangs(all, "  ")), codes(all));
  });

  test("Serbian, Croatian and Bosnian are found together, whichever is typed, and stay three entries", () => {
    const all = en(SPEAK_LANGS);
    for (const query of ["Serbian", "Croatian", "Bosnian", "hrvatski"]) assert.deepEqual(codes(findLangs(all, query)).sort(), ["bs", "hr", "sr"], query);
    // In the «I learn» list Bosnian is not offered, and a search does not bring it in.
    assert.deepEqual(codes(findLangs(en(LEARN_LANGS), "Croatian")).sort(), ["hr", "sr"]);
  });

  test("the picker is a sheet with a search box, one tap picks, and right-to-left names set their own direction", () => {
    const picker = read("app/[locale]/_components/stammtisch/exchange/lang-picker.tsx");
    assert.match(picker, /<ModalSheet title=\{title\}/);
    assert.match(picker, /findLangs\(entries, query\)/);
    assert.match(picker, /<bdi dir="auto" lang=\{entry\.code\}/);
    assert.match(picker, /onClick=\{\(\) => onPick\(entry\.code\)\}/);
    assert.match(picker, /min-h-12/);
    const form = read("app/[locale]/_components/stammtisch/exchange/exchange.tsx");
    assert.match(form, /available=\{SPEAK_LANGS\}\s+order="speak"/);
    // «I learn» is the curated list with the page's course's language first (`learnLangsFor`).
    assert.match(form, /const learnable = learnLangsFor\(course\);/);
    assert.match(form, /available=\{learnable\}\s+order="listed"/);
    assert.match(form, /hint=\{t\.speaksHint\}/);
    // No <select> of languages is left: a list of 35 is searched, not scrolled.
    assert.doesNotMatch(form, /LANGS\.(filter|map)\(/);
    const tutors = read("app/[locale]/_components/stammtisch/exchange/tutors.tsx");
    assert.match(tutors, /entries=\{langEntries\(learnable, name, pick\.own\)\}/);
    assert.doesNotMatch(tutors, /SPEAK_LANGS|\bLANGS\b/);
  });

  test("the interface says honestly what a spoken language does for matching, in all seven languages", () => {
    for (const locale of LOCALES) {
      const text = read(`lib/i18n/dictionaries/${locale}.ts`);
      for (const key of ["speaksHint", "learnsHint", "pickSpeak", "pickLearn", "langSearch", "langNone", "langChange"]) assert.match(text, new RegExp(`\\n      ${key}: "[^"]{4,}",`), `${locale}.${key}`);
    }
    assert.match(read("lib/i18n/dictionaries/en.ts"), /speaksHint: "[^"]*nobody here is learning yet finds no partner by itself/);
  });
});

describe("matching goes by code, as before", () => {
  const c = (publicId: string, speaks: unknown, learns: unknown): ExchangeCandidate => ({ publicId, handle: publicId, avatar: "🦊", city: null, speaks: parseSpoken(speaks), learns: parseLearned(learns) });
  const me = { speaks: parseSpoken([{ lang: "en", level: "native" }]), learns: parseLearned([{ lang: VARIETY_LANG, level: 1 }]) };

  test("mutual and one-way matches for the codes there were are what they were", () => {
    assert.deepEqual(exchangeOf(me, c("aaaaaaaaaaaa", [{ lang: VARIETY_LANG, level: "native" }], [{ lang: "en", level: 2 }])), { gives: [VARIETY_LANG], gets: ["en"], mutual: true });
    assert.deepEqual(exchangeOf(me, c("bbbbbbbbbbbb", [{ lang: VARIETY_LANG, level: "native" }], [{ lang: "de", level: 1 }])), { gives: [VARIETY_LANG], gets: [], mutual: false });
    assert.deepEqual(exchangeOf(me, c("cccccccccccc", [{ lang: "ru", level: "native" }], [{ lang: "en", level: 1 }])), { gives: [], gets: ["en"], mutual: false });
    const list = [
      c("dddddddddddd", [{ lang: "fr", level: "native" }], [{ lang: "it", level: 1 }]),
      c("cccccccccccc", [{ lang: "ru", level: "native" }], [{ lang: "en", level: 1 }]),
      c("bbbbbbbbbbbb", [{ lang: VARIETY_LANG, level: "native" }], [{ lang: "de", level: 1 }]),
      c("aaaaaaaaaaaa", [{ lang: VARIETY_LANG, level: "native" }], [{ lang: "en", level: 2 }]),
    ];
    assert.deepEqual(partnersFor(me, list).map((p) => [p.publicId, p.mutual]), [["aaaaaaaaaaaa", true], ["bbbbbbbbbbbb", false], ["cccccccccccc", false]]);
    // `match.ts` knows neither list: it compares the codes it is given.
    assert.doesNotMatch(read("lib/domain/exchange/match.ts"), /LEARN_LANGS|SPEAK_LANGS|SPEAK_ONLY/);
  });

  test("a Japanese learner matches a Japanese speaker, and a Hebrew learner a Hebrew speaker", () => {
    for (const lang of ["ja", "he", "ko"]) {
      const learner = { speaks: parseSpoken([{ lang: "de", level: "native" }]), learns: parseLearned([{ lang, level: 1 }]) };
      const speaker = c("aaaaaaaaaaaa", [{ lang, level: "native" }], [{ lang: "de", level: 2 }]);
      assert.deepEqual(exchangeOf(learner, speaker), { gives: [lang], gets: ["de"], mutual: true }, lang);
      assert.deepEqual(partnersFor(learner, [speaker]).map((p) => p.mutual), [true], lang);
    }
  });

  test("a language only spoken adds no match by itself; its speaker still matches through the others", () => {
    const learnsDe = { speaks: parseSpoken([{ lang: "en", level: "native" }]), learns: parseLearned([{ lang: "de", level: 1 }]) };
    const onlyTigrinya = c("aaaaaaaaaaaa", [{ lang: "ti", level: "native" }], [{ lang: "fr", level: 1 }]);
    assert.deepEqual(partnersFor(learnsDe, [onlyTigrinya]), []);
    const tigrinyaAndGerman = c("bbbbbbbbbbbb", [{ lang: "ti", level: "native" }, { lang: "de", level: "fluent" }], [{ lang: "en", level: 1 }]);
    assert.deepEqual(exchangeOf(learnsDe, tigrinyaAndGerman), { gives: ["de"], gets: ["en"], mutual: true });
  });
});

describe("the two lists, in the database", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());

  const NOW = Date.UTC(2026, 11, 6, 12);
  const HOUR = 3_600_000;
  const base = { born: "1990-05-01", adult: true, avatar: "🦉", city: "Zürich" };

  test("a profile takes a spoken language from the broad list, and refuses to learn one that is not curated", async () => {
    const saved = await optIn(run, "l-1", { ...base, handle: "Selam", speaks: [{ lang: "ti", level: "native" }, { lang: "en", level: "fluent" }], learns: [{ lang: VARIETY_LANG, level: 1 }] }, NOW);
    assert.ok(saved.ok);
    assert.deepEqual(saved.profile.speaks.map((s) => s.lang), ["ti", "en"]);
    // Only an uncurated language to learn: nothing is left, and the profile is refused.
    assert.deepEqual(await optIn(run, "l-2", { ...base, handle: "Daniel", speaks: [{ lang: "de", level: "native" }], learns: [{ lang: "ti", level: 1 }] }, NOW), { ok: false, error: "languages" });
    // With a curated one beside it, the uncurated one is left out.
    const mixed = await optIn(run, "l-3", { ...base, handle: "Mira", speaks: [{ lang: "de", level: "native" }], learns: [{ lang: "ti", level: 1 }, { lang: "ja", level: 2 }] }, NOW);
    assert.ok(mixed.ok);
    assert.deepEqual(mixed.profile.learns, [{ lang: "ja", level: 2 }]);
  });

  test("a saved learned language outside the curated list survives a round trip, and is gone once its owner removes it", async () => {
    const first = await optIn(run, "l-4", { ...base, handle: "Kaveh", speaks: [{ lang: "en", level: "native" }], learns: [{ lang: "de", level: 1 }] }, NOW);
    assert.ok(first.ok);
    // As it was saved before the list was curated.
    await store.saveProfile(run, "l-4", { handle: "Kaveh", avatar: "🦉", city: null, born: "1990-05-01", speaks: [{ lang: "en", level: "native" }], learns: [{ lang: "fa", level: 2 }, { lang: "de", level: 1 }] }, NOW);
    assert.deepEqual((await home(run, "l-4", NOW)).profile?.learns, [{ lang: "fa", level: 2 }, { lang: "de", level: 1 }], "shown as saved");
    // The form is sent again with what it showed: kept.
    const again = await optIn(run, "l-4", { ...base, handle: "Kaveh", speaks: [{ lang: "en", level: "native" }], learns: [{ lang: "fa", level: 3 }, { lang: "de", level: 1 }] }, NOW);
    assert.ok(again.ok);
    assert.deepEqual(again.profile.learns, [{ lang: "fa", level: 3 }, { lang: "de", level: 1 }]);
    // Removed: gone, and it does not come back.
    const removed = await optIn(run, "l-4", { ...base, handle: "Kaveh", speaks: [{ lang: "en", level: "native" }], learns: [{ lang: "de", level: 1 }] }, NOW);
    assert.ok(removed.ok && removed.profile.learns.length === 1);
    const back = await optIn(run, "l-4", { ...base, handle: "Kaveh", speaks: [{ lang: "en", level: "native" }], learns: [{ lang: "fa", level: 1 }, { lang: "de", level: 1 }] }, NOW);
    assert.ok(back.ok);
    assert.deepEqual(back.profile.learns, [{ lang: "de", level: 1 }]);
  });

  test("a Japanese learner and a Japanese speaker find each other on the page", async () => {
    const learner = await optIn(run, "l-5", { ...base, handle: "Nora", speaks: [{ lang: "de", level: "native" }], learns: [{ lang: "ja", level: 1 }] }, NOW);
    const speaker = await optIn(run, "l-6", { ...base, handle: "Haruka", speaks: [{ lang: "ja", level: "native" }], learns: [{ lang: "de", level: 2 }] }, NOW);
    assert.ok(learner.ok && speaker.ok);
    const found = (await home(run, "l-5", NOW)).partners.find((p) => p.publicId === speaker.profile.publicId);
    assert.ok(found?.mutual);
  });

  test("a tutor's table is in a language people learn here: the curated list only", async () => {
    const tutor = await optIn(run, "l-7", { ...base, handle: "Urs", speaks: [{ lang: VARIETY_LANG, level: "native" }], learns: [{ lang: "en", level: 2 }] }, NOW);
    assert.ok(tutor.ok);
    assert.deepEqual(await becomeTutor(run, "l-7", { adult: true, conduct: true }, true, NOW), { ok: true });
    for (const lang of SPEAK_ONLY_LANGS) assert.deepEqual(await createTable(run, "l-7", { title: "Kafi", lang, startsAt: NOW + HOUR, seats: 3 }, NOW), { ok: false, error: "lang" }, lang);
    assert.deepEqual(await createTable(run, "l-7", { title: "Kafi", lang: "xx", startsAt: NOW + HOUR, seats: 3 }, NOW), { ok: false, error: "lang" });
    assert.ok((await createTable(run, "l-7", { title: "Kafi", lang: "ja", startsAt: NOW + HOUR, seats: 3 }, NOW)).ok);
  });
});

describe("the model is not told about the lists", () => {
  test("no prompt of the exchange switches on a language list", () => {
    for (const file of ["lib/domain/exchange/tone.ts", "lib/domain/exchange/assist.ts"]) {
      assert.doesNotMatch(read(file), /LEARN_LANGS|SPEAK_LANGS|SPEAK_ONLY_LANGS|\bLANGS\b|isLearnLang|isLang\(/, file);
    }
  });
});

describe("the course's language in the exchange (A06)", () => {
  test("every course teaches a language the exchange lists, and a learner's «I learn» starts with it", () => {
    for (const course of COURSES) {
      const lang = courseLang(course);
      assert.ok(lang && isLearnLang(lang), `${course.id} has no language in the exchange`);
      const listed = learnLangsFor(course);
      assert.equal(listed[0], lang);
      assert.deepEqual([...listed].sort(), [...LEARN_LANGS].sort(), `${course.id}: the same closed list, reordered`);
    }
  });

  test("a course of a national language is that language, and the first course's variety keeps its own id", () => {
    assert.equal(courseLang(courseById("fr-ch")!), "fr");
    assert.equal(courseLang(courseById("it-ch")!), "it");
    assert.equal(courseLang(courseById("de-ch")!), "de");
    assert.equal(courseLang(courseById("rm")!), "rm");
    assert.equal(courseLang(DEFAULT_COURSE), VARIETY_LANG);
    assert.deepEqual(learnLangsFor(DEFAULT_COURSE), LEARN_LANGS, "the default course's list is unchanged");
  });

  test("«I speak» starts from the site's language, and never from the one being learned", () => {
    for (const locale of LOCALES) {
      assert.equal(firstSpoken(locale, VARIETY_LANG), locale === "gsw" ? "de" : locale);
      for (const course of COURSES) {
        const learns = courseLang(course)!;
        const speaks = firstSpoken(locale, learns);
        assert.ok(isLang(speaks) && speaks !== learns, `${locale}, ${course.id}`);
      }
    }
    assert.equal(firstSpoken("fr", "fr"), "de");
    assert.equal(firstSpoken("de", "de"), "en");
  });
});
