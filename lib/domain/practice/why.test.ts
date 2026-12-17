import { test } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";
import { missedLast, whyOfPlan, whyOfStart, whyText, type RoundWhy } from "./why.ts";
import type { Lean, LeanTag } from "./lean.ts";
import { planSession } from "./session.ts";
import { sittingPool } from "./pool.ts";
import { ALL } from "./scope.ts";
import { seeded } from "./random.ts";
import { scheduleAnswer, type Memory } from "./memory.ts";
import { subjectOf } from "./subject.ts";
import type { PracticeItem } from "./types.ts";
import type { ItemStat, Stats } from "./stats.ts";

const NOW = new Date("2026-12-16T09:00:00Z");
const DAY = 86_400_000;

const line = (scene: string, n: number) =>
  ({ id: `cloze:${scene}:${n}`, kind: "cloze", source: { kind: "situation", scene, line: n } }) as unknown as PracticeItem;

const lean = (scenes: Record<string, LeanTag[]>): Lean => ({
  scenes: new Map(Object.entries(scenes)),
  words: new Map(),
  tags: [...new Set(Object.values(scenes).flat())],
});

test("a missed item is counted as missed, not again as a review or as new", () => {
  const items = [line("a", 1), line("a", 2), line("b", 1), line("c", 1)];
  const stats: Stats = {
    [subjectOf(items[0]!)]: { seen: 2, right: 1, typed: 0, ms: 0, at: 5, wrong: 5 },
  };
  const why = whyOfPlan({ items, due: [items[0]!.id, items[1]!.id], fresh: [items[2]!.id], stats, lean: null, from: { kind: "all" } });
  assert.deepEqual(why.counts, { size: 4, missed: 1, due: 1, fresh: 1, lean: 0 });
});

test("missedLast: wrong last time, and nothing right since", () => {
  assert.equal(missedLast(undefined), false);
  assert.equal(missedLast({ seen: 1, right: 0, typed: 0, ms: 0, at: 10, wrong: 10 }), true);
  assert.equal(missedLast({ seen: 2, right: 1, typed: 0, ms: 0, at: 20, wrong: 10 }), false);
  assert.equal(missedLast({ seen: 1, right: 0, typed: 0, ms: 0, at: 10, miss: { gave: "x", at: 10 } }), true);
});

test("a tag is named only when seated items carry it, the two covering most first", () => {
  const items = [line("sport1", 1), line("sport1", 2), line("work1", 1), line("other", 1)];
  const l = lean({ sport1: ["interest:sport"], work1: ["reason:work"], unseated: ["interest:food"] });
  const why = whyOfPlan({ items, due: [], fresh: items.map((i) => i.id), stats: {}, lean: l, from: { kind: "all" } });
  assert.deepEqual(why.tags, ["interest:sport", "reason:work"]);
  assert.equal(why.counts!.lean, 3);
});

test("the sentence, in German and English, from the counts", () => {
  const why: RoundWhy = { from: { kind: "focus" }, counts: { size: 8, missed: 2, due: 1, fresh: 5, lean: 8 }, tags: ["reason:care", "interest:work"] };
  assert.equal(
    whyText(why, getDictionary("de").practice.roundWhy, "de"),
    "8 Fragen aus deinen Situationen: 2 hattest du zuletzt falsch, 1 zum Wiederholen, 5 neu, alle rund um Pflege und Arbeit.",
  );
  assert.equal(
    whyText({ ...why, counts: { ...why.counts!, lean: 3 } }, getDictionary("en").practice.roundWhy, "en"),
    "8 questions from your situations: 2 you got wrong last time, 1 to review, 5 new, 3 about care and work.",
  );
});

test("an answer named twice is said once, and the next one takes its place", () => {
  const de = getDictionary("de").practice.roundWhy;
  const why: RoundWhy = { from: { kind: "focus" }, counts: { size: 8, missed: 0, due: 0, fresh: 8, lean: 6 }, tags: ["role:care", "reason:care", "interest:family"] };
  assert.equal(whyText(why, de, "de"), "8 Fragen aus deinen Situationen: 8 neu, 6 rund um Pflege und Familie.");
  assert.equal(whyText({ ...why, tags: ["role:care", "reason:care"] }, de, "de"), "8 Fragen aus deinen Situationen: 8 neu, 6 rund um Pflege.");
});

test("before the round: no counts, and a tag only where the scope has something for it", () => {
  const l = lean({ badi: ["interest:sport"], doctor: ["reason:everyday"] });
  const en = getDictionary("en").practice.roundWhy;
  assert.equal(whyText(whyOfStart({ from: { kind: "all" }, lean: l, scenes: null, leans: true }), en, "en"), "A round from everything: mostly about sport and everyday life.");
  // A sitting on the doctor's scenes promises nothing about sport.
  assert.deepEqual(whyOfStart({ from: { kind: "focus" }, lean: l, scenes: ["doctor"], leans: true }).tags, ["reason:everyday"]);
  // A page's own scope does not lean, so it names no tag.
  assert.equal(whyText(whyOfStart({ from: { kind: "scope", name: "At the doctor" }, lean: l, scenes: ["doctor"], leans: false }), en, "en"), "A round on “At the doctor”.");
  // Nothing chosen: no lean, the plain line.
  assert.equal(whyText(whyOfStart({ from: { kind: "all" }, lean: null, scenes: null, leans: true }), en, "en"), "A round from everything.");
});

test("every locale fills every placeholder, for one and for many", () => {
  for (const locale of LOCALES) {
    const words = getDictionary(locale).practice.roundWhy;
    for (const n of [1, 2, 5, 21]) {
      const why: RoundWhy = { from: { kind: "scope", name: "X" }, counts: { size: n + 3, missed: n, due: 1, fresh: 1, lean: n }, tags: ["goal:exam", "role:care"] };
      for (const text of [whyText(why, words, locale), whyText({ ...why, counts: undefined }, words, locale)]) {
        assert.doesNotMatch(text, /[{}]/, `${locale}: ${text}`);
        assert.ok(text.length > 10, `${locale}: ${text}`);
      }
    }
  }
});

test("on a real round, the line's counts are the plan's own", () => {
  const items = sittingPool(ALL);
  let memory: Memory = {};
  const seen: string[] = [];
  const stats: Record<string, ItemStat> = {};
  // Three days of sittings, every third answer wrong, so the fourth has reviews and misses.
  for (let day = 0; day < 3; day += 1) {
    const now = new Date(NOW.getTime() - (3 - day) * DAY);
    const plan = planSession({ items, saved: [], now, memory, seen, random: seeded(day + 1) });
    plan.items.forEach((item, i) => {
      const right = i % 3 !== 0;
      memory = scheduleAnswer(memory, item, right ? "right" : "wrong", now);
      const at = now.getTime() + i;
      stats[subjectOf(item)] = { seen: 1, right: right ? 1 : 0, typed: 0, ms: 0, at, ...(right ? {} : { wrong: at }) };
      seen.push(item.id);
    });
  }
  const plan = planSession({ items, saved: [], now: NOW, memory, seen, random: seeded(9) });
  const why = whyOfPlan({ items: plan.items, due: plan.due, fresh: [...plan.fresh, ...plan.beyond], stats, lean: null, from: { kind: "all" } });
  const c = why.counts!;
  assert.equal(c.size, plan.items.length);
  assert.ok(c.missed + c.due + c.fresh <= c.size);
  assert.equal(c.missed + c.due, plan.items.filter((i) => plan.due.includes(i.id) || missedLast(stats[subjectOf(i)])).length);
  assert.ok(c.due + c.missed > 0, "the fourth day has reviews");
});
