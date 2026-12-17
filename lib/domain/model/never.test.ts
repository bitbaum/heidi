import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { assistDeps, groqOnlyChain, safeFreeChain } from "../exchange/wired.ts";
import { tableChain } from "../stammtisch/wired.ts";
import { VARIETY } from "../../variety/active.ts";
import { bannedLink, chainFor, modelChain, pickable, withoutBanned } from "./chain.ts";

/**
 * WHAT A CHAIN MAY HOLD (`chain.ts`, owner's rule 2026-12-14): no
 * auto-router anywhere (it picks a model per call, so nobody can rate what
 * answered), and no PAID link where nobody pays: the free tier, the
 * Stammtisch's filter and the exchange run on free links only, whatever the
 * environment names. No vendor is banned: a model is in or out by what it
 * costs and how it rates, not by who made it.
 */
describe("no chain reaches an auto-router, and no free chain a paid link", () => {
  const KEYS = { GROQ_API_KEY: "test-not-a-key", OPENROUTER_API_KEY: "test-not-a-key" };
  const PAID_ON = { AI_PAID_DISABLED: "0", HEIDI_AI_PAID_OK: "1" };
  const GROK = "x-ai/grok-4.7:free,xai/grok-4.3,grok-4.7,openrouter/free,openrouter/auto";
  /** Every way the environment can name a model, each naming the auto-routers (and Grok, to show no vendor is special), alone and all at once. */
  const OVERRIDES: Record<string, string>[] = [
    {},
    { HEIDI_OPENROUTER_MODELS: `${GROK},google/gemma-4-26b-a4b-it:free` },
    { HEIDI_GROQ_MODELS: "grok-4.7,openai/gpt-oss-120b" },
    { OPENROUTER_MODELS: GROK, GROQ_MODELS: "grok-4.7" },
    { HEIDI_FALLBACK_MODELS: "x-ai/grok-4.7,openrouter/auto" },
    { HEIDI_PASS_MODELS: "x-ai/grok-4.7,openrouter/auto" },
    { HEIDI_MAX_MODELS: "x-ai/grok-4.7,openrouter/free" },
    { HEIDI_PASS_OPENROUTER_MODELS: GROK, HEIDI_PASS_GROQ_MODELS: "grok-4.7" },
    { HEIDI_PASS_GROQ_API_KEY: "test-not-a-key", HEIDI_PASS_GROQ_MODELS: "grok-4.7" },
    {
      HEIDI_OPENROUTER_MODELS: GROK,
      HEIDI_GROQ_MODELS: "grok-4.7",
      OPENROUTER_MODELS: GROK,
      GROQ_MODELS: "grok-4.7",
      HEIDI_FALLBACK_MODELS: "x-ai/grok-4.7",
      HEIDI_PASS_MODELS: "x-ai/grok-4.7",
      HEIDI_MAX_MODELS: "x-ai/grok-4.7",
      HEIDI_PASS_OPENROUTER_MODELS: GROK,
      HEIDI_PASS_GROQ_MODELS: "grok-4.7",
    },
  ];
  const ENVS = OVERRIDES.flatMap((over) => [{ ...KEYS, ...over }, { ...KEYS, ...PAID_ON, ...over }]);
  const TIERS = ["free", "plus", "max"] as const;

  type AnyLink = { model: string; provider: { id?: unknown; baseUrl?: unknown; paid?: unknown } };
  const clean = (chain: readonly AnyLink[], what: string) => {
    for (const link of chain) assert.doesNotMatch(link.model.trim(), /^openrouter\/(free|auto)$/i, `${what}: ${String(link.provider.id)}:${link.model}`);
  };
  /** Clean, and not one paid link: nobody pays for these turns. */
  const free = (chain: readonly AnyLink[], what: string) => {
    clean(chain, what);
    for (const link of chain) assert.notEqual(link.provider.paid, true, `${what}: paid link ${link.model}`);
  };

  test("the premise: without the rule, these chains would hold them", async () => {
    // The kit's own free chain ends in the auto-router, and an override is read as written.
    assert.match(readFileSync(new URL("../../../node_modules/@bitbaum/ai-kit/dist/chain.js", import.meta.url), "utf8"), /"openrouter\/free"/);
    const { usableChain, freeChain } = await import("@bitbaum/ai-kit");
    const raw = usableChain(freeChain("HEIDI"), { ...KEYS, HEIDI_OPENROUTER_MODELS: GROK });
    assert.ok(raw.some((link) => link.model === "openrouter/free"));
    const kept = withoutBanned(raw);
    assert.equal(kept.some((link) => /^openrouter\/(free|auto)$/i.test(link.model)), false, "and the rule removes every auto-router");
    assert.ok(kept.some((link) => /grok/i.test(link.model)), "and no vendor: a named Grok model stays");
    assert.ok(kept.length > 0 && kept.length < raw.length, "the other links stay");
  });

  test("chat and Talk (`modelChain`, `chainFor`, the model picker): every tier, every override", () => {
    for (const env of ENVS) {
      for (const tier of TIERS) {
        const check = tier === "free" ? free : clean;
        check(chainFor(tier, env), `chainFor ${tier}`);
        check(modelChain(null, env, tier).chain, `modelChain ${tier}`);
        // A reader who names an auto-router as their pick does not bring it in.
        for (const prefer of ["openrouter/free", "openrouter/auto"]) check(modelChain(undefined, env, tier, prefer).chain, `modelChain ${tier} prefer ${prefer}`);
      }
      clean(chainFor(true, env), "chainFor pass");
      free(chainFor(false, env), "chainFor no pass");
      assert.equal(pickable(env).some((model) => /^openrouter\/(free|auto)$/i.test(model)), false, "the picker");
    }
  });

  test("no vendor is banned: a paying tier may run a paid Grok or Claude model; the free tier runs on free links only", () => {
    const env = { ...KEYS, ...PAID_ON, HEIDI_PASS_MODELS: "x-ai/grok-4.7,anthropic/claude-sonnet", HEIDI_MAX_MODELS: "x-ai/grok-4.7", HEIDI_FALLBACK_MODELS: "vendor/paid-model" };
    for (const tier of ["plus", "max"] as const) {
      const models = chainFor(tier, env).map((l) => l.model);
      assert.ok(models.includes("x-ai/grok-4.7") && models.includes("anthropic/claude-sonnet"), `${tier}: ${models.join(", ")}`);
      assert.ok(models.includes("vendor/paid-model"), `${tier} keeps the paid fallback`);
    }
    free(chainFor("free", env), "free tier");
    assert.equal(chainFor("free", env).some((l) => l.model === "vendor/paid-model"), false, "the free tier has no paid fallback");
    assert.equal(pickable(env).some((model) => model === "x-ai/grok-4.7"), false, "a paid model is never in the free picker");
  });

  test("the Stammtisch's filter and Heidi's line (`tableChain`): every tier, every override", () => {
    for (const env of ENVS) for (const tier of TIERS) clean(tableChain(tier, env).chain, `tableChain ${tier}`);
    for (const env of ENVS) free(safeFreeChain(env).chain, "the Stammtisch filter (safeFreeChain)");
  });

  test("the exchange's writing help and its tone rewrite (`groqOnlyChain`, cut from `safeFreeChain`): every override", () => {
    for (const env of ENVS) {
      free(safeFreeChain(env).chain, "safeFreeChain");
      free(groqOnlyChain(env).chain, "groqOnlyChain");
      free(assistDeps(VARIETY, undefined, env).chain.chain, "assistDeps");
      assert.ok(safeFreeChain(env).chain.every((link) => !link.provider.paid));
      // The exchange asks Groq, the company, and nobody else: no OpenRouter link in what it is handed.
      for (const link of [...groqOnlyChain(env).chain, ...assistDeps(VARIETY, undefined, env).chain.chain]) {
        assert.equal(link.provider.id, "groq", link.model);
        assert.doesNotMatch(String(link.provider.baseUrl), /openrouter/i, link.model);
      }
    }
    // Both read that chain and no other (the tone rewriter's is not reachable from outside it).
    const source = readFileSync(new URL("../exchange/wired.ts", import.meta.url), "utf8");
    assert.equal(source.match(/chain: (?:smallestFirst\()?groqOnlyChain\(env\)\)?/g)?.length, 2, "assistDeps and the tone gate");
    assert.equal(source.match(/chain: safeFreeChain\(env\)/g), null);
  });

  test("the Stammtisch's filter and the chat and Talk keep their chain, OpenRouter's free models included: only the exchange is Groq-only", () => {
    const openrouter = (chain: readonly AnyLink[]) => chain.some((link) => link.provider.id === "openrouter");
    assert.ok(openrouter(tableChain("free", KEYS).chain), "the table chain");
    assert.ok(openrouter(chainFor("free", KEYS)), "chat and Talk");
    assert.ok(openrouter(modelChain(null, KEYS, "free").chain), "the model chain");
    assert.equal(openrouter(groqOnlyChain(KEYS).chain), false, "the exchange");
  });

  test("what is left is still a chain: the rule removes those links, not the override or the deployment", () => {
    for (const tier of TIERS) {
      assert.ok(chainFor(tier, KEYS).length > 0, `${tier} by default`);
      assert.ok(tableChain(tier, KEYS).chain.length > 0, `table ${tier} by default`);
    }
    assert.ok(safeFreeChain(KEYS).chain.length > 0);
    const named = { ...KEYS, HEIDI_OPENROUTER_MODELS: "x-ai/grok-4.7:free,google/gemma-4-26b-a4b-it:free,openrouter/free" };
    for (const models of [chainFor("free", named), tableChain("free", named).chain, safeFreeChain(named).chain].map((chain) => chain.map((l) => l.model))) {
      assert.ok(models.includes("google/gemma-4-26b-a4b-it:free"), models.join(", "));
    }
    // A paid model that is not one of them still answers where it did.
    const paid = { ...KEYS, ...PAID_ON, HEIDI_FALLBACK_MODELS: "vendor/paid-model,x-ai/grok-4.7", HEIDI_PASS_MODELS: "vendor/pass-model,x-ai/grok-4.7" };
    assert.equal(chainFor("free", paid).some((l) => l.model === "vendor/paid-model"), false, "never in the free tier");
    assert.ok(chainFor("plus", paid).some((l) => l.model === "vendor/paid-model"));
    assert.ok(chainFor("plus", paid).some((l) => l.model === "vendor/pass-model"));
  });

  test("the rule itself: auto-routers by model, any spelling; nothing else; idempotent", () => {
    const link = (model: string, id = "openrouter", baseUrl = "https://openrouter.ai/api/v1") => ({ model, provider: { id, baseUrl, paid: false } });
    for (const model of ["openrouter/free", "openrouter/auto", " openrouter/free ", "OpenRouter/Auto"]) assert.equal(bannedLink(link(model)), true, model);
    for (const model of ["x-ai/grok-4.7", "anthropic/claude-sonnet", "openai/gpt-oss-120b", "google/gemma-4-26b-a4b-it:free", "openrouter/free-tier-model"]) {
      assert.equal(bannedLink(link(model)), false, model);
    }
    assert.equal(bannedLink(link("some-model", "xai", "https://api.x.ai/v1")), false, "no vendor is banned");
    const mixed = [link("x-ai/grok-4.7"), link("openai/gpt-oss-120b"), link("openrouter/free")];
    assert.deepEqual(withoutBanned(mixed).map((l) => l.model), ["x-ai/grok-4.7", "openai/gpt-oss-120b"]);
    assert.deepEqual(withoutBanned(withoutBanned(mixed)), withoutBanned(mixed));
  });

  test("there is no other door: every chain in app/ and lib/ comes from `chain.ts`", () => {
    const root = fileURLToPath(new URL("../../../", import.meta.url));
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        if (e.name === "node_modules" || e.name.startsWith(".")) return [];
        const full = join(dir, e.name);
        return e.isDirectory() ? walk(full) : /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [full] : [];
      });
    // The links a chain is made of are built in these two files, and read by `chainFor` alone.
    const builders = [join("model", "chain.ts"), join("model", "pass-model.ts")];
    for (const file of [...walk(join(root, "app")), ...walk(join(root, "lib"))]) {
      if (builders.some((b) => file.endsWith(b))) continue;
      const code = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
      const rel = file.slice(root.length);
      assert.equal(/\busableChain\(/.test(code), false, `${rel} builds a chain itself; use modelChain()`);
      assert.equal(/\b(?:passLinks|maxLinks|fallbackLinks)\(/.test(code), false, `${rel} reads paid links past chainFor`);
    }
    const chain = readFileSync(join(root, "lib/domain/model/chain.ts"), "utf8");
    const body = chain.slice(chain.indexOf("export function chainFor"), chain.indexOf("export function pickable"));
    assert.equal(body.match(/return /g)?.length, body.match(/return withoutBanned\(/g)?.length, "every return of chainFor goes through withoutBanned");
    // The table chain says it again on its own result.
    const table = readFileSync(join(root, "lib/domain/stammtisch/wired.ts"), "utf8");
    assert.match(table.slice(table.indexOf("export function tableChain")), /withoutBanned\(routed\.chain\)/);
  });
});
