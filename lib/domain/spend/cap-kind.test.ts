import { test } from "node:test";
import assert from "node:assert/strict";
import { capKindOf } from "./cap-kind.ts";
import { askOutcome } from "../speaking/opinion.ts";

test("a 429 names its cap by its header; a burst limit and any other status are no cap", () => {
  assert.equal(capKindOf(429, "guest"), "guest");
  assert.equal(capKindOf(429, "daily"), "daily");
  assert.equal(capKindOf(429, "paused"), "paused");
  assert.equal(capKindOf(429, "daily-plan"), "plan");
  assert.equal(capKindOf(429, null), null);
  assert.equal(capKindOf(429, "dictation"), null);
  assert.equal(capKindOf(200, "guest"), null);
});

test("the speaking check tells a used-up share from a burst limit, so nobody is told to wait a few minutes for tomorrow", () => {
  assert.equal(askOutcome(429, null, "daily"), "daily");
  assert.equal(askOutcome(429, null, "guest"), "guest");
  assert.equal(askOutcome(429, null, null), "limit");
});
