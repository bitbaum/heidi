import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { assistDeps, groqOnlyChain, safeFreeChain } from "../exchange/wired.ts";
import { tableChain } from "../stammtisch/wired.ts";
import { NEVER_MODEL, bannedLink, chainFor, modelChain, pickable, withoutBanned } from "./chain.ts";

/**
 * NO AUTO-ROUTER IN ANY CHAIN, AND NO GROK IN ANY FREE ONE (`chain.ts`,
 * `withoutBanned`): not by default, and not when the environment names one.
 * A paying tier (Plus, Max) may reach Grok on a paid link only; the
 * Stammtisch's filter and the exchange stay strict whatever the tier.
 *
 * The rule used to live in the exchange's own chain only, so the Stammtisch's
 * filter and the chat could still reach `openrouter/free` (which picks a
 * model per call) or a Grok model named in an override. It is in the shared
 * chain now, and this is every consumer, asked.
 */
describe("no free chain reaches Grok, and no chain an auto-router", () => {
  const KEYS = { GROQ_API_KEY: "test-not-a-key", OPENROUTER_API_KEY: "test-not-a-key" };
  const PAID_ON = { AI_PAID_DISABLED: "0", HEIDI_AI_PAID_OK: "1" };
  const GROK = "x-ai/grok-4.7:free,xai/grok-4.3,grok-4.7,openrouter/free,openrouter/auto";
  /** Every way the environment can name a model, each naming Grok and the auto-routers, alone and all at once. */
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

  type AnyLink = { model: string; provider: { id?: unknown; baseUrl?: unknown } };
  const clean = (chain: readonly AnyLink[], what: string) => {
    for (const link of chain) {
      const at = `${what}: ${String(link.provider.id)}:${link.model}`;
      assert.doesNotMatch(link.model, /grok|x[-.]?ai/i, at);
      assert.doesNotMatch(String(link.provider.id), /grok|x[-.]?ai/i, at);
      assert.doesNotMatch(String(link.provider.baseUrl ?? ""), /x\.ai|grok/i, at);
      assert.doesNotMatch(link.model.trim(), /^openrouter\/(free|auto)$/i, at);
    }
  };
  /** A paying tier: Grok only on a paid link (the deployment's paid key), never on a free one; no auto-router at all. */
  const cleanPaid = (chain: readonly AnyLink[], what: string) => {
    const paidLink = (link: AnyLink) => (link.provider as { paid?: unknown }).paid === true && !/:free$/i.test(link.model.trim());
    clean(chain.filter((link) => !paidLink(link)), `${what} (free links)`);
    for (const link of chain) assert.doesNotMatch(link.model.trim(), /^openrouter\/(free|auto)$/i, `${what}: ${link.model}`);
  };

  test("the premise: without the rule, these chains would hold them", async () => {
    // The kit's own free chain ends in the auto-router, and an override is read as written.
    assert.match(readFileSync(new URL("../../../node_modules/@bitbaum/ai-kit/dist/chain.js", import.meta.url), "utf8"), /"openrouter\/free"/);
    const { usableChain, freeChain } = await import("@bitbaum/ai-kit");
    const raw = usableChain(freeChain("HEIDI"), { ...KEYS, HEIDI_OPENROUTER_MODELS: GROK });
    assert.ok(raw.some((link) => /grok/i.test(link.model)), "an override names Grok and the kit takes it");
    assert.ok(raw.some((link) => link.model === "openrouter/free"));
    const kept = withoutBanned(raw);
    assert.equal(kept.some((link) => /grok|^openrouter\/(free|auto)$/i.test(link.model)), false, "and the rule removes every one of them");
    assert.equal(kept.some((link) => link.provider.id === "openrouter"), false, "an override that names nothing else leaves that provider no link");
    assert.ok(kept.length > 0 && kept.length < raw.length, "the other provider's links stay");
  });

  test("chat and Talk (`modelChain`, `chainFor`, the model picker): every tier, every override", () => {
    for (const env of ENVS) {
      for (const tier of TIERS) {
        const check = tier === "free" ? clean : cleanPaid;
        check(chainFor(tier, env), `chainFor ${tier}`);
        check(modelChain(null, env, tier).chain, `modelChain ${tier}`);
        // A reader who names one as their pick does not move it to the front, or in.
        for (const prefer of ["x-ai/grok-4.7:free", "grok-4.7", "openrouter/free", "openrouter/auto"]) {
          const chain = modelChain(undefined, env, tier, prefer).chain;
          check(chain, `modelChain ${tier} prefer ${prefer}`);
          assert.deepEqual(chain.map((l) => l.model), modelChain(null, env, tier).chain.map((l) => l.model), `naming Grok as a pick changes nothing (${tier})`);
        }
      }
      cleanPaid(chainFor(true, env), "chainFor pass");
      clean(chainFor(false, env), "chainFor no pass");
      assert.equal(pickable(env).some((model) => NEVER_MODEL.test(model) || /^openrouter\/(free|auto)$/i.test(model)), false, "the picker");
    }
  });

  test("a paying tier may use Grok on a paid link; the free tier may not, even when the deployment names it", () => {
    const env = { ...KEYS, ...PAID_ON, HEIDI_PASS_MODELS: "x-ai/grok-4.7,vendor/pass-model", HEIDI_MAX_MODELS: "x-ai/grok-4.7", HEIDI_FALLBACK_MODELS: "x-ai/grok-4.7" };
    for (const tier of ["plus", "max"] as const) {
      const grok = chainFor(tier, env).filter((link) => NEVER_MODEL.test(link.model));
      assert.ok(grok.length > 0, `${tier} keeps the paid Grok link`);
      for (const link of grok) assert.equal(link.provider.paid, true, `${tier}: ${link.model}`);
    }
    clean(chainFor("free", env), "free tier");
    assert.equal(pickable(env).some((model) => NEVER_MODEL.test(model)), false, "never offered in the free picker");
    // The same Grok model on a free row stays out, for every tier.
    const freeGrok = { model: "x-ai/grok-4.7:free", provider: { id: "openrouter", paid: true } };
    assert.equal(bannedLink(freeGrok, { paidGrok: true }), true);
    assert.equal(bannedLink({ model: "x-ai/grok-4.7", provider: { id: "openrouter", paid: false } }, { paidGrok: true }), true);
    assert.equal(bannedLink({ model: "x-ai/grok-4.7", provider: { id: "openrouter", paid: true } }, { paidGrok: true }), false);
    assert.equal(bannedLink({ model: "openrouter/auto", provider: { id: "openrouter", paid: true } }, { paidGrok: true }), true);
  });

  test("the Stammtisch's filter and Heidi's line (`tableChain`): every tier, every override", () => {
    for (const env of ENVS) for (const tier of TIERS) clean(tableChain(tier, env).chain, `tableChain ${tier}`);
  });

  test("the exchange's writing help and its tone rewrite (`groqOnlyChain`, cut from `safeFreeChain`): every override", () => {
    for (const env of ENVS) {
      clean(safeFreeChain(env).chain, "safeFreeChain");
      clean(groqOnlyChain(env).chain, "groqOnlyChain");
      clean(assistDeps(undefined, env).chain.chain, "assistDeps");
      assert.ok(safeFreeChain(env).chain.every((link) => !link.provider.paid));
      // The exchange asks Groq, the company, and nobody else: no OpenRouter link in what it is handed.
      for (const link of [...groqOnlyChain(env).chain, ...assistDeps(undefined, env).chain.chain]) {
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
    assert.ok(chainFor("free", paid).some((l) => l.model === "vendor/paid-model"));
    assert.ok(chainFor("plus", paid).some((l) => l.model === "vendor/pass-model"));
  });

  test("the rule itself: by model, by provider id, by provider address; idempotent", () => {
    const link = (model: string, id = "openrouter", baseUrl = "https://openrouter.ai/api/v1") => ({ model, provider: { id, baseUrl, paid: false } });
    for (const model of ["x-ai/grok-4.7:free", "xai/grok-4", "grok-4.7", "GROK-beta", "X-AI/anything:free", "vendor/x.ai-model:free", "openrouter/free", "openrouter/auto", " openrouter/free ", "OpenRouter/Auto"]) {
      assert.equal(bannedLink(link(model)), true, model);
    }
    assert.equal(bannedLink(link("some-model", "xai")), true);
    assert.equal(bannedLink(link("some-model", "x-ai")), true);
    assert.equal(bannedLink(link("some-model", "direct", "https://api.x.ai/v1")), true);
    for (const model of ["openai/gpt-oss-120b", "qwen/qwen3.8-27b", "google/gemma-4-26b-a4b-it:free", "nvidia/nemotron-3-super-120b-a12b:free", "openrouter/free-tier-model"]) {
      assert.equal(bannedLink(link(model, "groq", "https://api.groq.com/openai/v1")), false, model);
    }
    const mixed = [link("x-ai/grok-4.7"), link("openai/gpt-oss-120b"), link("openrouter/free")];
    assert.deepEqual(withoutBanned(mixed).map((l) => l.model), ["openai/gpt-oss-120b"]);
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
