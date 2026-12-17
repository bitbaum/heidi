import { test, describe } from "node:test";
import assert from "node:assert/strict";
import type { Delivery } from "@bitbaum/speechkit";
import { ADVICE_IDS, nextAction } from "./advice.ts";
import type { LadderView } from "./ladder.ts";

const ok: Delivery = { totalMs: 30_000, speechMs: 24_000, pauseMs: 4_000, pauseCount: 5, longestPauseMs: 1_200, runCount: 6, meanRunMs: 4_000, phonationRatio: 0.85, clippedRatio: 0, problems: [] };
const ladder = (done: number, nextSeconds: number | null): LadderView => ({ done, nextSeconds, complete: nextSeconds === null, pauseTrend: null, rateTrend: null, pauseCounts: [] });
const base = { delivery: ok, notes: [], meaning: null, ladder: null };

describe("one next step", () => {
  test("a recording nothing can be said about comes before everything else", () => {
    const meaning = { verdict: "no" as const, missing: ["x"] };
    assert.deepEqual(nextAction({ ...base, meaning, delivery: { ...ok, problems: ["too-short"] } }), { id: "record-longer" });
    assert.deepEqual(nextAction({ ...base, meaning, delivery: { ...ok, problems: ["too-quiet"] } }), { id: "come-closer" });
    assert.deepEqual(nextAction({ ...base, meaning, delivery: { ...ok, problems: ["clipped"] } }), { id: "move-back" });
  });

  test("nothing to read: type it", () => {
    assert.deepEqual(nextAction({ ...base, meaning: "nothing-typed", ladder: ladder(1, 90) }), { id: "type-what-you-said" });
  });

  test("the meaning did not get across: the FIRST missing point, one, not the list", () => {
    const a = nextAction({ ...base, meaning: { verdict: "partly", missing: ["seit zwei Wochen", "einen Termin"] }, ladder: ladder(1, 90) });
    assert.deepEqual(a, { id: "say-missing", point: "seit zwei Wochen" });
    assert.deepEqual(nextAction({ ...base, meaning: { verdict: "no", missing: [] } }), { id: "say-it-again" });
  });

  test("the meaning got across and the ladder has a step left: again, shorter", () => {
    const long = { ...ok, totalMs: 118_000 };
    assert.deepEqual(nextAction({ ...base, delivery: long, meaning: { verdict: "yes", missing: [] }, ladder: ladder(1, 90) }), { id: "again-shorter", seconds: 90 });
    assert.deepEqual(nextAction({ ...base, delivery: long, meaning: "no-task", ladder: ladder(2, 60) }), { id: "again-shorter", seconds: 60 });
  });

  test("a take already shorter than the next step is never told «again, shorter» with a longer limit", () => {
    // A four-second free take was told «the same again, in 90 seconds» (2026-12-17).
    const short = { ...ok, totalMs: 4_000 };
    assert.deepEqual(nextAction({ ...base, delivery: short, meaning: "no-task", ladder: ladder(1, 90) }), { id: "next-task" });
  });

  test("no ladder step left, but stuck somewhere: the same once more", () => {
    assert.deepEqual(nextAction({ ...base, notes: [{ id: "longest-pause", value: 4 }], ladder: ladder(3, null) }), { id: "same-again" });
    assert.deepEqual(nextAction({ ...base, notes: [{ id: "hunting-for-words" }] }), { id: "same-again" });
  });

  test("otherwise the next task", () => {
    assert.deepEqual(nextAction({ ...base, notes: [{ id: "no-long-pauses" }] }), { id: "next-task" });
    assert.deepEqual(nextAction({ ...base, ladder: ladder(0, 120) }), { id: "next-task" }, "a ladder not yet begun is not a reason to repeat");
  });

  test("it is always exactly one of the known actions", () => {
    const meanings = [null, "no-task", "nothing-typed", { verdict: "yes", missing: [] }, { verdict: "partly", missing: ["a"] }, { verdict: "no", missing: [] }] as const;
    for (const meaning of meanings)
      for (const l of [null, ladder(1, 90), ladder(3, null)])
        for (const problems of [[], ["too-short"], ["too-quiet"]] as Delivery["problems"][]) {
          const a = nextAction({ delivery: { ...ok, problems }, notes: [], meaning: meaning as never, ladder: l });
          assert.ok((ADVICE_IDS as readonly string[]).includes(a.id));
          assert.ok(!Array.isArray(a));
        }
  });
});
