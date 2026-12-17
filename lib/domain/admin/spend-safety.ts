import { appPaidCaps, fleetPaidCaps, paidDisabled, paidOptedIn, type SpendCaps } from "@bitbaum/ai-kit";
import { stripeKeyMode } from "../../config/payments.ts";

/**
 * CAN ANYTHING COST THE OWNER MONEY TODAY? (`/manage/money/safety`)
 *
 * Every way this deployment can run up a bill, read from the running
 * server's settings, with a verdict per way. Names, never values: a line
 * says whether a setting is there, never what it holds.
 *
 * THE RULES THIS ONLY READS, it decides nothing:
 *   - a paid model row (pass, Max, fallback) and the server voice are in a
 *     chain only when `@bitbaum/ai-kit` lets paid calls through: the fleet's
 *     kill switch `AI_PAID_DISABLED` is ON when unset, and Heidi must opt in
 *     (`HEIDI_AI_PAID_OK` or `AI_PAID_OK`). Then Heidi's and the fleet's
 *     daily caps bind (`appPaidCaps`, `fleetPaidCaps`).
 *   - the free tier's chain holds no paid link at all (`chainFor("free")`).
 *   - the pass route's own keys (`HEIDI_PASS_<VENDOR>_API_KEY`, `chain.ts`
 *     `passFreeProviders`) are free providers read through other names: they
 *     are NOT behind the paid switches, so they cost money exactly when that
 *     account is on a paid plan.
 *   - Groq (the free chat chain, dictation, the speech recogniser, all on
 *     `GROQ_API_KEY`) and mail (Resend) are not marked paid: whether they
 *     cost anything is the provider account's plan, which no setting shows.
 *   - a reader's own key bills the reader.
 *   - Stripe takes its fee out of money received; a test key moves no money.
 */

type Env = Record<string, string | undefined>;

export type SpendPathId = "models" | "fallback" | "pass-route" | "voice" | "groq" | "mail" | "own-key" | "stripe";

/**
 *   blocked   cannot cost anything today: a switch or a missing setting stops it
 *   capped    can cost money today, inside the daily caps
 *   account   costs only if the provider account is on a paid plan (not visible here)
 *   fees      Stripe live: a fee out of each payment received, never a bill
 *   never     cannot bill the owner at all
 */
export type SpendVerdict = "blocked" | "capped" | "account" | "fees" | "never";

export type Switch = { name: string; on: boolean };

export type SpendPath = { id: SpendPathId; verdict: SpendVerdict; switches: Switch[] };

export type SpendSafety = {
  /** The fleet's kill switch is on (no paid call at all). */
  killSwitch: boolean;
  /** Heidi has opted in to paid calls. */
  optedIn: boolean;
  /** Heidi's and the fleet's daily paid allowance (UTC day). */
  caps: { heidi: SpendCaps; fleet: SpendCaps };
  paths: SpendPath[];
  /** No path can run up a bill today (`account` paths aside, which depend on a plan). */
  safe: boolean;
};

const APP = "HEIDI";

function has(env: Env, name: string): boolean {
  return Boolean(env[name]?.trim());
}

function sw(env: Env, name: string): Switch {
  return { name, on: has(env, name) };
}

export function spendSafety(env: Env): SpendSafety {
  const killSwitch = paidDisabled(env);
  const optedIn = paidOptedIn(APP, env);
  const paidOk = !killSwitch && optedIn;
  const gate: Switch[] = [
    { name: "AI_PAID_DISABLED=0", on: !killSwitch },
    { name: "HEIDI_AI_PAID_OK=1", on: optedIn },
  ];
  const key = sw(env, "OPENROUTER_API_KEY");

  const paid = (names: string[], keySwitch: Switch): SpendPath["verdict"] => {
    const named = names.some((name) => has(env, name));
    return paidOk && named && keySwitch.on ? "capped" : "blocked";
  };

  const modelNames = ["HEIDI_PASS_MODELS", "HEIDI_MAX_MODELS"];
  const gemini = sw(env, "GEMINI_API_KEY");
  const stripe = stripeKeyMode(env.STRIPE_SECRET_KEY);

  const passKeys = Object.keys(env)
    .filter((name) => /^HEIDI_PASS_[A-Z0-9_]+_API_KEY$/.test(name) && has(env, name))
    .sort();
  const passSwitches = passKeys.length ? passKeys.map((name) => sw(env, name)) : [sw(env, "HEIDI_PASS_GROQ_API_KEY")];

  const paths: SpendPath[] = [
    { id: "models", verdict: paid(modelNames, key), switches: [...modelNames.map((n) => sw(env, n)), key, ...gate] },
    { id: "fallback", verdict: paid(["HEIDI_FALLBACK_MODELS"], key), switches: [sw(env, "HEIDI_FALLBACK_MODELS"), key, ...gate] },
    { id: "pass-route", verdict: passKeys.length ? "account" : "blocked", switches: passSwitches },
    { id: "voice", verdict: paidOk && gemini.on ? "capped" : "blocked", switches: [gemini, ...gate] },
    { id: "groq", verdict: has(env, "GROQ_API_KEY") ? "account" : "blocked", switches: [sw(env, "GROQ_API_KEY")] },
    { id: "mail", verdict: has(env, "RESEND_API_KEY") ? "account" : "blocked", switches: [sw(env, "RESEND_API_KEY")] },
    { id: "own-key", verdict: "never", switches: [] },
    {
      id: "stripe",
      verdict: stripe === "live" ? "fees" : stripe === "test" ? "never" : "blocked",
      switches: [{ name: "STRIPE_SECRET_KEY (live)", on: stripe === "live" }],
    },
  ];

  return {
    killSwitch,
    optedIn,
    caps: { heidi: appPaidCaps(APP, env), fleet: fleetPaidCaps(env) },
    paths,
    safe: paths.every((path) => path.verdict !== "capped"),
  };
}

/**
 * WHAT CUSTOMERS' PAYMENTS ALLOW FOR AI (the owner's rule, 2026-12-17:
 * spend customers' money, never Heidi's). Each paying person's franc cap is
 * the smaller of their tier's ceiling and `MODEL_SHARE` of what they paid
 * in the window (`spend/cap.ts` `capFromPaid`); their sum is the most a paid
 * model could cost in thirty days without Heidi paying for it. A paid key
 * fits when its monthly cost stays under `fundedMicro`: the decision is the
 * owner's, this only gives the number. `spentMicro` is what paid calls
 * really cost in the window (`owner/margin.ts`).
 */
export type Funded = { payers: number; revenueMicro: number; fundedMicro: number; spentMicro: number };

export function fundedBudget(people: readonly { tier: string | null; revenueMicro: number; costMicro: number }[], capOf: (tier: "plus" | "max", paidMicro: number) => number): Funded {
  let payers = 0;
  let revenueMicro = 0;
  let fundedMicro = 0;
  let spentMicro = 0;
  for (const p of people) {
    spentMicro += p.costMicro;
    if (p.revenueMicro <= 0) continue;
    payers += 1;
    revenueMicro += p.revenueMicro;
    fundedMicro += capOf(p.tier === "max" ? "max" : "plus", p.revenueMicro);
  }
  return { payers, revenueMicro, fundedMicro, spentMicro };
}

/**
 * What the Overview raises (`operator/provide.ts`): the paths that can run up
 * a bill today, and how far model costs in the margin window went past what
 * payers fund (null when they did not, or the window could not be read).
 */
export function spendAlarm(s: SpendSafety, funded: Funded | null): { open: SpendPathId[]; overMicro: number | null } {
  const open = s.paths.filter((p) => p.verdict === "capped").map((p) => p.id);
  const over = funded ? funded.spentMicro - funded.fundedMicro : 0;
  return { open, overMicro: over > 0 ? over : null };
}
