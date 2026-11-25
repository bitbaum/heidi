import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { POCKET_LADDER, type Delivery, type Spoken } from "@bitbaum/speechkit";
import { LADDER, attemptFrom, decodeLadderTag, ladderView, nextStep, startLadder } from "./ladder.ts";

const delivery = (pauseCount: number, speechMs = 40_000): Delivery => ({
  totalMs: speechMs + pauseCount * 800 + 1_000, speechMs, pauseMs: pauseCount * 800, pauseCount, longestPauseMs: 1_200,
  runCount: pauseCount + 1, meanRunMs: speechMs / (pauseCount + 1), phonationRatio: 0.9, clippedRatio: 0, problems: [],
});
const spoken = (speechRate: number): Spoken => ({ wordCount: 80, syllableCount: 130, filledPauseCount: 1, speechRate, articulationRate: speechRate + 0.5, wordsPerRun: 6 });
const tag = (index: number) => ({ runId: "r1", index, limitSeconds: LADDER[index] });

describe("the ladder", () => {
  test("is speechkit's pocket ladder: two minutes, ninety seconds, one", () => {
    assert.equal(LADDER, POCKET_LADDER);
    assert.deepEqual([...LADDER], [120, 90, 60]);
  });

  test("starts at the top limit and steps down to nothing", () => {
    const first = startLadder("r1");
    assert.deepEqual(first, { runId: "r1", index: 0, limitSeconds: 120 });
    const second = nextStep(first)!;
    const third = nextStep(second)!;
    assert.deepEqual([second.limitSeconds, third.limitSeconds], [90, 60]);
    assert.equal(nextStep(third), null);
  });

  test("a stored tag that is not a step of this ladder is no tag", () => {
    assert.deepEqual(decodeLadderTag(tag(1)), tag(1));
    assert.equal(decodeLadderTag({ runId: "r1", index: 1, limitSeconds: 45 }), null);
    assert.equal(decodeLadderTag({ runId: "r1", index: 3, limitSeconds: 30 }), null);
    assert.equal(decodeLadderTag({ runId: "", index: 0, limitSeconds: 120 }), null);
    assert.equal(decodeLadderTag(null), null);
  });
});

describe("an attempt built from the signal", () => {
  test("takes pauses and runs from the delivery, with or without words", () => {
    const a = attemptFrom({ delivery: delivery(5), ladder: tag(0) });
    assert.equal(a.fluency.pauseCount, 5);
    assert.equal(a.fluency.runCount, 6);
    assert.equal(a.fluency.phonationMs, 40_000);
    assert.equal(a.fluency.speechRate, 0, "no words, no rate");
    assert.equal(a.limitSeconds, 120);
  });

  test("takes rates from the words when there are words", () => {
    const a = attemptFrom({ delivery: delivery(5), spoken: spoken(3.2), ladder: tag(1) });
    assert.equal(a.fluency.speechRate, 3.2);
    assert.equal(a.fluency.wordCount, 80);
  });
});

describe("where a run stands", () => {
  test("before the second delivery there is no trend, only what comes next", () => {
    const v = ladderView([{ delivery: delivery(8), ladder: tag(0) }], "r1");
    assert.equal(v.done, 1);
    assert.equal(v.nextSeconds, 90);
    assert.equal(v.pauseTrend, null);
    assert.equal(v.rateTrend, null);
  });

  test("the pause trend is always reported from the second delivery on", () => {
    const v = ladderView([{ delivery: delivery(4), ladder: tag(1) }, { delivery: delivery(9), ladder: tag(0) }], "r1");
    assert.equal(v.pauseTrend, "fell");
    assert.deepEqual(v.pauseCounts, [9, 4]);
    assert.equal(v.nextSeconds, 60);
  });

  test("the rate trend is reported only when every delivery had words", () => {
    const worded = ladderView([{ delivery: delivery(9), spoken: spoken(2.5), ladder: tag(0) }, { delivery: delivery(4), spoken: spoken(3.1), ladder: tag(1) }], "r1");
    assert.equal(worded.rateTrend, "rose");
    const half = ladderView([{ delivery: delivery(9), spoken: spoken(2.5), ladder: tag(0) }, { delivery: delivery(4), ladder: tag(1) }], "r1");
    assert.equal(half.rateTrend, null, "one delivery without words: no rate trend, not a flat one");
    assert.equal(half.pauseTrend, "fell");
  });

  test("a climbed ladder has no next limit", () => {
    const v = ladderView([0, 1, 2].map((i) => ({ delivery: delivery(9 - 3 * i), ladder: tag(i) })), "r1");
    assert.equal(v.complete, true);
    assert.equal(v.nextSeconds, null);
  });

  test("takes of another run are not counted, and a step taken twice counts once (the latest first)", () => {
    const v = ladderView(
      [{ delivery: delivery(2), ladder: tag(0) }, { delivery: delivery(9), ladder: tag(0) }, { delivery: delivery(1), ladder: { ...tag(1), runId: "other" } }],
      "r1",
    );
    assert.equal(v.done, 1);
    assert.deepEqual(v.pauseCounts, [2]);
  });
});
