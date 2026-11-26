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
