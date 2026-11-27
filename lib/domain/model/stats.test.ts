import { test } from "node:test";
import assert from "node:assert/strict";

import { modelStats, recordTurn, resetModelStats } from "./stats.ts";

test("turns are counted per model, with a clean rate and a median time", () => {
  resetModelStats();
  recordTurn({ model: "a", cleanFirstTry: true, retried: false, ms: 1000 });
  recordTurn({ model: "a", cleanFirstTry: false, retried: true, ms: 3000 });
  recordTurn({ model: "a", cleanFirstTry: true, retried: false, ms: 2000 });
  recordTurn({ model: "unknown", cleanFirstTry: true, retried: false, ms: 5 });
  const { models } = modelStats();
  assert.equal(models.length, 1);
  assert.equal(models[0].answers, 3);
  assert.equal(models[0].retried, 1);
  assert.ok(Math.abs(models[0].cleanRate - 2 / 3) < 1e-9);
  assert.equal(models[0].medianMs, 2000);
});

test("a served provider/model id is counted under the model the chain lists", async () => {
  const { modelOf, recordFailure } = await import("./stats.ts");
  assert.equal(modelOf("groq/openai/gpt-oss-120b"), "openai/gpt-oss-120b");
  assert.equal(modelOf("openrouter/openrouter/free"), "openrouter/free");
  assert.equal(modelOf("openai/gpt-oss-120b"), "openai/gpt-oss-120b");
  resetModelStats();
  recordTurn({ model: "groq/openai/gpt-oss-120b", cleanFirstTry: true, retried: false, ms: 10 });
  recordFailure("openai/gpt-oss-120b", "timeout");
  const [row] = modelStats().models;
  assert.equal(row.model, "openai/gpt-oss-120b");
  assert.equal(row.answers, 1);
  assert.equal(row.failures, 1);
  assert.equal(row.reliability, 0.5);
  assert.equal(row.lastFailure, "timeout");
});

test("failure kinds", async () => {
  const { failureKind } = await import("./stats.ts");
  assert.equal(failureKind({ status: 429 }), "busy");
  assert.equal(failureKind({ message: "link timed out after 25000ms" }), "timeout");
  assert.equal(failureKind({ message: "empty completion" }), "empty");
  assert.equal(failureKind({ message: "500 upstream" }), "error");
});

test("the routed free model is the weak fallback; named models are not", async () => {
  const { isWeakFallback } = await import("./stats.ts");
  assert.equal(isWeakFallback("openrouter/openrouter/free"), true);
  assert.equal(isWeakFallback("groq/openai/gpt-oss-120b"), false);
});

test("whole turns are counted as answered or failed", async () => {
  const { recordOutcome, turnOutcomes } = await import("./stats.ts");
  resetModelStats();
  recordOutcome(true);
  recordOutcome(true);
  recordOutcome(false);
  const t = turnOutcomes();
  assert.deepEqual([t.answered, t.failed], [2, 1]);
});
