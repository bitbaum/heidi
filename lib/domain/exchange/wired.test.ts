import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NEVER_MODEL, allowedLink, assistDeps, groqLink, groqOnlyChain, safeFreeChain } from "./wired.ts";

/**
 * NO GROK, EVER, on either model path of the exchange (the writing buttons
 * and the send-time tone rewrite share one chain, `safeFreeChain`): not by
 * default, not through an auto-router, and not when the environment names one.
 */
describe("the exchange's model chain: free, and never Grok", () => {
  const KEYS = { GROQ_API_KEY: "test-not-a-key", OPENROUTER_API_KEY: "test-not-a-key" };
  const ids = (env: Record<string, string>) => safeFreeChain(env).chain.map((link) => `${link.provider.id}:${link.model}`);
  const clean = (env: Record<string, string>) => {
    const chain = safeFreeChain(env).chain;
    for (const link of chain) {
      assert.doesNotMatch(link.model, /grok|x-?ai/i, link.model);
      assert.doesNotMatch(String(link.provider.id), /grok|x-?ai/i, String(link.provider.id));
      assert.doesNotMatch(link.model, /^openrouter\/(free|auto)$/i, "no auto-router: it may pick anything");
      assert.ok(!link.provider.paid, "no paid link");
    }
    return chain;
  };

  test("by default: the chain is there, with no Grok, no xAI and no auto-router in it", () => {
    const chain = clean(KEYS);
    assert.ok(chain.length > 0);
    assert.equal(ids(KEYS).includes("openrouter:openrouter/free"), false);
    // The kit's own free chain does end in the auto-router: it is this filter that removes it.
    assert.match(readFileSync(new URL("../../../node_modules/@bitbaum/ai-kit/dist/chain.js", import.meta.url), "utf8"), /"openrouter\/free"/);
  });

  test("an environment that names Grok does not bring it in", () => {
    for (const env of [
      { ...KEYS, HEIDI_OPENROUTER_MODELS: "x-ai/grok-4.7:free,xai/grok-4.3:free,openrouter/free,openrouter/auto,google/gemma-4-26b-a4b-it:free" },
      { ...KEYS, HEIDI_GROQ_MODELS: "grok-4.7,openai/gpt-oss-120b" },
      { ...KEYS, OPENROUTER_MODELS: "x-ai/grok-4.7:free", GROQ_MODELS: "grok-4.7" },
      { ...KEYS, HEIDI_GROQ_MODELS: "grok-4.7", HEIDI_OPENROUTER_MODELS: "x-ai/grok-4.7:free" },
    ]) {
      clean(env);
    }
    // What else the environment named is still used: the filter removes Grok, not the override.
    const kept = ids({ ...KEYS, HEIDI_OPENROUTER_MODELS: "x-ai/grok-4.7:free,google/gemma-4-26b-a4b-it:free" });
    assert.ok(kept.includes("openrouter:google/gemma-4-26b-a4b-it:free"));
    // Only Grok named: that provider gives no link at all, rather than one of them.
    assert.equal(ids({ OPENROUTER_API_KEY: "test-not-a-key", HEIDI_OPENROUTER_MODELS: "x-ai/grok-4.7:free,openrouter/free" }).length, 0);
  });

  test("a paid fallback and a pass model stay out, with or without Grok in their names", () => {
    clean({ ...KEYS, HEIDI_FALLBACK_MODELS: "x-ai/grok-4.7", HEIDI_PASS_MODELS: "x-ai/grok-4.7", HEIDI_MAX_MODELS: "x-ai/grok-4.7", AI_PAID_DISABLED: "0", HEIDI_AI_PAID_OK: "1" });
  });

  test("the rule itself: by model, by provider id, by provider address", () => {
    const link = (model: string, id = "openrouter", baseUrl = "https://openrouter.ai/api/v1", paid = false) => ({ model, provider: { id, baseUrl, paid } }) as never;
    for (const model of ["x-ai/grok-4.7:free", "xai/grok-4", "grok-4.7", "GROK-beta", "X-AI/anything:free", "vendor/x.ai-model:free", "openrouter/free", "openrouter/auto", " openrouter/free "]) {
      assert.equal(allowedLink(link(model)), false, model);
    }
    assert.equal(allowedLink(link("some-model", "xai")), false);
    assert.equal(allowedLink(link("some-model", "x-ai")), false);
    assert.equal(allowedLink(link("some-model", "direct", "https://api.x.ai/v1")), false);
    assert.equal(allowedLink(link("google/gemma-4-26b-a4b-it:free", "openrouter", "https://openrouter.ai/api/v1", true)), false, "paid");
    for (const model of ["openai/gpt-oss-120b", "qwen/qwen3.8-27b", "google/gemma-4-26b-a4b-it:free", "nvidia/nemotron-3-super-120b-a12b:free", "cohere/north-mini-code:free"]) {
      assert.equal(allowedLink(link(model, "groq", "https://api.groq.com/openai/v1")), true, model);
    }
    assert.match("x-ai", NEVER_MODEL);
  });

  test("both features take that chain, and no other", () => {
    const source = readFileSync(new URL("./wired.ts", import.meta.url), "utf8");
    assert.equal(source.match(/chain: groqOnlyChain\(env\)/g)?.length, 1, "assistDeps");
    assert.equal(source.match(/chain: smallestFirst\(groqOnlyChain\(env\)\)/g)?.length, 1, "the tone gate: the same chain, smallest model first");
    assert.equal(source.match(/chain: safeFreeChain\(env\)/g), null, "and neither is handed the wider one");
    assert.equal(source.match(/tableChain\(/g)?.length, 1, "the only place the unfiltered chain is read is inside safeFreeChain");
  });
});

/**
 * GROQ ONLY, for every model call the exchange makes: the send-time tone
 * rewrite and both writing buttons. `safeFreeChain` above is what the chain
 * is cut from; this is what the three are handed.
 */
describe("the exchange's three model calls ask Groq and nobody else", () => {
  const KEYS = { GROQ_API_KEY: "test-not-a-key", OPENROUTER_API_KEY: "test-not-a-key" };
  const ENVS: Record<string, string>[] = [
    KEYS,
    { ...KEYS, HEIDI_OPENROUTER_MODELS: "x-ai/grok-4.7:free,openrouter/free,openrouter/auto,google/gemma-4-26b-a4b-it:free" },
    { ...KEYS, HEIDI_GROQ_MODELS: "grok-4.7,openai/gpt-oss-120b" },
    { ...KEYS, OPENROUTER_MODELS: "google/gemma-4-26b-a4b-it:free", GROQ_MODELS: "openai/gpt-oss-20b" },
    { ...KEYS, HEIDI_FALLBACK_MODELS: "google/gemma-4-26b-a4b-it", HEIDI_PASS_MODELS: "openrouter/auto", HEIDI_MAX_MODELS: "x-ai/grok-4.7", AI_PAID_DISABLED: "0", HEIDI_AI_PAID_OK: "1" },
    { ...KEYS, HEIDI_TONE_REWRITE_ENABLED: "1" },
  ];
  const groqOnly = (chain: readonly { model: string; provider: { id?: unknown; baseUrl?: unknown; paid?: unknown } }[], what: string) => {
    for (const link of chain) {
      const at = `${what}: ${String(link.provider.id)}:${link.model}`;
      assert.equal(link.provider.id, "groq", at);
      assert.match(String(link.provider.baseUrl), /^https:\/\/api\.groq\.com\//, at);
      assert.doesNotMatch(`${String(link.provider.id)} ${String(link.provider.baseUrl)} ${link.model}`, /openrouter/i, at);
      assert.doesNotMatch(link.model, /grok|x[-.]?ai/i, at);
      assert.ok(!link.provider.paid, at);
    }
  };

  test("the chain: every link is Groq's own API, whatever the environment names; no OpenRouter, no Grok, no paid link", () => {
    for (const env of ENVS) {
      const chain = groqOnlyChain(env).chain;
      assert.ok(chain.length > 0, JSON.stringify(env));
      groqOnly(chain, "groqOnlyChain");
    }
    // The chain it is cut from does hold OpenRouter links: it is this cut that removes them.
    assert.ok(safeFreeChain(KEYS).chain.some((link) => link.provider.id === "openrouter"));
  });

  test("fix and suggest (`assistDeps`, one chain for both modes) and the tone rewrite (`toneRewriter`) are handed that chain", () => {
    for (const env of ENVS) {
      const handed = assistDeps(undefined, env).chain.chain;
      assert.ok(handed.length > 0);
      groqOnly(handed, "assistDeps");
      assert.deepEqual(handed.map((l) => l.model), groqOnlyChain(env).chain.map((l) => l.model));
    }
    // One `assist` for both buttons, with one chain: the mode chooses the prompt, never the chain.
    const assist = readFileSync(new URL("./assist.ts", import.meta.url), "utf8");
    assert.equal(assist.match(/chain: deps\.chain\.chain/g)?.length, 1);
    const tone = readFileSync(new URL("./tone.ts", import.meta.url), "utf8");
    // The gate's three questions (classify, forced rewrite, second pass) go through one call, with that chain.
    assert.equal(tone.match(/chain: deps\.chain\.chain/g)?.length, 1);
    assert.equal(tone.match(/deps\.complete\(/g)?.length, 1);
  });

  test("no Groq key: an empty chain for all three, never somebody else's", () => {
    const env = { OPENROUTER_API_KEY: "test-not-a-key", HEIDI_TONE_REWRITE_ENABLED: "1" };
    assert.deepEqual(groqOnlyChain(env).chain, []);
    assert.deepEqual(assistDeps(undefined, env).chain.chain, []);
  });

  test("what counts as Groq: the provider AND the address, so a renamed provider or a redirected address is out", () => {
    const link = (id: string, baseUrl: string) => ({ model: "openai/gpt-oss-120b", provider: { id, baseUrl } }) as never;
    assert.equal(groqLink(link("groq", "https://api.groq.com/openai/v1")), true);
    assert.equal(groqLink(link("openrouter", "https://openrouter.ai/api/v1")), false);
    assert.equal(groqLink(link("groq", "https://openrouter.ai/api/v1")), false);
    assert.equal(groqLink(link("openrouter", "https://api.groq.com/openai/v1")), false);
    assert.equal(groqLink(link("groq", "https://api.groq.com.example.org/v1")), false);
    assert.equal(groqLink(link("groq-pass", "https://api.groq.com/openai/v1")), false);
    assert.equal(groqLink(link("groq", "http://api.groq.com/openai/v1")), false);
  });
});
