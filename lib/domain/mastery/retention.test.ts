import { test } from "node:test";
import assert from "node:assert/strict";
import { NO_HISTORY } from "../practice/history.ts";
import { NO_MEMORY } from "../practice/memory.ts";
import { EMPTY_MODEL } from "../practice/model.ts";
import { recordAnswer, type Answer, type Ledger as RecordLedger } from "../practice/record.ts";
import { NO_STATS } from "../practice/stats.ts";
import { KIND_META } from "../practice/kinds/meta.ts";
import { itemsFor } from "../practice/mode.ts";
import { subjectOf } from "../practice/subject.ts";
import type { PracticeItem } from "../practice/types.ts";
import { PACK_ITEMS } from "../practice/published.ts";
import { decodeEvidence, isTrendKey, NO_EVIDENCE, retainKey, TREND_DAYS_KEPT } from "./evidence.ts";
import { difficultyOf, wayOfAnswer } from "./difficulty.ts";
import { drawProbe, MIN_RETAINED, PROBE_SIZE, RETENTION_DAYS, restedSubjects, retentionsOf } from "./retention.ts";
import { trendsOf } from "./trend.ts";

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 10, 1, 9);

type Book = Required<RecordLedger>;
const empty = (): Book => ({ history: NO_HISTORY, model: EMPTY_MODEL, memory: NO_MEMORY, stats: NO_STATS, evidence: NO_EVIDENCE });

function answer(book: Book, item: PracticeItem, outcome: "right" | "wrong", at: number, kind: Answer["kind"] = "taught", how: Answer["how"] = { mode: "choose" }, first = true): Book {
  const r = recordAnswer(book, { item, outcome, first, kind, how }, new Date(at));
  return {
    history: r.history ?? book.history,
    model: r.model ?? book.model,
    memory: r.memory ?? book.memory,
    stats: r.stats ?? book.stats,
    evidence: r.evidence ?? book.evidence,
  };
}

// Listening questions a test may ask, one per subject, all at one level: one retention series.
const LISTEN = (() => {
  const seen = new Set<string>();
  return itemsFor(PACK_ITEMS, "mixed", "test").filter((i) => {
    if (KIND_META[i.kind].skill !== "understand") return false;
    if (difficultyOf(i, wayOfAnswer(i, "choose")) !== "easy") return false;
    const s = subjectOf(i);
    if (seen.has(s)) return false;
    seen.add(s);
    return true;
  }).slice(0, 20);
})();
const KEY = retainKey("understand", "easy");
const retention = (book: Book) => retentionsOf(book.evidence).find((r) => r.skill === "understand" && r.tier === "easy");

test("only subjects first met a week ago or more, and untouched since, are offered; one question each, longest-unseen first", () => {
  assert.ok(LISTEN.length >= 12, "enough listening questions a test may ask");
  let book = empty();
  LISTEN.slice(0, 6).forEach((item, i) => (book = answer(book, item, "right", T0 + i * 1000)));
  // Two of them practised again three days later: no longer held out.
  book = answer(book, LISTEN[0]!, "right", T0 + 3 * DAY);
  book = answer(book, LISTEN[1]!, "right", T0 + 3 * DAY);
  // And one met only yesterday.
  book = answer(book, LISTEN[6]!, "right", T0 + 7 * DAY);
  const now = T0 + RETENTION_DAYS * DAY + 60_000;
  const rested = restedSubjects(book.stats, now);
  assert.deepEqual(rested, LISTEN.slice(2, 6).map(subjectOf));
  const probe = drawProbe([...LISTEN, ...LISTEN], rested);
  assert.deepEqual(probe.map((i) => i.id), LISTEN.slice(2, 6).map((i) => i.id), "one per subject, in rested order");
  assert.ok(drawProbe(LISTEN, LISTEN.map(subjectOf)).length === PROBE_SIZE);
});

test("the probe is separate: its answers go into their own series, never the trend or an area's days", () => {
  let book = empty();
  LISTEN.slice(0, 5).forEach((item, i) => (book = answer(book, item, i < 3 ? "right" : "wrong", T0 + i * 1000)));
  const before = { trend: trendsOf(book.evidence), all: book.evidence.all, model: book.model, memory: book.memory, history: book.history };
  const later = T0 + 8 * DAY;
  LISTEN.slice(0, 5).forEach((item, i) => (book = answer(book, item, i < 4 ? "right" : "wrong", later + i * 1000, "probe")));
  assert.deepEqual(trendsOf(book.evidence), before.trend, "the trend did not move");
  assert.deepEqual(book.evidence.all, before.all, "no area's days moved");
  assert.equal(book.model, before.model);
  assert.equal(book.memory, before.memory);
  assert.equal(book.history, before.history);
  assert.ok(Object.keys(book.evidence).some((k) => k === KEY) && !isTrendKey(KEY));
  const r = retention(book)!;
  assert.deepEqual(r.total, { asked: 5, right: 4 });
  assert.equal(r.sessions.length, 1);
  assert.deepEqual(r.rate, { right: 4, asked: 5 });
  // Answering moved the subjects to today: none is offered again for another week.
  assert.deepEqual(restedSubjects(book.stats, later + DAY), []);
});

test("repeats and hints cannot count: a requeued answer, a hinted one and a model-helped one leave the series alone", () => {
  let book = empty();
  LISTEN.slice(0, 4).forEach((item, i) => (book = answer(book, item, "right", T0 + i * 1000)));
  const later = T0 + 9 * DAY;
  book = answer(book, LISTEN[0]!, "right", later, "probe", { mode: "choose", help: "hinted" });
  book = answer(book, LISTEN[1]!, "right", later, "probe", { mode: "choose", help: "model" });
  book = answer(book, LISTEN[2]!, "wrong", later, "probe");
  book = answer(book, LISTEN[2]!, "right", later + 1000, "probe", { mode: "choose" }, false);
  assert.deepEqual(retention(book)!.total, { asked: 1, right: 0 }, "only the one first, unaided answer");
});

test("thin evidence shows the results with their sample size and withholds the rate", () => {
  let book = empty();
  const few = LISTEN.slice(0, MIN_RETAINED - 1);
  few.forEach((item, i) => (book = answer(book, item, "right", T0 + i * 1000)));
  few.forEach((item, i) => (book = answer(book, item, "right", T0 + 8 * DAY + i * 1000, "probe")));
  const r = retention(book)!;
  assert.deepEqual(r.total, { asked: MIN_RETAINED - 1, right: MIN_RETAINED - 1 });
  assert.equal(r.rate, null);
});

test("the retention series is kept as long as the trend and survives storage beside it", () => {
  const days = Array.from({ length: TREND_DAYS_KEPT + 5 }, (_, i) => [20000 + i, 1, 0]);
  const back = decodeEvidence(JSON.stringify({ [KEY]: { top: {}, days } }))!;
  assert.equal(back[KEY]!.days.length, TREND_DAYS_KEPT);
});
