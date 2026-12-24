import { test } from "node:test";
import assert from "node:assert/strict";
import type { Link } from "@bitbaum/ai-kit";
import { THINKING_ROOM, capFor, learnCap, thinksFirst } from "./link-caps.ts";
import { LINK_MS, THINKING_MS, walkWithBudget } from "./turn-walk.ts";

const link = (id: string, model: string): Link => ({ model, provider: { id, baseUrl: "https://x.test", keyEnv: "X", modelsEnv: "Y", models: [model] } }) as unknown as Link;
const free = link("openrouter", "nvidia/nemotron-3.5-lightning:free");
const groq = link("groq", "openai/gpt-oss-120b");

test("a free model that thinks first gets room to answer after it; one that counts tokens does not", () => {
  assert.equal(capFor(free, 600), THINKING_ROOM);
  assert.equal(capFor(free, 6000), 6000);
  assert.equal(capFor(free, undefined), undefined);
  assert.equal(capFor(groq, 600), 600);
  assert.equal(thinksFirst(link("openrouter", "vendor/paid-model")), false, "a billed model is never asked for more");
});

test("a limit the vendor named holds over the room to think", () => {
  const small = link("openrouter", "vendor/small:free");
  assert.ok(learnCap(small, "output tokens per minute (OTPM): Limit 900, Requested 4000"));
  assert.equal(capFor(small, 600), 900);
});

test("the walk gives a thinking link longer, and never more than what is left", async () => {
  const given: number[] = [];
  const run = (budgetMs: number) =>
    walkWithBudget({
      links: [free, groq, groq],
      budgetMs,
      linkMs: (l) => (thinksFirst(l) ? THINKING_MS : LINK_MS),
      now: () => 0,
      attempt: async (_l, ms) => {
        given.push(ms);
        throw new Error("no");
      },
      fatal: () => false,
    }).catch(() => undefined);
  await run(40_000);
  assert.deepEqual(given.slice(0, 2), [THINKING_MS, LINK_MS]);
  given.length = 0;
  await run(12_000);
  assert.equal(given[0], 12_000);
});
