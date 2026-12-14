import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { modelChain, ownChain } from "./chain.ts";

const OWN = { provider: "groq", key: "gsk_test_0123456789abcdef", model: "llama-3.3-70b-versatile" };

test("without a key the free chain answers, and only links this deployment has a key for", () => {
  const none = modelChain(undefined, {});
  assert.equal(none.own, false);
  assert.deepEqual(none.chain, []);
  const some = modelChain(null, { GROQ_API_KEY: "x" });
  assert.equal(some.own, false);
  assert.ok(some.chain.length > 0, "a configured vendor is not in the chain");
});

test("a brought key replaces the free chain; it does not extend it", () => {
  const mine = modelChain(OWN, { GROQ_API_KEY: "ours", OPENROUTER_API_KEY: "ours" });
  assert.equal(mine.own, true);
  assert.equal(mine.chain.length, 1);
  // The key travels in the env the call reads, never in the chain itself.
  assert.ok(!JSON.stringify(mine.chain).includes(OWN.key));
  assert.ok(Object.values(mine.env).includes(OWN.key));
});

test("a key that is not one falls back to the free chain rather than failing the request", () => {
  for (const bad of ["sk-x", 4, { provider: "groq" }, { provider: "nobody", key: "k".repeat(20), model: "m" }]) {
    assert.equal(modelChain(bad, {}).own, false);
  }
});

test("the caller's env is not changed", () => {
  const env = { GROQ_API_KEY: "ours" };
  modelChain(OWN, env);
  assert.deepEqual(env, { GROQ_API_KEY: "ours" });
});

test("ownChain is the learner's key or nothing: never the free tier", () => {
  assert.equal(ownChain(undefined, { GROQ_API_KEY: "ours" }), null);
  assert.equal(ownChain(OWN, {})?.own, true);
});

test("no file builds the chain by hand again, and no route lends another its health tracker", () => {
  const root = fileURLToPath(new URL("../../../", import.meta.url));
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      if (e.name === "node_modules" || e.name.startsWith(".")) return [];
      const full = join(dir, e.name);
      return e.isDirectory() ? walk(full) : /\.tsx?$/.test(e.name) && !e.name.endsWith(".test.ts") ? [full] : [];
    });
  for (const file of [...walk(join(root, "app")), ...walk(join(root, "lib"))]) {
    if (file.endsWith(join("model", "chain.ts"))) continue;
    const code = readFileSync(file, "utf8");
    assert.ok(!/usableChain\(freeChain\(/.test(code), `${file} builds the free chain itself; use modelChain()`);
    assert.ok(!/from "[^"]*\/chat\/route(\.ts)?"/.test(code), `${file} imports from the chat route`);
  }
});

test("a preferred model is tried first, and an unknown one changes nothing", async () => {
  const { preferred } = await import("./chain.ts");
  const chain = [{ model: "a" }, { model: "b" }, { model: "c" }];
  assert.deepEqual(preferred(chain, "c").map((l) => l.model), ["c", "a", "b"]);
  assert.deepEqual(preferred(chain, "nope"), chain);
  assert.deepEqual(preferred(chain, 42), chain);
  assert.deepEqual(preferred(chain, ""), chain);
});

test("the paid fallback is for paying tiers only: behind the named free models there, never pickable, never preferred", async () => {
  const { chainFor, pickable, preferred } = await import("./chain.ts");
  const env = {
    GROQ_API_KEY: "g",
    OPENROUTER_API_KEY: "o",
    HEIDI_FALLBACK_MODELS: "vendor/paid-model",
    AI_PAID_DISABLED: "0",
    HEIDI_AI_PAID_OK: "1",
  };
  // Free: nobody pays for the turn, so nothing billed is in its chain (owner, 2026-12-14).
  assert.equal(chainFor(false, env).some((l) => l.model === "vendor/paid-model" || l.provider.paid), false);
  const chain = chainFor("plus", env);
  const models = chain.map((l) => l.model);
  const paid = models.indexOf("vendor/paid-model");
  assert.ok(paid > 0, "a paying tier has the fallback");
  assert.equal(chain[paid].provider.id, "openrouter-paid");
  assert.ok(models.slice(paid + 1).every((m) => m !== "openrouter/free"), "no auto-router after it");
  assert.ok(!pickable(env).includes("vendor/paid-model"));
  assert.equal(preferred(chain, "vendor/paid-model")[0].model, models[0]);
  // Off without the opt-in.
  assert.ok(!chainFor("plus", { ...env, HEIDI_AI_PAID_OK: undefined }).some((l) => l.model === "vendor/paid-model"));
});


test("a model below the course's measured floor answers after the others and is not offered in the picker", async () => {
  const { chainFor, pickable } = await import("./chain.ts");
  const { VARIETY } = await import("../../variety/active.ts");
  const { belowFloor } = await import("./measured.ts");
  const env = { GROQ_API_KEY: "g", OPENROUTER_API_KEY: "o", HEIDI_GROQ_MODELS: "openai/gpt-oss-20b,openai/gpt-oss-120b" };
  assert.ok(belowFloor("openai/gpt-oss-20b", VARIETY.measuredModels), "the premise: the course measured it below the floor");
  const models = chainFor("free", env).map((l) => l.model);
  assert.ok(models.indexOf("openai/gpt-oss-120b") < models.indexOf("openai/gpt-oss-20b"), models.join(", "));
  assert.ok(pickable(env).includes("openai/gpt-oss-120b"));
  assert.equal(pickable(env).includes("openai/gpt-oss-20b"), false);
});
