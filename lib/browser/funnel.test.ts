import { test } from "node:test";
import assert from "node:assert/strict";
import { SENT_KEY, sentSteps } from "./funnel.ts";
import { STORAGE_KEY_PATTERN } from "./stores.ts";

test("the tab's list of steps already sent reads anything broken as none", () => {
  assert.deepEqual(sentSteps(null), []);
  assert.deepEqual(sentSteps("not json"), []);
  assert.deepEqual(sentSteps(JSON.stringify({ plans_view: true })), []);
  assert.deepEqual(sentSteps(JSON.stringify(["plans_view", 3, "warmup_start"])), ["plans_view", "warmup_start"]);
  assert.match(SENT_KEY, STORAGE_KEY_PATTERN, "the key is one the privacy page can name");
});
