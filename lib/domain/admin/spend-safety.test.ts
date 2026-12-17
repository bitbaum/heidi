import assert from "node:assert/strict";
import { test } from "node:test";
import { spendAlarm, spendSafety } from "./spend-safety.ts";

const verdicts = (env: Record<string, string>) => Object.fromEntries(spendSafety(env).paths.map((p) => [p.id, p.verdict]));

test("nothing set: nothing can bill, the kill switch is on", () => {
  const s = spendSafety({});
  assert.equal(s.killSwitch, true);
  assert.equal(s.optedIn, false);
  assert.equal(s.safe, true);
  assert.deepEqual(verdicts({}), { models: "blocked", fallback: "blocked", "pass-route": "blocked", voice: "blocked", groq: "blocked", mail: "blocked", "own-key": "never", stripe: "blocked" });
});

test("keys and models alone do not open paid calls while the switch is on", () => {
  const env = { OPENROUTER_API_KEY: "x", HEIDI_PASS_MODELS: "m", HEIDI_FALLBACK_MODELS: "m", GEMINI_API_KEY: "x", HEIDI_AI_PAID_OK: "1" };
  assert.equal(spendSafety(env).safe, true);
  assert.equal(verdicts(env).models, "blocked");
  assert.equal(verdicts(env).voice, "blocked");
});

test("switch off and opted in: named paid rows are capped, unnamed stay blocked", () => {
  const env = { AI_PAID_DISABLED: "0", HEIDI_AI_PAID_OK: "1", OPENROUTER_API_KEY: "x", HEIDI_PASS_MODELS: "m" };
  const v = verdicts(env);
  assert.equal(v.models, "capped");
  assert.equal(v.fallback, "blocked");
  assert.equal(v.voice, "blocked");
  assert.equal(spendSafety(env).safe, false);
});

test("switch off but not opted in: still blocked", () => {
  const env = { AI_PAID_DISABLED: "off", OPENROUTER_API_KEY: "x", HEIDI_PASS_MODELS: "m", GEMINI_API_KEY: "x" };
  assert.equal(spendSafety(env).safe, true);
});

test("dictation and mail depend on the account; a test Stripe key moves no money, a live one takes fees", () => {
  assert.equal(verdicts({ GROQ_API_KEY: "x", RESEND_API_KEY: "x" }).groq, "account");
  assert.equal(verdicts({ RESEND_API_KEY: "x" }).mail, "account");
  assert.equal(verdicts({ STRIPE_SECRET_KEY: "sk_test_abc" }).stripe, "never");
  assert.equal(verdicts({ STRIPE_SECRET_KEY: "sk_live_abc" }).stripe, "fees");
  assert.equal(spendSafety({ STRIPE_SECRET_KEY: "sk_live_abc" }).safe, true);
});

test("caps come from ai-kit and follow HEIDI_DAILY_PAID_CALLS", () => {
  const s = spendSafety({ HEIDI_DAILY_PAID_CALLS: "3" });
  assert.equal(s.caps.heidi.calls, 3);
  assert.ok(s.caps.fleet.calls > 0);
});

test("the pass route's own key is not behind the paid switches: it depends on the account", () => {
  const s = spendSafety({ HEIDI_PASS_GROQ_API_KEY: "x", HEIDI_PASS_OPENROUTER_API_KEY: "y" });
  const row = s.paths.find((p) => p.id === "pass-route");
  assert.equal(row?.verdict, "account");
  assert.deepEqual(row?.switches.map((x) => x.name), ["HEIDI_PASS_GROQ_API_KEY", "HEIDI_PASS_OPENROUTER_API_KEY"]);
  assert.equal(s.safe, true);
});

test("the AI budget customers fund: 12% of what each paid, capped per plan; non-payers add nothing", async () => {
  const { fundedBudget } = await import("./spend-safety.ts");
  const { capFromPaid } = await import("../spend/cap.ts");
  const f = fundedBudget(
    [
      { tier: "plus", revenueMicro: 15_000_000, costMicro: 200_000 },
      { tier: "max", revenueMicro: 100_000_000, costMicro: 0 },
      { tier: "plus", revenueMicro: 5_000_000, costMicro: 0 },
      { tier: null, revenueMicro: 0, costMicro: 50_000 },
    ],
    capFromPaid,
  );
  assert.equal(f.payers, 3);
  assert.equal(f.revenueMicro, 120_000_000);
  // 1.80 (12% of 15) + 2.95 (Max ceiling) + 0.60 (12% of 5)
  assert.equal(f.fundedMicro, 1_800_000 + 2_950_000 + 600_000);
  assert.equal(f.spentMicro, 250_000);
});

test("the Overview's alarm: open paths, and model cost past what payers fund", () => {
  const off = spendSafety({});
  assert.deepEqual(spendAlarm(off, null), { open: [], overMicro: null });
  const on = spendSafety({ AI_PAID_DISABLED: "0", HEIDI_AI_PAID_OK: "1", OPENROUTER_API_KEY: "k", HEIDI_PASS_MODELS: "m", GEMINI_API_KEY: "g" });
  assert.deepEqual(spendAlarm(on, null).open, ["models", "voice"]);
  const funded = { payers: 1, revenueMicro: 10_000_000, fundedMicro: 1_200_000, spentMicro: 1_500_000 };
  assert.equal(spendAlarm(off, funded).overMicro, 300_000);
  assert.equal(spendAlarm(off, { ...funded, spentMicro: 1_200_000 }).overMicro, null);
});
