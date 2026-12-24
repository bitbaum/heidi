import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import type { Link } from "@bitbaum/ai-kit";
import { countsRequests, learnPool, poolSpent, resetPool, withoutSpentPool } from "./free-pool.ts";
import { plan, resetLinkHealth } from "./link-health.ts";

const link = (id: string, model: string) => ({ provider: { id, baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
const groq = link("groq", "openai/gpt-oss-120b");
const light = link("openrouter", "nvidia/nemotron-3.5-lightning:free");
const gemma = link("openrouter", "google/gemma-4-26b-a4b-it:free");
const billed = link("openrouter", "vendor/model");
const names = (l: Link[]) => l.map((x) => x.model);
const NOON = Date.UTC(2026, 11, 24, 12);
const DAY = 86_400_000;
const SPENT = "429 daily — Rate limit exceeded: free-models-per-day. Add 10 credits to unlock 1000 free model requests per day";

beforeEach(() => {
  resetPool();
  resetLinkHealth();
});

test("one refusal for the day takes every free model there out, until the day turns", () => {
  assert.ok(learnPool(light, SPENT, NOON));
  assert.deepEqual(names(withoutSpentPool([groq, light, gemma, billed], NOON + 1)), [groq.model, billed.model]);
  assert.deepEqual(names(plan([light, gemma], [], { now: NOON + 1 })), [], "not even when nothing else is left");
  assert.equal(poolSpent(NOON + DAY / 2), false, "new at UTC midnight");
  assert.equal(withoutSpentPool([light], NOON + DAY / 2).length, 1);
});

test("one busy model, a busy minute or another vendor's day do not close the pool", () => {
  assert.equal(learnPool(light, "429 capacity — nvidia/nemotron is temporarily rate-limited upstream", NOON), false);
  assert.equal(learnPool(light, "429 capacity — Rate limit exceeded: free-models-per-min.", NOON), false);
  assert.equal(learnPool(groq, "429 daily — tokens per day (TPD): Limit 200000", NOON), false);
  assert.equal(poolSpent(NOON), false);
  assert.equal(countsRequests(billed), false);
});

test("while everything is busy, only links whose refusal is free are asked again", () => {
  const cooling = [groq, light, gemma].map((l) => ({ link: `${l.provider.id}/${l.model}`, until: NOON + 60_000 }));
  assert.deepEqual(names(plan([groq, light, gemma], cooling, { now: NOON })), [groq.model]);
  assert.deepEqual(names(plan([light, gemma], cooling, { now: NOON })), []);
  assert.deepEqual(names(plan([light], cooling, { now: NOON + 61_000 })), [light.model], "back when its wait is over");
});
