import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";
import { SOURCES } from "../../research/sources.ts";
import { VARIETY } from "../../variety/active.ts";
import { readingFor } from "../../variety/reading.ts";
import { RUN_SCENES } from "../situations/scenes.ts";
import { meaningsIn, pieces, wordMeanings } from "./gloss.ts";
import { decodeReadingLog, logRead, nextText, readCount, stateOf, NO_READING_LOG } from "./progress.ts";
import { foldSpelling, isPure, ownTexts, purityProblems, spellingClashes, standardForms } from "../../variety/purity.ts";
import { questionsFor } from "./questions.ts";
import { MEANING_ITEMS, PUBLISHED, REFUSED, SHELF, WORD_MEANINGS, problemsOf } from "./shelf.ts";
import { lengthOf, minutesFor, wordCount } from "./text.ts";

const READING = readingFor(VARIETY);
const HOUSE_LINES = [...ownTexts(VARIETY), ...PUBLISHED];
const found = (text: string) => purityProblems(text, VARIETY, PUBLISHED).map((p) => `${p.kind}:${p.form}`);

/**
 * THE OWNER'S REQUIREMENT, AS A TEST: a text a learner is given to read is
 * written properly — no standard-language words in the dialect, no other
 * dialect in this one, one spelling. No speaker of the variety reviews the
 * shelf, so this file is the review that exists: it runs the gate over every
 * text that ships and fails on a single finding.
 */
describe("every text on the shelf passes the purity gate", () => {
  test("not one finding in any shipped text, title included", () => {
    const failures = SHELF.flatMap((text) => problemsOf(text).map((p) => `${text.id}: ${p.kind} «${p.form}» — ${p.reason}`));
    assert.deepEqual(failures, []);
  });

  test("the shelf writes every word one way, across all its texts", () => {
    // Two spellings of one word in two texts is the mixture the owner named,
    // even when each text alone is clean. A pair the reading pack names as
    // two words («de», «dä») is not a clash.
    const clashes = spellingClashes(
      SHELF.flatMap((text) => [text.title ?? "", ...text.sentences.map((s) => s.target)]),
      VARIETY,
    );
    assert.deepEqual(clashes, []);
  });

  test("a sourced passage is never let onto the shelf by exception, and none was dropped silently", () => {
    // A sourced passage the gate refuses must be taken out of the pack's
    // file, not left there to be filtered: the file is what is credited.
    assert.deepEqual(REFUSED.filter((r) => r.text.origin.kind === "source").map((r) => r.text.id), []);
    for (const text of READING.sourced) assert.ok(SHELF.some((t) => t.id === text.id), `${text.id} is in the pack and not on the shelf`);
  });

  test("the shelf is a real one: three lengths, and both origins", () => {
    assert.ok(SHELF.length >= 12, `only ${SHELF.length} texts`);
    assert.deepEqual([...new Set(SHELF.map(lengthOf))].sort(), ["long", "medium", "short"]);
    assert.ok(SHELF.some((t) => t.origin.kind === "source") && SHELF.some((t) => t.origin.kind === "situation"));
    assert.equal(new Set(SHELF.map((t) => t.id)).size, SHELF.length, "two texts share an id");
  });

  test("easiest first: by level, then by length", () => {
    for (let i = 1; i < SHELF.length; i++) {
      const a = SHELF[i - 1]!;
      const b = SHELF[i]!;
      assert.ok(a.level < b.level || (a.level === b.level && a.words <= b.words), `${a.id} stands before ${b.id}`);
    }
  });

  test("no text claims a review that has not happened, and none is machine-written", () => {
    for (const text of SHELF) {
      assert.equal(text.reviewed, false, `${text.id} says a speaker has read it`);
      assert.notEqual(text.origin.kind, "machine");
    }
  });
});

describe("the gate catches what the requirement names", () => {
  test("standard-language forms where the pack knows the dialect's", () => {
    assert.deepEqual(found("Das ist nicht gut."), ["standard:ist", "standard:nicht", "standard:gut"]);
    // From a paradigm row and from a cognate headword, which no hand list names.
    assert.deepEqual(found("Er schaut vielleicht."), ["standard:schaut", "standard:vielleicht"]);
    // A small leak with a dialect ending on it.
    assert.deepEqual(found("Es sind neui Wohnige."), ["standard:neui"]);
    // Not an article: «der» is also the dialect's unstressed «dir» («Ich gib der das Buech»).
    assert.deepEqual(found("Ich gib der das Buech."), []);
    // «st» where the course writes «scht», read off the course's own spelling.
    assert.deepEqual(found("Es git es Fäst."), ["standard:Fäst"]);
    assert.deepEqual(found("Du bist do."), ["standard:bist"]);
    // The shapes: a kept «ge-», a final «-en», «-ung» with or without the dialect's plural.
    assert.ok(found("Er hät das gemacht.").includes("standard:gemacht"));
    assert.ok(found("Mir machen das.").includes("standard:machen"));
    assert.ok(found("D Wohnung isch chli.").includes("standard:Wohnung"));
    assert.ok(found("D Veröffentlichunge sind do.").includes("standard:Veröffentlichunge"));
  });

  test("marked forms of other dialects", () => {
    assert.deepEqual(found("Er chunt gäng z spaat."), ["dialect:gäng"]);
    assert.ok(found("Es Ching trinkt Miuch.").includes("dialect:Ching"));
    assert.ok(found("Es Ching trinkt Miuch.").includes("dialect:Miuch"));
    assert.deepEqual(found("Das isch scheen."), ["dialect:scheen"]);
    assert.deepEqual(found("Wosch au eis?"), ["dialect:Wosch"]);
  });

  test("another spelling of the same dialect", () => {
    assert.deepEqual(found("Das isch nid wahr."), ["spelling:nid"]);
    assert.deepEqual(found("E Schtund spööter."), ["spelling:Schtund"]);
    assert.deepEqual(found("Er isch dihäi gsi."), ["spelling:dihäi"]);
    assert.deepEqual(found("Dr Maa isch do."), ["spelling:Dr"]);
    assert.deepEqual(found("D'Frau isch do."), ["spelling:D'Frau"]);
    assert.deepEqual(found("t Grasshoppers sind do."), ["spelling:t"]);
    // A letter the course never writes, and a diacritic standing on its own.
    assert.deepEqual(found("Er hät ggëë."), ["spelling:ggëë"]);
    assert.equal(found("Mö̀ö̀ isch do.").length > 0, true);
    // A word of the course's written another way: doubled, with an h, or with y.
    assert.deepEqual(found("Si isch gsii."), ["spelling:gsii"]);
    assert.deepEqual(found("Si isch gsy."), ["spelling:gsy"]);
    assert.deepEqual(found("S Huus staat det."), ["spelling:staat"]);
    assert.deepEqual(found("Er wartet immer mee."), ["spelling:mee"]);
  });

  test("in a short word the length is a different word, not a different spelling", () => {
    // «Iis» (ice) folds to «is» (into the) and is another word; «mee» and
    // «meh» both mark the vowel long and are one.
    assert.deepEqual(found("S Iis isch dick."), []);
    assert.equal(foldSpelling("Iis", VARIETY), foldSpelling("is", VARIETY));
  });

  test("and lets the course's own sentences through", () => {
    for (const line of ["Mir händ das grad nüme.", "Ich ha s Tram verpasst.", "Sorry, ich chum es bitzeli spööter."]) assert.equal(isPure(line, VARIETY, PUBLISHED), true, line);
  });
});

describe("the gate is built on the pack, and agrees with it", () => {
  test("no line the course itself publishes trips the gate", () => {
    /**
     * This is what makes the shape and spelling checks claims about THIS
     * course rather than about the language: the pack's own vocabulary,
     * paradigms, examples and every situation line pass. No exception: the
     * one this test once named («gäng», which the vocabulary taught and the
     * source calls Bernese) is now a Bernese rule of the pack.
     */
    const failing = HOUSE_LINES.filter((line) => !isPure(line, VARIETY, PUBLISHED));
    assert.deepEqual(failing, []);
  });

  test("standard forms are derived from the pack, never from a list here", () => {
    const attested = new Set(HOUSE_LINES.flatMap((line) => (line.match(/\p{L}+/gu) ?? []).map((w) => w.toLocaleLowerCase("de"))));
    const derived = standardForms(VARIETY, attested);
    assert.ok(derived.size > 100, `only ${derived.size} derived forms`);
    for (const form of ["schaut", "siehst", "vielleicht", "neui"]) assert.ok(derived.has(form), `«${form}» is a standard form the pack pairs with the dialect's`);
    // A word the dialect says too is not a leak, however German it looks.
    for (const word of ["immer", "sind", "und", "bin", "der", "die", "das"]) assert.equal(derived.has(word), false, `«${word}» is said in the dialect`);
    // And nothing the course writes itself.
    assert.deepEqual([...derived.keys()].filter((form) => attested.has(form)), []);
  });

  test("one list of other dialects: every regional rule names an origin and an opened source", () => {
    const regional = VARIETY.rules.filter((rule) => rule.origin);
    assert.ok(regional.length > 0);
    for (const rule of regional) {
      assert.ok(rule.sources?.length, `${String(rule.match)} has no source`);
      for (const id of rule.sources ?? []) assert.ok(id in SOURCES, `${id} is not a source`);
    }
    // The same form named twice is two places to keep in step.
    const named = regional.filter((rule) => typeof rule.match === "string").map((rule) => String(rule.match).toLocaleLowerCase("de"));
    assert.deepEqual(named.filter((form, i) => named.indexOf(form) !== i), []);
  });

  test("every rule, leak and house mark of the pack is applied", () => {
    for (const rule of [...VARIETY.rules, ...(VARIETY.leaks ?? []), ...(VARIETY.houseMarks ?? [])]) {
      if (typeof rule.match !== "string") continue;
      assert.ok(purityProblems(`Do ${rule.match} do.`, VARIETY, PUBLISHED).some((p) => p.form === rule.match), `«${rule.match}» passes the gate`);
    }
  });

  test("a pair named as two words really folds alike, and the course writes one of them", () => {
    const attested = new Set(HOUSE_LINES.flatMap((line) => (line.match(/\p{L}+/gu) ?? []).map((w) => w.toLocaleLowerCase("de"))));
    for (const group of VARIETY.orthography.distinct ?? []) {
      assert.equal(new Set(group.map((w) => foldSpelling(w, VARIETY))).size, 1, `${group.join("/")} do not fold alike`);
      assert.ok(group.some((word) => attested.has(word.toLocaleLowerCase("de"))), `the course writes none of ${group.join("/")}`);
    }
    // So «Sätz» (sentences) is not the course's «setz» (sit down) written another way.
    assert.deepEqual(found("Drüü Sätz statt eim."), []);
  });
});

describe("a sourced passage can be found again and is credited", () => {
  test("page, exact revision, authors and licence, for every one", () => {
    for (const text of READING.sourced) {
      const s = text.source;
      assert.match(s.url, /^https:\/\/als\.wikipedia\.org\/w\/index\.php\?title=.+&oldid=\d+$/, text.id);
      assert.ok(s.url.endsWith(`oldid=${s.revision}`), `${text.id}: the link is not to the revision it names`);
      assert.match(s.authors, /action=history$/, text.id);
      assert.equal(s.licence, "CC BY-SA 4.0");
      assert.match(s.licenceUrl, /^https:\/\/creativecommons\.org\/licenses\/by-sa\/4\.0\//);
      assert.match(s.retrieved, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(text.sentences.length >= 2 && text.sentences.every((line) => line.trim() === line && line.length > 0));
      assert.ok(text.paragraphs.every((at) => at > 0 && at < text.sentences.length));
    }
  });

  test("the harvest adds up, and says most of what was read was refused", () => {
    const h = READING.harvest!;
    assert.ok(h.pagesRead <= h.pagesMarked && h.sentencesClean <= h.sentences && h.passagesClean <= h.passages);
    assert.ok(h.sentencesClean / h.sentences < 0.5, "the count no longer says what the file says about it");
    for (const kind of ["spelling", "standard", "dialect"]) assert.ok((h.refused[kind] ?? 0) <= h.sentences - h.sentencesClean, kind);
    assert.ok(READING.sourced.length <= h.passages);
  });

  test("the word asked about after a sourced text is in it, and in the vocabulary", () => {
    for (const text of READING.sourced) {
      assert.ok(text.word, `${text.id} names no word`);
      assert.ok(text.sentences.some((line) => new RegExp(`(?<!\\p{L})${text.word}(?!\\p{L})`, "iu").test(line)), `${text.id}: «${text.word}» is not in the text`);
      assert.ok(WORD_MEANINGS.has(text.word!.toLocaleLowerCase()), `${text.id}: «${text.word}» has no single meaning in the vocabulary`);
    }
  });
});

describe("the questions after a text", () => {
  const authoredIn = (locale: (typeof LOCALES)[number]) => (id: string) =>
    (getDictionary(locale).reading.texts as Record<string, { questions: unknown[] } | undefined>)[id]?.questions.length ?? 0;

  test("one to four for every text, never «where are you?», and one word last", () => {
    for (const text of SHELF) {
      const questions = questionsFor(text, { scenes: RUN_SCENES, meanings: MEANING_ITEMS, authored: authoredIn("de") });
      // Two where no line of the text has fair near misses (the standard, 2026-12-03): the gist and the word.
      // «Where are you in this text?» left on 2026-12-16: the heading answered it.
      assert.ok(questions.length >= 1 && questions.length <= 4, `${text.id} asks ${questions.length}`);
      assert.ok(!questions.some((q) => q.kind === "where"), `${text.id} asks where it is`);
      assert.equal(questions.at(-1)!.kind, "word", `${text.id} does not end on a word`);
      assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
      for (const q of questions) {
        assert.ok(q.answer >= 0 && q.answer < q.options.length, q.id);
        assert.equal(new Set(q.options).size, q.options.length, `${q.id} offers an option twice`);
        // What is quoted is a sentence of this text, and the word is in it.
        if (q.said) assert.ok(text.sentences.some((s) => s.target === q.said), `${q.id} quotes a line that is not in the text`);
        if (q.focus) assert.ok(q.said!.includes(q.focus), q.id);
      }
    }
  });

  test("a word is asked about only in the sense its sentence has", () => {
    for (const text of SHELF.filter((t) => t.origin.kind === "situation")) {
      const word = questionsFor(text, { scenes: RUN_SCENES, meanings: MEANING_ITEMS, authored: () => 0 }).find((q) => q.kind === "word")!;
      const bridge = text.sentences.find((s) => s.target === word.said)!.bridge!;
      const means = word.options[word.answer]!;
      assert.ok(means.split(/[,;/]/).some((gloss) => new RegExp(`(?<!\\p{L})${gloss.trim()}(?!\\p{L})`, "iu").test(bridge)), `${text.id}: «${word.focus}» is "${means}" in the vocabulary and the line says "${bridge}"`);
    }
  });

  test("every sourced text has its two written questions in every language, three options each", () => {
    for (const locale of LOCALES) {
      const texts = getDictionary(locale).reading.texts as Record<string, { questions: { q: string; options: string[] }[] } | undefined>;
      assert.deepEqual(Object.keys(texts).sort(), READING.sourced.map((t) => t.id).sort(), `${locale}: the written questions and the sourced texts are two lists`);
      for (const [id, text] of Object.entries(texts)) {
        assert.equal(text!.questions.length, 2, `${locale}.${id}`);
        for (const q of text!.questions) assert.equal(new Set(q.options).size, 3, `${locale}.${id}: ${q.q}`);
      }
    }
  });

  test("what the Swiss German page says about reading passes the reading gate too", () => {
    // The one interface language that is the variety: its questions are in
    // the dialect, so they are held to what the texts are held to.
    const failures: string[] = [];
    const walk = (value: unknown, path: string) => {
      if (typeof value === "string") {
        const problems = purityProblems(value.replace(/«[^»]*»|\{\w+\}/g, " "), VARIETY, PUBLISHED);
        if (problems.length) failures.push(`${path}: ${problems.map((p) => p.form).join(", ")}`);
      } else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, `${path}.${k}`);
    };
    walk(getDictionary("gsw").reading, "reading");
    assert.deepEqual(failures, []);
  });
});

describe("a tapped word", () => {
  test("shows the vocabulary's meaning, and nothing where the vocabulary has two", () => {
    const all = wordMeanings(VARIETY);
    assert.equal(all.get("nöd"), "nicht");
    assert.equal(all.get("isch"), "ist");
    // A form with two meanings in the vocabulary has no entry: no guess.
    const targets = new Map<string, Set<string>>();
    for (const w of VARIETY.vocabulary ?? []) for (const e of [w, ...(w.forms ?? [])]) targets.set(e.target.toLocaleLowerCase(), (targets.get(e.target.toLocaleLowerCase()) ?? new Set()).add(e.bridge));
    for (const [form, bridges] of targets) if (bridges.size > 1) assert.equal(all.has(form), false, `«${form}» has ${bridges.size} meanings`);
  });

  test("only the words of the text travel, and an unknown word has none", () => {
    const some = meaningsIn([{ target: "Das isch nöd Xyzzy." }], WORD_MEANINGS);
    assert.deepEqual(Object.keys(some).sort(), ["isch", "nöd"]);
  });

  test("a sentence is cut into words and what stands between them, losing nothing", () => {
    const line = "«Belvoir», wo s hät – oder nöd?";
    assert.equal(pieces(line).map((p) => p.text).join(""), line);
    assert.deepEqual(pieces("Häts no?").filter((p) => p.word).map((p) => p.text), ["Häts", "no"]);
  });
});

describe("what a reader has read", () => {
  const now = new Date("2026-11-26T10:00:00Z");
  const later = (days: number) => new Date(now.getTime() + days * 86_400_000);

  test("new, then read, then due again on the practice ladder", () => {
    assert.equal(stateOf(NO_READING_LOG, "a", now), "new");
    const log = logRead(NO_READING_LOG, "a", 3, 4, now);
    assert.equal(stateOf(log, "a", now), "read");
    assert.equal(stateOf(log, "a", later(1)), "due");
    // Read again and understood: it stays away longer.
    const again = logRead(log, "a", 4, 4, later(1));
    assert.equal(stateOf(again, "a", later(3)), "read");
    assert.equal(stateOf(again, "a", later(4)), "due");
    // Not understood: back to the first step.
    assert.equal(logRead(again, "a", 1, 4, later(4)).a!.step, 0);
  });

  test("the next text is one that is due, else the first unread one, never the one just read", () => {
    const shelf = [{ id: "a" }, { id: "b" }, { id: "c" }];
    assert.equal(nextText(shelf, NO_READING_LOG, now, "a")?.id, "b");
    const log = logRead(logRead(NO_READING_LOG, "a", 2, 2, now), "b", 2, 2, now);
    assert.equal(nextText(shelf, log, now, "b")?.id, "c");
    assert.equal(nextText(shelf, logRead(log, "c", 2, 2, later(2)), later(2), "c")?.id, "a");
    assert.equal(nextText([{ id: "a" }], log, now, "a"), undefined);
    assert.equal(readCount(log, shelf), 2);
  });

  test("a stored log that does not add up is not believed", () => {
    assert.equal(decodeReadingLog("nonsense"), null);
    assert.deepEqual(decodeReadingLog(JSON.stringify({ a: { at: 1, right: 5, of: 2, step: 0, due: 2 }, b: { at: 1, right: 1, of: 2, step: 99, due: 2 }, c: "x" })), {
      b: { at: 1, right: 1, of: 2, step: 4, due: 2 },
    });
  });

  test("length is counted in words, and a minute is forty of them", () => {
    assert.equal(wordCount([{ target: "S Tram fahrt hüt nöd." }, { target: "De See isch 36 m tüüf." }]), 11);
    assert.equal(minutesFor(120), 3);
    assert.equal(minutesFor(8), 1);
  });
});
