import { test } from "node:test";
import assert from "node:assert/strict";
import { CORE_POINT_CHARS, CORE_POINT_START, canSubmit, corePoint, said, wantsCorePoint, type CorePoint, type CorePointEvent } from "./core-point.ts";

const run = (...events: CorePointEvent[]): CorePoint => events.reduce(corePoint, CORE_POINT_START);
const ORIGINAL = { headline: "Hund im Tram", href: "https://www.watson.ch/x/hund", source: "watson" };

test("only a text with an original to compare with gets the step", () => {
  assert.equal(wantsCorePoint(ORIGINAL), true);
  assert.equal(wantsCorePoint(undefined), false, "a shelf text or a situation has no original");
  assert.equal(wantsCorePoint({ ...ORIGINAL, headline: "  " }), false);
  assert.equal(wantsCorePoint({ ...ORIGINAL, href: "javascript:alert(1)" }), false, "only a real link is offered");
});

test("written, then shown side by side, then done: what was said is kept for the comparison only", () => {
  const compare = run({ kind: "type", text: "  En Hund   fahrt elei Tram. " }, { kind: "submit" });
  assert.deepEqual(compare, { step: "compare", said: "En Hund fahrt elei Tram." });
  assert.deepEqual(corePoint(compare, { kind: "continue" }), { step: "done", said: "En Hund fahrt elei Tram." });
});

test("skippable at once, and skipping says nothing was written", () => {
  assert.deepEqual(run({ kind: "skip" }), { step: "done", said: null });
  assert.deepEqual(run({ kind: "type", text: "halb" }, { kind: "skip" }), { step: "done", said: null });
});

test("an empty or letterless sentence cannot be compared", () => {
  for (const text of ["", "   ", "...", "42"]) {
    assert.equal(canSubmit(text), false, JSON.stringify(text));
    assert.deepEqual(run({ kind: "type", text }, { kind: "submit" }), { step: "write", draft: text });
  }
  assert.equal(canSubmit("Hund"), true);
});

test("a long answer is cut to one sentence's room", () => {
  assert.equal(said("x".repeat(CORE_POINT_CHARS * 3)).length, CORE_POINT_CHARS);
});

test("done is final: nothing moves it back", () => {
  const done = run({ kind: "skip" });
  for (const event of [{ kind: "type", text: "x" }, { kind: "submit" }, { kind: "continue" }] as const) assert.deepEqual(corePoint(done, event), done);
});
