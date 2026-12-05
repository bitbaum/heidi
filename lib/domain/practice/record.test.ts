import { test } from "node:test";
import assert from "node:assert/strict";
import { NO_HISTORY } from "./history.ts";
import { NO_MEMORY } from "./memory.ts";
import { EMPTY_MODEL } from "./model.ts";
import { PACK_ITEMS } from "./published.ts";
import { recordAnswer, type Ledger } from "./record.ts";

const EMPTY: Ledger = { history: NO_HISTORY, model: EMPTY_MODEL, memory: NO_MEMORY };
const NOW = new Date("2026-11-25T08:00:00Z");
const item = PACK_ITEMS[0];

test("a first answer in a sitting is written everywhere and counts for the day", () => {
  const r = recordAnswer(EMPTY, { item, outcome: "wrong", first: true, kind: "taught" }, NOW);
  assert.deepEqual(r.history, [item.id]);
  assert.notDeepEqual(r.model, EMPTY_MODEL);
  assert.ok(r.memory && item.id in r.memory);
  assert.equal(r.practised, true);
});

test("a second attempt is remembered as asked and changes neither the model nor the schedule", () => {
  const first = recordAnswer(EMPTY, { item, outcome: "wrong", first: true, kind: "taught" }, NOW);
  const ledger: Ledger = { history: first.history!, model: first.model!, memory: first.memory! };
  const again = recordAnswer(ledger, { item, outcome: "right", first: false, kind: "taught" }, NOW);
  assert.deepEqual(again.history, [item.id]);
  assert.equal(again.model, undefined);
  assert.equal(again.memory, undefined);
  assert.equal(again.practised, false);
});

test("a skip is remembered as asked; the model learns nothing from it", () => {
  const r = recordAnswer(EMPTY, { item, outcome: "skipped", first: true, kind: "taught" }, NOW);
  assert.deepEqual(r.history, [item.id]);
  assert.deepEqual(r.model, EMPTY_MODEL);
  assert.equal(r.practised, true);
});

test("a test answer counts for the day, the answer's record and the mastery evidence, and touches nothing else", () => {
  for (const outcome of ["right", "wrong", "skipped"] as const) {
    const recorded = recordAnswer(EMPTY, { item, outcome, first: true, kind: "measured" }, NOW);
    assert.deepEqual(Object.keys(recorded).sort(), ["evidence", "practised", "stats"]);
    assert.equal(recorded.practised, true);
  }
});

test("the ledger passed in is not changed", () => {
  const before = JSON.stringify(EMPTY);
  recordAnswer(EMPTY, { item, outcome: "right", first: true, kind: "taught" }, NOW);
  assert.equal(JSON.stringify(EMPTY), before);
});

test("a right answer typed comes back later than the same answer chosen", () => {
  const word = PACK_ITEMS.find((i) => i.kind === "translate")!;
  const chosen = recordAnswer(EMPTY, { item: word, outcome: "right", first: true, kind: "taught", how: { mode: "choose" } }, NOW);
  const typed = recordAnswer(EMPTY, { item: word, outcome: "right", first: true, kind: "taught", how: { mode: "type" } }, NOW);
  assert.ok(typed.memory![word.id]!.due > chosen.memory![word.id]!.due);
});

test("a translate question answered with tiles is tapped: not typed, and not scheduled as recalled", () => {
  const word = PACK_ITEMS.find((i) => i.kind === "translate")!;
  const chosen = recordAnswer(EMPTY, { item: word, outcome: "right", first: true, kind: "taught", how: { mode: "choose" } }, NOW);
  const tapped = recordAnswer(EMPTY, { item: word, outcome: "right", first: true, kind: "taught", how: { mode: "tap" } }, NOW);
  assert.equal(tapped.memory![word.id]!.due, chosen.memory![word.id]!.due);
  assert.equal(Object.values(tapped.stats!)[0]!.typed, 0);
});
