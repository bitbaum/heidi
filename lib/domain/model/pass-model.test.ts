import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkSpend, isPaidProvider } from "@bitbaum/ai-kit";
import { chainFor } from "./chain.ts";
import { maxLinks, maxModelConfigured, passLinks, passModelConfigured } from "./pass-model.ts";

// Stand-ins: which model a pass buys is the deployment's decision, and no
// real id is written in this repository.
const KEYS = { GROQ_API_KEY: "g", OPENROUTER_API_KEY: "o" };
const NAMED = { ...KEYS, HEIDI_PASS_MODELS: "vendor/strong-one, vendor/strong-two" };
const OPEN = { ...NAMED, AI_PAID_DISABLED: "0", HEIDI_AI_PAID_OK: "1" };

test("with no model named, a pass holder's chain is everybody's chain", () => {
  assert.deepEqual(passLinks(KEYS), []);
  assert.deepEqual(chainFor(true, KEYS), chainFor(false, KEYS));
  assert.equal(passModelConfigured(KEYS), false);
});

test("named but not let through, a pass changes nothing: the paid row is not in the chain at all", () => {
  assert.deepEqual(passLinks(NAMED), []);
  assert.deepEqual(passLinks({ ...NAMED, AI_PAID_DISABLED: "0" }), [], "in the chain without Heidi opting in");
  assert.deepEqual(passLinks({ ...NAMED, HEIDI_AI_PAID_OK: "1" }), [], "in the chain with the fleet's switch still on");
  assert.deepEqual(chainFor(true, NAMED), chainFor(false, NAMED));
});

test("the pass models come first for a pass holder, and never for anybody else", () => {
  const free = chainFor(false, OPEN);
  const pass = chainFor(true, OPEN);
  assert.deepEqual(pass.slice(0, 2).map((l) => l.model), ["vendor/strong-one", "vendor/strong-two"]);
  // The free chain is still behind them, whole and in its own order.
  assert.deepEqual(pass.slice(2), free);
  assert.ok(free.length > 0);
  assert.ok(!free.some((l) => l.model.startsWith("vendor/strong")), "the open chat reached a pass model");
});

test("without the vendor's key there is no pass link, whatever is named", () => {
  assert.deepEqual(passLinks({ HEIDI_PASS_MODELS: "vendor/strong-one", AI_PAID_DISABLED: "0", HEIDI_AI_PAID_OK: "1" }), []);
});

/**
 * The rule that matters, asked of the package that owns it. The $567 this
 * guards against was a paid vendor reached by a chain nobody had gated. So
 * the same link is refused a second time at the moment of the call, should
 * the environment change under a chain that was already built.
 */
test("a pass link is a paid link, and ai-kit refuses the call itself until the fleet and Heidi both allow it", () => {
  const [link] = passLinks(OPEN);
  assert.equal(isPaidProvider(link.provider), true);

  assert.equal(checkSpend(link, "HEIDI", NAMED).ok, false);
  assert.equal(checkSpend(link, "HEIDI", { ...NAMED, AI_PAID_DISABLED: "0" }).ok, false, "a paid call went through without Heidi opting in");
  assert.equal(checkSpend(link, "HEIDI", { ...NAMED, HEIDI_AI_PAID_OK: "1" }).ok, false, "a paid call went through with the fleet's switch still on");

  const allowed = checkSpend(link, "HEIDI", OPEN);
  assert.equal(allowed.ok, true);
  assert.equal(allowed.ok && allowed.paid, true);
});

test("the free links behind a pass link stay free", () => {
  for (const link of chainFor(false, OPEN)) assert.equal(isPaidProvider(link.provider), false, `${link.model} is gated as paid`);
});

test("a page may promise the stronger model only when a call to it would be let through", () => {
  assert.equal(passModelConfigured(NAMED), false, "named, but paid calls are off");
  assert.equal(passModelConfigured({ ...KEYS, AI_PAID_DISABLED: "0", HEIDI_AI_PAID_OK: "1" }), false, "let through, but nothing named");
  assert.equal(passModelConfigured(OPEN), true);
});

test("the override that names pass models is not the free row's", () => {
  // One variable for both rows would gate a free id as paid, or bill for one
  // put there to route round a retired free model.
  const [link] = passLinks(OPEN);
  assert.equal(link.provider.modelsEnv, "HEIDI_PASS_MODELS");
  const free = chainFor(false, OPEN).map((l) => l.provider.modelsEnv);
  assert.ok(!free.includes("HEIDI_PASS_MODELS"));
});

test("both chat routes tell the turn which tier its asker holds", () => {
  const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
  // The turn runs through the franc meter (`spend/gate.ts`), which is handed the asker's tier and gives the turn
  // the tier it is served on (`served`): the asker's, or `free` when the meter has no room.
  const chat = read("../../../app/api/chat/route.ts");
  assert.match(chat, /const holder = await callerPassHolder\(request\)[\s\S]*const tier = holder\?\.tier \?\? "free";/);
  // The asker is the pass holder, else the signed-in account (a guest has neither), and a guest's turn carries its guest id.
  assert.match(chat, /const account = holder\?\.actorId \?\? /);
  assert.match(chat, /const who: Who = \{ actorId: account, tier: tier === "max" \|\| tier === "plus" \? tier : "free", ownKey, byok, guestId: /);
  assert.equal(chat.split(/metered\(who, "chat", \(served, own\) =>\s*respondInThread\(\{[\s\S]{0,40}?pass: served/).length, 3, "both chat replies (streamed and not) pass the served tier");
  assert.match(
    read("../../../app/api/conversations/[id]/messages/route.ts"),
    /const tier = await tierOf\(who\.actorId\)[\s\S]*metered\(\{ actorId: who\.actorId, tier, ownKey: readByok\(byok\)\.ok, byok \}, "chat", \(served, own\) => respondInThread\(\{[\s\S]*?\n\s+pass: served,\n/,
  );
  assert.match(read("../chat/respond.ts"), /modelChain\(args\.byok, process\.env, args\.pass \?\? false[,)]/);
});

test("Max with no model of its own named is exactly the Plus route: nothing spends money without the owner saying so", () => {
  assert.deepEqual(maxLinks(OPEN), []);
  assert.equal(maxModelConfigured(OPEN), false);
  assert.deepEqual(chainFor("max", OPEN), chainFor("plus", OPEN));
  assert.deepEqual(chainFor("max", KEYS), chainFor("free", KEYS));
});

test("named, Max models come first for Max only, are paid, and are let through only as the pass models are", () => {
  const MAX = { ...OPEN, HEIDI_MAX_MODELS: "vendor/strongest" };
  assert.deepEqual(maxLinks({ ...NAMED, HEIDI_MAX_MODELS: "vendor/strongest" }), [], "in the chain with paid calls off");
  const max = chainFor("max", MAX);
  assert.equal(max[0]?.model, "vendor/strongest");
  assert.equal(isPaidProvider(max[0]!.provider), true);
  assert.equal(max[0]!.provider.modelsEnv, "HEIDI_MAX_MODELS");
  assert.deepEqual(max.slice(1), chainFor("plus", MAX));
  assert.ok(!chainFor("plus", MAX).some((l) => l.model === "vendor/strongest"), "Plus reached a Max model");
  assert.equal(maxModelConfigured(MAX), true);
});
