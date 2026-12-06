import { test } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "../../i18n/index.ts";
import { EMPTY_MODEL } from "../practice/model.ts";
import { NO_MEMORY } from "../practice/memory.ts";
import { masteryOf, type Mastery } from "./mastery.ts";
import { panelOf } from "./panel.ts";
import { planFor } from "./subjects.ts";
import { topicTitles } from "./titles.ts";

/**
 * THE PANEL, LAID OUT IN TWO READER LANGUAGES. The views are client
 * components and the suite has no DOM; every string the panel draws comes from
 * `panelOf`, so this is the panel's text exactly as it is printed.
 */
const PLAN = planFor("scenes:apero")!;
const CYRILLIC = /\p{Script=Cyrillic}/u;

function learner(): Mastery {
  // Part way: some words, some lines, one sitting with a miss, an easy level passed.
  const words = Object.fromEntries(PLAN.words.slice(0, 5).map((w) => [w.target, { asked: 5, missed: 0 }]));
  const lines = Object.fromEntries(PLAN.lines.slice(0, 6).map((l) => [l.key, { asked: 3, missed: 0 }]));
  const topics = Object.fromEntries(PLAN.topics.slice(0, 1).map((id) => [id, { asked: 6, missed: 0 }]));
  const day = Math.floor(Date.UTC(2026, 11, 5) / 86_400_000);
  return masteryOf(PLAN, {
    model: { ...EMPTY_MODEL, words, lines, topics },
    memory: NO_MEMORY,
    evidence: {
      "scenes:apero": { top: { cloze: 0, reply: 0 }, days: [[day, 12, 2]] },
      // The five words were answered right at Medium (tiles): an Easy right answer alone does not make a word known.
      ...Object.fromEntries(PLAN.words.slice(0, 5).map((w) => [`words:${w.target}`, { top: { translate: 1 as const }, days: [] }])),
    },
    now: new Date(Date.UTC(2026, 11, 5, 18)),
  });
}

for (const locale of ["en", "ru"] as const) {
  test(`the apéro panel in ${locale}: the reader's words, the Zurich words with their articles, nothing else`, () => {
    const dict = getDictionary(locale);
    const m = learner();
    const view = panelOf(m, dict.mastery, (id) => topicTitles(dict, PLAN.topics)[id]);
    assert.ok(m.percent > 0 && m.percent < 100, String(m.percent));
    assert.equal(view.percent, dict.mastery.percent.replace("{n}", String(m.percent)));
    assert.deepEqual(view.rows.map((r) => r.id), ["words", "sentences", "clean", "accuracy", "hardest"]);
    for (const row of view.rows) {
      assert.doesNotMatch(row.text, /\{[a-z]+\}/, `unfilled placeholder: ${row.text}`);
      if (locale === "ru") assert.match(row.text, CYRILLIC, row.text);
      else assert.doesNotMatch(row.text, CYRILLIC, row.text);
    }
    assert.ok(view.rows[0]!.text.includes(`5`) && view.rows[0]!.text.includes(String(PLAN.words.length)));
    assert.ok(view.rows[3]!.text.includes("10") && view.rows[3]!.text.includes("12"), "10 of 12 right lately");
    for (const topic of view.topics) {
      assert.ok(Object.values(dict.mastery.states).includes(topic.state));
      assert.equal(topic.title, (dict.grammar.topics as Record<string, { title: string }>)[topic.id]!.title);
    }
    // The weak words are the pack's Zurich words, with the article where the word list has one.
    assert.ok(view.weak && view.weak.words.length > 0);
    const shown = PLAN.words.map((w) => (w.article ? `${w.article} ${w.target}` : w.target));
    for (const word of view.weak.words) assert.ok(shown.includes(word), word);
    for (const word of view.weak.words) assert.doesNotMatch(word, CYRILLIC);
  });
}

test("a fresh learner: 0, no level passed, the whole situation to practise", () => {
  const dict = getDictionary("de");
  const m = masteryOf(PLAN, { model: EMPTY_MODEL, memory: NO_MEMORY, evidence: {}, now: new Date() });
  const view = panelOf(m, dict.mastery, () => undefined);
  assert.equal(m.percent, 0);
  assert.equal(view.rows.find((r) => r.id === "hardest")!.text, dict.mastery.hardestNone.replace("{offered}", dict.mastery.tiers.hard));
  assert.equal(view.rows.find((r) => r.id === "accuracy")!.text, dict.mastery.accuracyNone);
  assert.ok(m.practise.length > 0);
});

test("every dictionary has every panel string, with the same placeholders", () => {
  const de = getDictionary("de").mastery;
  const holes = (s: string) => (s.match(/\{[a-z]+\}/g) ?? []).sort().join(",");
  for (const locale of ["de", "gsw", "en", "fr", "it", "rm", "ru"] as const) {
    const t = getDictionary(locale).mastery;
    for (const key of Object.keys(de) as (keyof typeof de)[]) {
      const a = de[key];
      const b = t[key];
      if (typeof a === "string") assert.equal(holes(b as string), holes(a), `${locale}.mastery.${key}`);
      else assert.deepEqual(Object.keys(b), Object.keys(a), `${locale}.mastery.${key}`);
    }
    assert.ok(getDictionary(locale).practice.nail.entry.length > 0, "the one button's words");
  }
});

test("«and n more» opens the whole weak list and folds it back, in the reader's words (walk on 9f8de40)", async () => {
  const { weakWordsShown, WEAK_SHOWN } = await import("./panel.ts");
  const shopping = planFor("scenes:shopping")!;
  const m = masteryOf(shopping, { model: EMPTY_MODEL, memory: NO_MEMORY, evidence: {}, now: new Date() });
  for (const locale of ["en", "ru"] as const) {
    const t = getDictionary(locale).mastery;
    const view = panelOf(m, t, () => undefined);
    assert.ok(view.weak && view.weak.all.length > WEAK_SHOWN, `${view.weak?.all.length} weak words`);
    const rest = view.weak.all.length - WEAK_SHOWN;
    assert.equal(view.weak.more, t.more.replace("{n}", String(rest)));
    assert.equal(view.weak.less, t.less);
    assert.deepEqual(weakWordsShown(view.weak, false), view.weak.words);
    assert.equal(weakWordsShown(view.weak, false).length, WEAK_SHOWN);
    assert.deepEqual(weakWordsShown(view.weak, true), view.weak.all);
    assert.deepEqual(view.weak.all.slice(0, WEAK_SHOWN), view.weak.words, "the open list starts with the words already shown");
  }
  assert.match(getDictionary("ru").mastery.less, /\p{Script=Cyrillic}/u);
});

test("a short weak list has no «more» and nothing to open", async () => {
  const { weakWordsShown } = await import("./panel.ts");
  const weak = { words: ["s Säckli", "mir"], all: ["s Säckli", "mir"], more: null, less: "Show fewer", kinds: null };
  assert.deepEqual(weakWordsShown(weak, true), weak.words);
});
