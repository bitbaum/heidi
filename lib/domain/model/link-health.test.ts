import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import type { Link } from "@bitbaum/ai-kit";
import { DROPPED_MODELS, plan, resetLinkHealth } from "./link-health.ts";
import { turnMemory } from "./turn-memory.ts";

// The order itself is tested where it lives (`@bitbaum/ai-kit` test/turn.test.js). Here: what only Heidi knows.
const link = (provider: string, model: string): Link => ({ provider: { id: provider, baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as Link;
const groq = link("groq", "openai/gpt-oss-120b");
const groq20 = link("groq", "openai/gpt-oss-20b");
const light = link("openrouter", "nvidia/nemotron-3.5-lightning:free");
const gemma = link("openrouter", "google/gemma-4-31b-it:free");
const router = link("openrouter", "openrouter/free");
const names = (links: Link[]) => links.map((l) => l.model);

beforeEach(() => resetLinkHealth());

test("a model that answers 404 «unavailable for free» is never asked, whatever the chain says", () => {
  const dead = link("openrouter", DROPPED_MODELS[0]);
  assert.deepEqual(names(plan([dead, groq, light])), [groq.model, light.model]);
});

test("the weak router stays behind the real models even when it is quicker", () => {
  turnMemory.served(router, 800);
  turnMemory.served(light, 9000);
  assert.deepEqual(names(plan([light, router])), [light.model, router.model]);
});

test("the rating decides before speed: a fast weaker model waits behind a slower better one", () => {
  turnMemory.served(groq20, 200);
  turnMemory.served(groq, 2000);
  const standing = (model: string) => (model === groq.model ? 0 : 1);
  assert.deepEqual(names(plan([groq20, gemma, groq], { standing }))[0], groq.model);
  assert.equal(plan([groq20, groq])[0].model, groq20.model);
});

test("a link that answered empty is skipped; the reader's picked model stays first", () => {
  turnMemory.failed(light, new Error("200 with empty content"));
  assert.deepEqual(names(plan([groq, light, gemma])), [groq.model, gemma.model]);
  assert.equal(plan([gemma, groq, light], { pin: gemma.model })[0].model, gemma.model);
});

test("once the day's free requests are spent, no free model there is asked, not even when nothing else is left", () => {
  turnMemory.failed(light, Object.assign(new Error("429 Rate limit exceeded: free-models-per-day"), { status: 429 }));
  assert.deepEqual(names(plan([groq, light, gemma])), [groq.model]);
  assert.deepEqual(names(plan([light, gemma])), []);
});
