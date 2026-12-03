import { test } from "node:test";
import assert from "node:assert/strict";
import { combineStats, decodeStats, GAVE_MAX, LIMIT, MS_MAX, NO_STATS, tally, type Stats } from "./stats.ts";
import { recordAnswer, modeOf } from "./record.ts";
import { NO_HISTORY } from "./history.ts";
import { NO_MEMORY } from "./memory.ts";
import { EMPTY_MODEL } from "./model.ts";
import type { PracticeItem } from "./types.ts";

const NOW = new Date("2026-12-01T10:00:00Z");
const LATER = new Date("2026-12-02T10:00:00Z");

test("an answer counts: seen, right, typed, time, and the last wrong answer", () => {
  let s: Stats = NO_STATS;
  s = tally(s, "word:Regierig", { outcome: "right", mode: "choose", ms: 2000 }, NOW);
  s = tally(s, "word:Regierig", { outcome: "wrong", mode: "type", given: " Rechnig ", ms: 4000 }, LATER);
  assert.deepEqual(s["word:Regierig"], {
    seen: 2,
    right: 1,
    typed: 1,
    ms: 6000,
    at: LATER.getTime(),
    miss: { gave: "Rechnig", at: LATER.getTime() },
    wrong: LATER.getTime(),
  });
});

test("a later right answer keeps the last wrong one; a skip is seen, not typed or right", () => {
  let s = tally(NO_STATS, "w", { outcome: "wrong", mode: "choose", given: "Rechnung" }, NOW);
  s = tally(s, "w", { outcome: "right", mode: "type" }, LATER);
  s = tally(s, "w", { outcome: "skipped", mode: "type" }, LATER);
  assert.equal(s.w!.seen, 3);
  assert.equal(s.w!.right, 1);
  assert.equal(s.w!.typed, 1);
  assert.deepEqual(s.w!.miss, { gave: "Rechnung", at: NOW.getTime() });
});

test("an idle tab does not count as thinking time, and a long answer is cut", () => {
  const s = tally(NO_STATS, "w", { outcome: "wrong", mode: "type", given: "x".repeat(500), ms: 3_600_000 }, NOW);
  assert.equal(s.w!.ms, MS_MAX);
  assert.equal(s.w!.miss!.gave.length, GAVE_MAX);
  assert.equal(tally(NO_STATS, "w", { outcome: "right", mode: "choose", ms: -5 }, NOW).w!.ms, 0);
});

test("the record is bounded: the most recently answered subjects are kept", () => {
  const big: Record<string, { seen: number; right: number; typed: number; ms: number; at: number }> = {};
  for (let i = 0; i < LIMIT; i++) big[`w${i}`] = { seen: 1, right: 1, typed: 0, ms: 0, at: i };
  const s = tally(big, "newest", { outcome: "right", mode: "choose" }, NOW);
  assert.equal(Object.keys(s).length, LIMIT);
  assert.ok(s.newest);
  assert.equal(s.w0, undefined, "the oldest went");
});

test("devices combine by sum; the newest wrong answer wins", () => {
  const phone = tally(NO_STATS, "w", { outcome: "wrong", mode: "choose", given: "old", ms: 1000 }, NOW);
  const laptop = tally(tally(NO_STATS, "w", { outcome: "wrong", mode: "type", given: "new", ms: 500 }, LATER), "v", { outcome: "right", mode: "choose" }, NOW);
  const both = combineStats([phone, laptop]);
  assert.deepEqual(both.w, { seen: 2, right: 0, typed: 1, ms: 1500, at: LATER.getTime(), miss: { gave: "new", at: LATER.getTime() }, wrong: LATER.getTime() });
  assert.equal(both.v!.seen, 1);
  assert.deepEqual(combineStats([]), {});
});

test("decoding keeps good entries and drops bad ones", () => {
  const raw = JSON.stringify({
    good: { seen: 3, right: 2, typed: 1, ms: 10, at: 5, miss: { gave: "x", at: 4 } },
    impossible: { seen: 1, right: 2, typed: 0, ms: 0, at: 1 },
    junk: "nope",
    negative: { seen: -1, right: 0, typed: 0, ms: 0, at: 0 },
  });
  assert.deepEqual(decodeStats(raw), { good: { seen: 3, right: 2, typed: 1, ms: 10, at: 5, miss: { gave: "x", at: 4 } } });
  assert.equal(decodeStats("[]"), null);
  assert.equal(decodeStats("{"), null);
});

const WORD = { id: "meaning:Regierig", kind: "meaning", source: { kind: "word", word: "Regierig" } } as unknown as PracticeItem;
const TRANSLATE = { id: "translate:Regierig", kind: "translate", source: { kind: "word", word: "Regierig" } } as unknown as PracticeItem;
const LEDGER = { history: NO_HISTORY, model: EMPTY_MODEL, memory: NO_MEMORY };

test("the recorder writes the stats under the word, for every form it is asked in", () => {
  const a = recordAnswer(LEDGER, { item: WORD, outcome: "wrong", first: true, kind: "taught", how: { given: "Rechnung", ms: 1200 } }, NOW);
  const b = recordAnswer({ ...LEDGER, stats: a.stats }, { item: TRANSLATE, outcome: "right", first: true, kind: "taught" }, LATER);
  assert.deepEqual(b.stats!["word:Regierig"], { seen: 2, right: 1, typed: 1, ms: 1200, at: LATER.getTime(), miss: { gave: "Rechnung", at: NOW.getTime() }, wrong: NOW.getTime() });
});

test("a requeued answer is not counted; a test answer is", () => {
  const again = recordAnswer(LEDGER, { item: WORD, outcome: "right", first: false, kind: "taught" }, NOW);
  assert.equal(again.stats, undefined);
  const measured = recordAnswer(LEDGER, { item: WORD, outcome: "right", first: true, kind: "measured" }, NOW);
  assert.equal(measured.stats!["word:Regierig"]!.seen, 1);
  // …and the test still touches nothing else (rule 4).
  assert.equal(measured.model, undefined);
  assert.equal(measured.memory, undefined);
  assert.equal(measured.history, undefined);
});

test("only translate is typed unless the screen says otherwise", () => {
  assert.equal(modeOf(TRANSLATE), "type");
  assert.equal(modeOf(WORD), "choose");
  const typedHere = recordAnswer(LEDGER, { item: WORD, outcome: "right", first: true, kind: "taught", how: { mode: "type" } }, NOW);
  assert.equal(typedHere.stats!["word:Regierig"]!.typed, 1);
});

test("a wrong answer without text is still dated, and that date survives devices and storage", () => {
  const phone = tally(NO_STATS, "w", { outcome: "wrong", mode: "choose" }, NOW);
  assert.equal(phone.w!.wrong, NOW.getTime());
  assert.equal(phone.w!.miss, undefined);
  const laptop = tally(NO_STATS, "w", { outcome: "wrong", mode: "choose" }, LATER);
  assert.equal(combineStats([phone, laptop]).w!.wrong, LATER.getTime());
  assert.deepEqual(decodeStats(JSON.stringify(phone)), phone);
});
