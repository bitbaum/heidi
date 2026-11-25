import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { CAPTURE_CONSTRAINTS, COUNTDOWN_FROM_MS, MAX_TAKE_MS, countdownSeconds, ignoredConstraints, shouldStop } from "./recording.ts";

describe("what is asked of the browser", () => {
  test("the processing that gates the quiet between words is asked off", () => {
    assert.equal(CAPTURE_CONSTRAINTS.noiseSuppression, false);
    assert.equal(CAPTURE_CONSTRAINTS.echoCancellation, false);
  });

  test("automatic gain stays on until the quiet floor scales with the take", () => {
    // Measured 2026-11-25: with gain off, speech 40 dB down reads -52.8 dBFS
    // against a floor of -45 and the take is refused. See recording.ts.
    assert.equal(CAPTURE_CONSTRAINTS.autoGainControl, true);
  });
});

describe("a take stops by itself", () => {
  test("the limit is two minutes", () => {
    assert.equal(MAX_TAKE_MS, 120_000);
  });

  test("not before the limit, and from it on", () => {
    assert.equal(shouldStop(0), false);
    assert.equal(shouldStop(MAX_TAKE_MS - 1), false);
    assert.equal(shouldStop(MAX_TAKE_MS), true);
    assert.equal(shouldStop(MAX_TAKE_MS + 5_000), true);
    assert.equal(shouldStop(Number.NaN), false);
  });

  test("the countdown is silent until the last stretch, then counts whole seconds to zero", () => {
    assert.equal(countdownSeconds(0), null);
    assert.equal(countdownSeconds(MAX_TAKE_MS - COUNTDOWN_FROM_MS - 1), null);
    assert.equal(countdownSeconds(MAX_TAKE_MS - COUNTDOWN_FROM_MS), 15);
    assert.equal(countdownSeconds(MAX_TAKE_MS - 1_500), 2);
    assert.equal(countdownSeconds(MAX_TAKE_MS - 1), 1);
    assert.equal(countdownSeconds(MAX_TAKE_MS), 0);
    assert.equal(countdownSeconds(MAX_TAKE_MS + 900), 0, "never negative");
    assert.equal(countdownSeconds(Number.NaN), null);
  });
});

describe("a browser that kept its processing on", () => {
  test("is named by the settings it reports", () => {
    assert.deepEqual(ignoredConstraints({ autoGainControl: true, noiseSuppression: true, echoCancellation: false }), ["noiseSuppression"]);
    assert.deepEqual(ignoredConstraints({ noiseSuppression: true, echoCancellation: true }), ["noiseSuppression", "echoCancellation"]);
  });

  test("a browser that did as asked is not", () => {
    assert.deepEqual(ignoredConstraints({ autoGainControl: true, noiseSuppression: false, echoCancellation: false }), []);
  });

  test("a setting the browser does not report is unknown, not ignored", () => {
    assert.deepEqual(ignoredConstraints({}), []);
    assert.deepEqual(ignoredConstraints(null), []);
    assert.deepEqual(ignoredConstraints(undefined), []);
  });

  test("a constraint asked ON is never reported as ignored", () => {
    assert.deepEqual(ignoredConstraints({ autoGainControl: false }), []);
  });
});
