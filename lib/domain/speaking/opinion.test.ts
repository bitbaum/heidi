import { test } from "node:test";
import assert from "node:assert/strict";
import { askOutcome } from "./opinion.ts";

test("the limit, a refusal and a dead connection are not 'nothing to add'", () => {
  assert.equal(askOutcome(429, { error: "Too many requests" }), "limit");
  assert.equal(askOutcome(500, null), "failed");
  assert.equal(askOutcome(null, undefined), "failed");
});

test("a 200 says which kind of nothing it carries", () => {
  assert.equal(askOutcome(200, { opinion: "failed", suggestion: null }), "failed");
  assert.equal(askOutcome(200, { opinion: "unavailable", suggestion: null }), "failed");
  assert.equal(askOutcome(200, { opinion: "nothing", suggestion: null }), "nothing");
  assert.equal(askOutcome(200, { opinion: "not-asked", suggestion: null }), "nothing");
  assert.equal(askOutcome(200, { opinion: "given", suggestion: { better: "x" } }), "given");
  assert.equal(askOutcome(200, { opinion: "given", suggestion: null, meaning: { verdict: "yes" } }), "given");
});

test("an answer from before the field existed is read from what it carried", () => {
  assert.equal(askOutcome(200, { suggestion: { better: "x" } }), "given");
  assert.equal(askOutcome(200, { suggestion: null }), "nothing");
  assert.equal(askOutcome(200, "not json"), "nothing");
});
