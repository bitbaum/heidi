import { test } from "node:test";
import assert from "node:assert/strict";
import type { Link } from "@bitbaum/ai-kit";
import { mayCorrect, quickFirst, writingChain } from "./chain.ts";
import { VARIETY } from "../../variety/active.ts";

const link = (id: string, model: string, paid = false) => ({ provider: { id, baseUrl: "https://x.invalid", keyEnv: "K", models: [model], ...(paid ? { paid } : {}) }, model }) as unknown as Link;
const strong = link("groq", "openai/gpt-oss-120b");
const small = link("groq", "openai/gpt-oss-20b");
const slow = link("openrouter", "vendor/thinker:free");

test("where a course measured its models, only one that cleared the floor corrects a learner", () => {
  assert.equal(mayCorrect(strong, VARIETY), true);
  assert.equal(mayCorrect(small, VARIETY), false, "below the floor");
  assert.equal(mayCorrect(slow, VARIETY), false, "never measured");
  assert.equal(mayCorrect(link("vendor", "bought", true), VARIETY), true);
  assert.equal(mayCorrect(small, {}), true, "a course with no measurements is as before");
});

test("a short answer asks the slow thinkers last and keeps the order otherwise", () => {
  assert.deepEqual(quickFirst([strong, slow, small]), [strong, small, slow]);
  const paid = link("vendor", "bought", true);
  assert.deepEqual(quickFirst([strong, slow, paid]), [strong, slow, paid], "a free model never moves behind one that bills");
});

test("a conversation is written by the quick models first, except where the course rated its writers", () => {
  assert.deepEqual(writingChain([slow, strong], {}), [strong, slow]);
  assert.deepEqual(writingChain([slow, strong], VARIETY), [slow, strong]);
});
