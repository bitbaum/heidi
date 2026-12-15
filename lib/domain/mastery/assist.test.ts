import { test } from "node:test";
import assert from "node:assert/strict";
import { NO_HISTORY } from "../practice/history.ts";
import { NO_MEMORY } from "../practice/memory.ts";
import { EMPTY_MODEL } from "../practice/model.ts";
import { recordAnswer, type Answer, type Ledger as RecordLedger } from "../practice/record.ts";
import { NO_STATS } from "../practice/stats.ts";
import type { PracticeItem } from "../practice/types.ts";
import { assistOf, unaided } from "./assist.ts";
import { decodeEvidence, noteAnswer, NO_EVIDENCE, type Evidence } from "./evidence.ts";
import { independenceOf } from "./independence.ts";
import { masteryOf, planOf } from "./mastery.ts";
import { sceneSubject } from "./subjects.ts";

const T0 = new Date(Date.UTC(2026, 11, 1, 9));
const APERO = sceneSubject("apero");
const TYPED = APERO.items.find((i) => i.kind === "translate")!;
const CHOSEN = APERO.items.find((i) => i.kind !== "translate" && i.kind !== "build")!;

type Book = Required<RecordLedger>;
const empty = (): Book => ({ history: NO_HISTORY, model: EMPTY_MODEL, memory: NO_MEMORY, stats: NO_STATS, evidence: NO_EVIDENCE });

function answer(book: Book, item: PracticeItem, how: Answer["how"], outcome: "right" | "wrong" = "right", at = T0): Book {
  const r = recordAnswer(book, { item, outcome, first: true, kind: "taught", how }, at);
  return {
    history: r.history ?? book.history,
    model: r.model ?? book.model,
    memory: r.memory ?? book.memory,
    stats: r.stats ?? book.stats,
    evidence: r.evidence ?? book.evidence,
  };
}

const alone = (e: Evidence) => e.all!.days.reduce((n, d) => n + (d[3] ?? 0), 0);

test("the four levels of help: typed is independent, chosen or tiled is tapped, a hint or a model outranks both", () => {
  assert.equal(assistOf("type"), "independent");
  assert.equal(assistOf("choose"), "tapped");
  assert.equal(assistOf("tap"), "tapped");
  assert.equal(assistOf("type", "hinted"), "hinted");
  assert.equal(assistOf("type", "model"), "model");
  assert.equal(assistOf("choose", "model"), "model");
  assert.deepEqual(["independent", "tapped", "hinted", "model"].map((a) => unaided(a as never)), [true, true, false, false]);
});

test("a supported answer cannot create an independent claim: a hundred right taps leave «independent» empty", () => {
  let book = empty();
  for (let i = 0; i < 100; i++) book = answer(book, CHOSEN, { mode: "choose" }, "right", new Date(T0.getTime() + i * 1000));
  assert.equal(alone(book.evidence), 0);
  const m = masteryOf(planOf(APERO), { ...book, now: T0 });
  assert.equal(m.independent, null, "no independent count from chosen answers");
  assert.ok(m.accuracy && m.accuracy.right === 100, "they are still right answers");
  assert.ok(m.review.includes("supported"), "and the reason a review is recommended says so");
  const course = independenceOf(book.evidence, T0, false);
  assert.equal(course.alone, null);
  assert.deepEqual(course.all, { right: 100, asked: 100 });
});

test("a typed answer with a hint or a model's help is not independent, and does not raise the hardest level", () => {
  let book = empty();
  book = answer(book, TYPED, { mode: "type", help: "hinted" });
  book = answer(book, TYPED, { mode: "type", help: "model" });
  assert.equal(alone(book.evidence), 0);
  assert.equal(book.evidence.all!.top[TYPED.kind], undefined, "a helped answer is no claim about the level");
  assert.equal(independenceOf(book.evidence, T0, false).alone, null);
});

test("a typed answer with no help counts as independent, separately from all answers", () => {
  let book = empty();
  book = answer(book, CHOSEN, { mode: "choose" });
  book = answer(book, TYPED, { mode: "type" });
  book = answer(book, TYPED, { mode: "type" }, "wrong");
  const course = independenceOf(book.evidence, T0, false);
  assert.deepEqual(course.all, { right: 2, asked: 3 });
  assert.deepEqual(course.alone, { right: 1, asked: 2 });
  assert.ok(course.review.includes("alone-missed"));
  assert.ok(!course.review.includes("supported"));
});

test("an overdue review is the first reason given", () => {
  assert.deepEqual(independenceOf(NO_EVIDENCE, T0, true).review, ["overdue"]);
});

test("the record survives storage: old three-number days still read, independent days keep their counts", () => {
  const typed = noteAnswer(NO_EVIDENCE, TYPED, "right", "type", T0, { assist: "independent" });
  const back = decodeEvidence(JSON.stringify(typed))!;
  assert.deepEqual(back.all, typed.all);
  assert.equal(back.all!.days[0]!.length, 5);
  const old = decodeEvidence(JSON.stringify({ all: { top: {}, days: [[20000, 4, 1]] } }))!;
  assert.deepEqual(old.all!.days, [[20000, 4, 1]]);
  // More alone than asked is not a record we wrote.
  assert.deepEqual(decodeEvidence(JSON.stringify({ all: { top: {}, days: [[20000, 1, 0, 2, 0]] } }))!.all!.days, []);
});
