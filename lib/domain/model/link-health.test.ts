import { test, describe, beforeEach } from "node:test";
import assert from "node:assert/strict";
import type { Link } from "@bitbaum/ai-kit";
import { DROPPED_MODELS, plan, recordFailed, recordServed, resetLinkHealth } from "./link-health.ts";

const link = (id: string, model: string) => ({ provider: { id, baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
const groq = link("groq", "openai/gpt-oss-120b");
const groq20 = link("groq", "openai/gpt-oss-20b");
const qwen = link("groq", "qwen/qwen3.8-27b");
const light = link("openrouter", "nvidia/nemotron-3.5-lightning:free");
const gemma = link("openrouter", "google/gemma-4-26b-a4b-it:free");
const router = link("openrouter", "openrouter/free");
const dead = link("openrouter", "nvidia/nemotron-3-super-120b-a12b:free");
const names = (l: Link[]) => l.map((x) => x.model);

describe("which links are asked first", () => {
  beforeEach(() => resetLinkHealth());

  test("a model that answers 404 «unavailable for free» is never asked, whatever the chain says", () => {
    assert.ok(DROPPED_MODELS.includes(dead.model));
    assert.deepEqual(names(plan([dead, groq, light], [])), [groq.model, light.model]);
  });

  test("with no history the chain keeps its own order", () => {
    assert.deepEqual(names(plan([groq, groq20, qwen, light, gemma], [])), names([groq, groq20, qwen, light, gemma]));
  });

  test("the link that serves fastest goes first next turn; a slow one drops behind", () => {
    recordServed(gemma, 1500);
    recordServed(groq, 9000);
    assert.deepEqual(names(plan([groq, light, gemma], [])), [gemma.model, light.model, groq.model]);
  });

  test("a link that answered empty is skipped, not re-asked, for the next turns", () => {
    recordFailed(light, "empty", 1_000);
    assert.deepEqual(names(plan([groq, light, gemma], [], { now: 2_000 })), [groq.model, gemma.model]);
    // …and comes back once its bench is over
    assert.ok(names(plan([groq, light, gemma], [], { now: 1_000 + 11 * 60_000 })).includes(light.model));
  });

  test("a link that served again is forgiven at once", () => {
    recordFailed(light, "timeout", 1_000);
    recordServed(light, 3000);
    assert.ok(names(plan([groq, light], [], { now: 2_000 })).includes(light.model));
  });

  test("strikes in a row bench a link for longer, up to a ceiling", () => {
    const t = 1_000;
    recordFailed(light, "empty", t);
    recordFailed(light, "empty", t);
    recordFailed(light, "empty", t);
    assert.deepEqual(names(plan([groq, light], [], { now: t + 20 * 60_000 })), [groq.model]);
    recordFailed(light, "empty", t);
    recordFailed(light, "empty", t);
    assert.deepEqual(names(plan([groq, light], [], { now: t + 31 * 60_000 })), [groq.model, light.model]);
  });

  test("a link cooling from a rate limit stays out for the window the refusal named, not longer", () => {
    const cooling = [{ link: "groq/openai/gpt-oss-120b", until: 10_000 }];
    assert.deepEqual(names(plan([groq, groq20, light], cooling, { now: 5_000 })), [groq20.model, light.model]);
    assert.deepEqual(names(plan([groq, groq20, light], cooling, { now: 10_001 })), [groq.model, groq20.model, light.model]);
  });

  test("when every link is rate-limited they are all asked again, soonest first (a refusal is fast)", () => {
    const cooling = [
      { link: "groq/openai/gpt-oss-120b", until: 9_000 },
      { link: "groq/openai/gpt-oss-20b", until: 7_000 },
    ];
    assert.deepEqual(names(plan([groq, groq20], cooling, { now: 5_000 })), [groq20.model, groq.model]);
  });

  test("when everything is out and some links are benched for being slow, only rate-limited ones are asked; all benched: all, the first back first", () => {
    recordFailed(light, "empty", 1_000);
    const cooling = [{ link: "groq/openai/gpt-oss-120b", until: 9_000 }];
    assert.deepEqual(names(plan([groq, light], cooling, { now: 5_000 })), [groq.model]);
    recordFailed(gemma, "timeout", 1_000);
    assert.deepEqual(names(plan([light, gemma], [], { now: 5_000 })), [gemma.model, light.model], "the timeout bench ends sooner than the empty one");
  });

  test("a model listed twice is asked once", () => {
    assert.deepEqual(names(plan([groq, groq20, groq], [])), [groq.model, groq20.model]);
  });

  test("the weak router stays behind the real models even when it is quicker", () => {
    recordServed(router, 800);
    recordServed(light, 9000);
    assert.deepEqual(names(plan([light, router], [])), [light.model, router.model]);
  });

  test("the reader's picked model stays first", () => {
    recordServed(groq, 1000);
    assert.equal(plan([gemma, groq, light], [], { pin: gemma.model })[0].model, gemma.model);
  });
});

test("the rating decides before speed: a fast weaker model waits behind a slower better one", () => {
  resetLinkHealth();
  recordServed(groq20, 200);
  recordServed(groq, 2000);
  const standing = (model: string) => (model === "openai/gpt-oss-120b" ? 0 : model === "openai/gpt-oss-20b" ? 2001 : 1000);
  const order = plan([groq20, gemma, groq], [], { standing }).map((l) => l.model);
  assert.deepEqual(order, ["openai/gpt-oss-120b", "google/gemma-4-26b-a4b-it:free", "openai/gpt-oss-20b"]);
  // Without a rating, speed decides as before.
  assert.equal(plan([groq20, groq], [])[0].model, "openai/gpt-oss-20b");
});
