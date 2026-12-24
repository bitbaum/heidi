import { appPaidCaps, fleetPaidCaps, paidDisabled, paidOptedIn, type SpendCaps } from "@bitbaum/ai-kit";
import {
  fundedBudget as fundedBudgetOf,
  spendAlarm,
  spendSafety as judge,
  type Funded,
  type SpendPath as PackagePath,
  type SpendPathSpec,
  type SpendSafety as PackageSafety,
  type SpendVerdict,
  type Switch,
} from "@bitbaum/adminkit/spend";

/**
 * CAN ANYTHING COST THE OWNER MONEY TODAY? (`/manage/money/safety`)
 *
 * Every way this deployment can run up a bill, read from the running
 * server's settings, with a verdict per way. Names, never values: a line
 * says whether a setting is there, never what it holds. The judging is
 * `@bitbaum/adminkit/spend`'s; what is Heidi's is the list of ways below.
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

export type { Funded, SpendVerdict, Switch };
export { spendAlarm };

export type SpendPathId = "models" | "fallback" | "pass-route" | "voice" | "groq" | "mail" | "own-key" | "stripe";

export type SpendPath = PackagePath<SpendPathId>;

/** `caps`: Heidi's and the fleet's daily paid allowance (UTC day). */
export type SpendSafety = PackageSafety<SpendPathId, { heidi: SpendCaps; fleet: SpendCaps }>;

const APP = "HEIDI";

export const HEIDI_SPEND_PATHS = [
  { id: "models", kind: "paid", models: ["HEIDI_PASS_MODELS", "HEIDI_MAX_MODELS"], key: "OPENROUTER_API_KEY" },
  { id: "fallback", kind: "paid", models: ["HEIDI_FALLBACK_MODELS"], key: "OPENROUTER_API_KEY" },
  { id: "pass-route", kind: "account-pattern", pattern: /^HEIDI_PASS_[A-Z0-9_]+_API_KEY$/, placeholder: "HEIDI_PASS_GROQ_API_KEY" },
  { id: "voice", kind: "paid-key", key: "GEMINI_API_KEY" },
  { id: "groq", kind: "account", keys: ["GROQ_API_KEY"] },
  { id: "mail", kind: "account", keys: ["RESEND_API_KEY"] },
  { id: "own-key", kind: "never" },
  { id: "stripe", kind: "payments", key: "STRIPE_SECRET_KEY" },
] as const satisfies readonly SpendPathSpec<SpendPathId>[];

export function spendSafety(env: Env): SpendSafety {
  return judge(env, {
    gate: { killSwitch: paidDisabled(env), optedIn: paidOptedIn(APP, env), killSwitchName: "AI_PAID_DISABLED=0", optInName: "HEIDI_AI_PAID_OK=1" },
    caps: { heidi: appPaidCaps(APP, env), fleet: fleetPaidCaps(env) },
    paths: HEIDI_SPEND_PATHS,
  });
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
export function fundedBudget(people: readonly { tier: string | null; revenueMicro: number; costMicro: number }[], capOf: (tier: "plus" | "max", paidMicro: number) => number): Funded {
  // A free account's models run on the owner's loss budget (`spend/policy.ts`), which has its own ceiling.
  return fundedBudgetOf(people.filter((p) => p.tier !== "free"), capOf, (tier) => (tier === "max" ? "max" : "plus"));
}
