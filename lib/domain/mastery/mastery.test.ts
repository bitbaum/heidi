import { test } from "node:test";
import assert from "node:assert/strict";
import { NO_HISTORY } from "../practice/history.ts";
import { NO_MEMORY } from "../practice/memory.ts";
import { EMPTY_MODEL } from "../practice/model.ts";
import { recordAnswer, type Ledger as RecordLedger } from "../practice/record.ts";
import { NO_STATS } from "../practice/stats.ts";
import type { PracticeItem } from "../practice/types.ts";
import { tiersOf, tierRank, type Way } from "./difficulty.ts";
import { decodeEvidence, NO_EVIDENCE } from "./evidence.ts";
import { CLEAN_SESSIONS, masteryOf, planOf, type Ledger } from "./mastery.ts";
import { sceneSubject } from "./subjects.ts";

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 11, 1, 9);

/** The hardest way a question can be answered: what a diligent learner picks. */
function hardestWay(item: PracticeItem): Way {
  return tiersOf(item).reduce((a, b) => (tierRank(b.tier) > tierRank(a.tier) ? b : a)).way;
}

type Book = Required<RecordLedger>;
const fresh = (): Book => ({ history: NO_HISTORY, model: EMPTY_MODEL, memory: NO_MEMORY, stats: NO_STATS, evidence: NO_EVIDENCE });

/** One sitting: every question of the subject answered once, in order, at `at`. */
function sitting(book: Book, items: readonly PracticeItem[], at: number, outcome: (item: PracticeItem, i: number) => "right" | "wrong" = () => "right"): Book {
  let next = book;
  items.forEach((item, i) => {
    const way = hardestWay(item);
    const recorded = recordAnswer(
      next,
      { item, outcome: outcome(item, i), first: true, kind: "taught", how: way === "card" ? undefined : { mode: way } },
      new Date(at + i * 1000),
    );
    next = {
      history: recorded.history ?? next.history,
      model: recorded.model ?? next.model,
      memory: recorded.memory ?? next.memory,
      stats: recorded.stats ?? next.stats,
      evidence: recorded.evidence ?? next.evidence,
    };
  });
  return next;
}

const ledger = (book: Book, at: number): Ledger => ({ model: book.model, memory: book.memory, evidence: book.evidence, stats: book.stats, now: new Date(at) });

const APERO = sceneSubject("apero");
const PLAN = planOf(APERO);

test("a fresh account is at 0, and the apéro has words, sentences, grammar points and a hardest level", () => {
  const m = masteryOf(PLAN, ledger(fresh(), T0));
  assert.equal(m.percent, 0);
  assert.ok(m.words.total > 0 && m.sentences.total > 0 && m.topics.length > 0);
  assert.equal(m.hardestOffered, "hard");
  assert.equal(m.hardestPassed, null);
  assert.ok(m.words.total === PLAN.words.length);
  assert.ok(PLAN.words.some((w) => w.article), "words carry their Zurich article where the word list has one");
});

test("NEVER 100 AFTER ONE SESSION: every question right, the hardest way, several times over in one day", () => {
  for (const scene of ["apero", "doctor", "school-parents", "bakery"]) {
    const subject = sceneSubject(scene);
    if (subject.items.length === 0) continue;
    let book = fresh();
    // Three passes in the same day: still one sitting.
    for (let pass = 0; pass < 3; pass += 1) book = sitting(book, subject.items, T0 + pass * 3_600_000);
    const m = masteryOf(planOf(subject), ledger(book, T0 + 4 * 3_600_000));
    assert.ok(m.percent < 100, `${scene}: ${m.percent}% after one day`);
    assert.equal(m.cleanSessions, 1, `${scene}: one day is one sitting`);
    assert.ok(m.percent <= 87, `${scene}: ${m.percent}% is above the one-day ceiling`);
  }
});

test("a fresh account, any outcome order, one day: below 100 (property, seeded)", () => {
  let seed = 7;
  const random = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  for (let run = 0; run < 20; run += 1) {
    const share = random();
    const book = sitting(fresh(), PLAN.questions ? APERO.items : [], T0, () => (random() < share ? "right" : "wrong"));
    assert.ok(masteryOf(PLAN, ledger(book, T0 + DAY / 2)).percent < 100);
  }
});

test("100 is reachable: everything right, the hardest way, in spaced sittings over weeks", () => {
  let book = fresh();
  let at = T0;
  for (const gap of [0, 3, 8, 20, 45]) {
    at += gap * DAY;
    book = sitting(book, APERO.items, at);
  }
  const m = masteryOf(PLAN, ledger(book, at + 3_600_000));
  assert.equal(m.cleanSessions, CLEAN_SESSIONS);
  assert.equal(m.hardestPassed, "hard");
  assert.equal(m.percent, 100, JSON.stringify(m.parts));
});

test("IT DECAYS: half a year without a review, and what was 100 is not", () => {
  let book = fresh();
  let at = T0;
  for (const gap of [0, 3, 8, 20, 45]) {
    at += gap * DAY;
    book = sitting(book, APERO.items, at);
  }
  const later = masteryOf(PLAN, ledger(book, at + 400 * DAY));
  assert.ok(later.percent < 50, `${later.percent}% after 400 days away`);
  assert.equal(later.cleanSessions, 0, "sittings older than a quarter no longer count");
});

test("THE LUCKY RUN: two clean sittings and a third with mistakes is not 100, and says so", () => {
  let book = fresh();
  let at = T0;
  for (const gap of [0, 3, 8, 20]) {
    at += gap * DAY;
    book = sitting(book, APERO.items, at);
  }
  at += 45 * DAY;
  book = sitting(book, APERO.items, at, (_, i) => (i % 9 === 0 ? "wrong" : "right"));
  const m = masteryOf(PLAN, ledger(book, at + 3_600_000));
  assert.ok(m.percent < 100);
  assert.equal(m.cleanSessions, CLEAN_SESSIONS - 1);
  assert.ok(m.accuracy && m.accuracy.right < m.accuracy.asked);
  assert.ok(m.practise.length > 0, "something to practise");
  assert.ok(m.practise.every((s) => (book.stats[s]?.wrong ?? 0) > 0), "what was just missed");
});

test("what is weak comes first in «Bis es sitzt», and every subject is one a sitting can take", () => {
  const book = sitting(fresh(), APERO.items.slice(0, 40), T0);
  const m = masteryOf(PLAN, ledger(book, T0 + DAY));
  assert.ok(m.practise.length > 0 && m.practise.length <= 30);
  for (const s of m.practise) assert.match(s, /^(line|word|item|rule):/);
});

test("the stored evidence survives a round trip and refuses junk", () => {
  const book = sitting(fresh(), APERO.items.slice(0, 10), T0);
  assert.deepEqual(decodeEvidence(JSON.stringify(book.evidence)), book.evidence);
  assert.equal(decodeEvidence("nonsense"), null);
  assert.deepEqual(decodeEvidence(JSON.stringify({ all: { top: { form: 7 }, days: [[1, 2, 5], "x"] } })), { all: { top: {}, days: [] } });
});
