import { test } from "node:test";
import assert from "node:assert/strict";
import { NO_HISTORY } from "../practice/history.ts";
import { NO_MEMORY } from "../practice/memory.ts";
import { EMPTY_MODEL } from "../practice/model.ts";
import { recordAnswer, type Answer, type Ledger as RecordLedger } from "../practice/record.ts";
import { NO_STATS } from "../practice/stats.ts";
import { KIND_META } from "../practice/kinds/meta.ts";
import { subjectOf } from "../practice/subject.ts";
import type { PracticeItem } from "../practice/types.ts";
import { decodeEvidence, NO_EVIDENCE, TREND_DAYS_KEPT, trendKey } from "./evidence.ts";
import { difficultyOf, wayOfAnswer } from "./difficulty.ts";
import { changeOf, MIN_SAMPLE, MIN_SPAN_DAYS, practiseSkill, trendsOf } from "./trend.ts";
import { PACK_ITEMS } from "../practice/published.ts";

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 10, 1, 9);

type Book = Required<RecordLedger>;
const empty = (): Book => ({ history: NO_HISTORY, model: EMPTY_MODEL, memory: NO_MEMORY, stats: NO_STATS, evidence: NO_EVIDENCE });

function answer(book: Book, item: PracticeItem, outcome: "right" | "wrong", at: number, how: Answer["how"] = { mode: "choose" }, first = true): Book {
  const r = recordAnswer(book, { item, outcome, first, kind: "taught", how }, new Date(at));
  return {
    history: r.history ?? book.history,
    model: r.model ?? book.model,
    memory: r.memory ?? book.memory,
    stats: r.stats ?? book.stats,
    evidence: r.evidence ?? book.evidence,
  };
}

// Listening questions, one per subject, all asked the same way: one series.
const LISTEN = (() => {
  const seen = new Set<string>();
  return PACK_ITEMS.filter((i) => {
    if (KIND_META[i.kind].skill !== "understand" || i.kind === "translate" || i.kind === "build") return false;
    if (difficultyOf(i, wayOfAnswer(i, "choose")) !== "easy") return false;
    const s = subjectOf(i);
    if (seen.has(s)) return false;
    seen.add(s);
    return true;
  }).slice(0, 40);
})();
const KEY = trendKey("understand", "easy");

test("listening moves from 5/10 to 8/10 over three weeks, and the sessions behind it are there", () => {
  assert.ok(LISTEN.length >= 20, "enough fresh listening questions in the pack");
  let book = empty();
  LISTEN.slice(0, 10).forEach((item, i) => (book = answer(book, item, i < 5 ? "right" : "wrong", T0 + i * 1000)));
  LISTEN.slice(10, 20).forEach((item, i) => (book = answer(book, item, i < 8 ? "right" : "wrong", T0 + 21 * DAY + i * 1000)));
  const trend = trendsOf(book.evidence).find((t) => t.skill === "understand" && t.tier === "easy")!;
  assert.equal(trend.sessions.length, 2);
  assert.deepEqual(trend.total, { asked: 20, right: 13 });
  assert.deepEqual(trend.change && [trend.change.from.right, trend.change.from.asked, trend.change.to.right, trend.change.to.asked, trend.change.days], [5, 10, 8, 10, 21]);
});

test("repeats cannot inflate the trend: a question answered before is not fresh, and a requeued one is not a first attempt", () => {
  let book = empty();
  const ten = LISTEN.slice(0, 10);
  ten.forEach((item, i) => (book = answer(book, item, i < 5 ? "right" : "wrong", T0 + i * 1000)));
  // Three weeks later the SAME ten, all right: memory of those lines, not the skill.
  ten.forEach((item, i) => (book = answer(book, item, "right", T0 + 21 * DAY + i * 1000)));
  // And a requeued answer in the same sitting.
  book = answer(book, LISTEN[30]!, "right", T0 + 21 * DAY + 60_000, { mode: "choose" }, false);
  const trend = trendsOf(book.evidence).find((t) => t.skill === "understand" && t.tier === "easy")!;
  assert.equal(trend.sessions.length, 1, "only the first session's fresh answers are in the series");
  assert.deepEqual(trend.total, { asked: 10, right: 5 });
  assert.equal(trend.change, null);
});

test("hints and a model's help cannot inflate the trend", () => {
  let book = empty();
  LISTEN.slice(0, 10).forEach((item, i) => (book = answer(book, item, i < 5 ? "right" : "wrong", T0 + i * 1000)));
  LISTEN.slice(10, 20).forEach((item, i) => (book = answer(book, item, "right", T0 + 21 * DAY + i * 1000, { mode: "choose", help: i % 2 ? "hinted" : "model" })));
  const trend = trendsOf(book.evidence).find((t) => t.skill === "understand" && t.tier === "easy")!;
  assert.deepEqual(trend.total, { asked: 10, right: 5 });
});

test("changing difficulty cannot inflate the trend: easy and hard answers are separate series", () => {
  const typed = PACK_ITEMS.filter((i) => i.kind === "translate").slice(0, 10);
  let book = empty();
  typed.forEach((item, i) => (book = answer(book, item, "wrong", T0 + i * 1000, { mode: "type" })));
  LISTEN.slice(0, 10).forEach((item, i) => (book = answer(book, item, "right", T0 + 21 * DAY + i * 1000)));
  const trends = trendsOf(book.evidence);
  for (const t of trends) assert.ok(t.change === null, `${t.skill}:${t.tier} has one session, so no rate`);
  assert.ok(trends.some((t) => t.tier === "easy") && trends.some((t) => t.tier !== "easy"));
});

test("thin evidence shows the results and defers the rate", () => {
  assert.equal(changeOf([{ day: 1, asked: MIN_SAMPLE - 1, right: 0 }, { day: 30, asked: 10, right: 10 }]), null, "a first session too small");
  assert.equal(changeOf([{ day: 1, asked: 10, right: 2 }, { day: MIN_SPAN_DAYS - 1, asked: 10, right: 9 }]), null, "too close together");
  assert.ok(changeOf([{ day: 1, asked: 10, right: 2 }, { day: 1 + MIN_SPAN_DAYS, asked: 10, right: 9 }]));
});

test("the trend is kept for months, not a fortnight, and survives storage", () => {
  const days = Array.from({ length: TREND_DAYS_KEPT + 5 }, (_, i) => [20000 + i, 1, 0]);
  const back = decodeEvidence(JSON.stringify({ [KEY]: { top: {}, days } }))!;
  assert.equal(back[KEY]!.days.length, TREND_DAYS_KEPT);
});

test("«practise this skill» opens a drill where there is one, else the sitting mode that asks it", () => {
  assert.deepEqual(practiseSkill("forms"), { scope: { kind: "skill", id: "forms" } });
  assert.deepEqual(practiseSkill("understand"), { scope: { kind: "all" }, mode: "understand" });
  assert.deepEqual(practiseSkill("produce"), { scope: { kind: "all" }, mode: "write" });
});
