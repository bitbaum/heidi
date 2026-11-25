import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { nextPauseMs, progress, seekMs, segments } from "./timeline.ts";

const sum = (list: { width: number }[]) => list.reduce((a, s) => a + s.width, 0);

describe("a take as a bar", () => {
  test("speech and pauses alternate and fill the bar exactly", () => {
    const bar = segments(10_000, [{ startMs: 2_000, endMs: 3_000 }, { startMs: 6_000, endMs: 8_500 }]);
    assert.deepEqual(bar.map((s) => s.kind), ["speech", "pause", "speech", "pause", "speech"]);
    assert.ok(Math.abs(sum(bar) - 1) < 1e-9);
    assert.deepEqual(bar[1], { kind: "pause", startMs: 2_000, endMs: 3_000, from: 0.2, width: 0.1 });
    assert.equal(bar[3].from, 0.6);
  });

  test("a take with no pauses is one stretch of speech", () => {
    assert.deepEqual(segments(4_000, []), [{ kind: "speech", startMs: 0, endMs: 4_000, from: 0, width: 1 }]);
    assert.deepEqual(segments(4_000, undefined).length, 1);
  });

  test("a pause at the very start or end leaves no empty speech segment", () => {
    const bar = segments(5_000, [{ startMs: 0, endMs: 1_000 }, { startMs: 4_000, endMs: 5_000 }]);
    assert.deepEqual(bar.map((s) => s.kind), ["pause", "speech", "pause"]);
  });

  test("spans out of order, overlapping or outside the take never make the bar wider than its box", () => {
    const bar = segments(10_000, [
      { startMs: 7_000, endMs: 12_000 },
      { startMs: 1_000, endMs: 3_000 },
      { startMs: 2_000, endMs: 4_000 },
      { startMs: -500, endMs: 200 },
      { startMs: 5_000, endMs: 5_000 },
      { startMs: Number.NaN, endMs: 3 },
    ]);
    assert.ok(Math.abs(sum(bar) - 1) < 1e-9);
    assert.deepEqual(bar.filter((s) => s.kind === "pause").map((s) => [s.startMs, s.endMs]), [[0, 200], [1_000, 4_000], [7_000, 10_000]]);
  });

  test("a take of no length has no bar", () => {
    assert.deepEqual(segments(0, [{ startMs: 0, endMs: 1 }]), []);
    assert.deepEqual(segments(Number.NaN, []), []);
  });
});

describe("a tap on the bar", () => {
  test("is a time in the take, clamped to it", () => {
    assert.equal(seekMs(150, 300, 10_000), 5_000);
    assert.equal(seekMs(-20, 300, 10_000), 0);
    assert.equal(seekMs(900, 300, 10_000), 10_000);
    assert.equal(seekMs(10, 0, 10_000), 0);
  });

  test("the cursor stays inside the bar", () => {
    assert.equal(progress(2_500, 10_000), 0.25);
    assert.equal(progress(12_000, 10_000), 1);
    assert.equal(progress(5, 0), 0);
  });

  test("the next pause is the first one still ahead", () => {
    const pauses = [{ startMs: 2_000, endMs: 3_000 }, { startMs: 6_000, endMs: 8_000 }];
    assert.equal(nextPauseMs(0, pauses, 10_000), 2_000);
    assert.equal(nextPauseMs(2_000, pauses, 10_000), 6_000);
    assert.equal(nextPauseMs(7_000, pauses, 10_000), null);
    assert.equal(nextPauseMs(0, undefined, 10_000), null);
  });
});
