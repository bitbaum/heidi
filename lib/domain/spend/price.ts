import { PRICE_LIST, priceOf } from "@bitbaum/ai-kit";
import { MICRO_PER_FRANC } from "../../config/spend.ts";

/**
 * WHAT ONE MODEL CALL COSTS HEIDI, in millionths of a franc.
 *
 * WHICH CALLS COST ANYTHING. A call bills Heidi when its provider is a paid
 * one (`@bitbaum/ai-kit` marks the call `paid`: the pass and Max rows on
 * OpenRouter, `pass-model.ts`) or when it ran on a pass holder's own vendor
 * key (`groq-pass`, …: `HEIDI_PASS_<VENDOR>_API_KEY`, which exists for the
 * day that key is a paid one, `chain.ts`). Everything else is the free tier
 * or a learner's own key, and costs Heidi nothing.
 *
 * THE PRICE, in this order:
 *
 *   1. `HEIDI_METER_USD_PER_M`: the owner's own table, for the models this
 *      deployment pays for: `model=in/out` pairs, dollars per million tokens,
 *      separated by commas (`vendor/model-a=0.15/0.6,vendor/model-b=1/4`).
 *   2. `@bitbaum/ai-kit`'s `PRICE_LIST`: each row read from the vendor's own
 *      page, with the day it was read.
 *   3. NEITHER KNOWS THE MODEL: the dearest input price and the dearest
 *      output price in that list. A model nobody priced is counted as the most
 *      expensive one anybody did, never as free: the cap may then bite early,
 *      it cannot bite late.
 *
 * DOLLARS TO FRANCS is `HEIDI_USD_CHF` (francs for one dollar). Unset, a
 * dollar is counted as one whole franc. That is not a market rate and is not
 * meant as one: it is the owner's number to set, and until it is set the
 * meter does not guess one.
 *
 * TOKENS. The vendor's own count, from the answer (`UsageEvent.inputTokens`,
 * `outputTokens`). A call that reported none is counted at the most that
 * call could have used (`fallback`).
 */
type Env = Record<string, string | undefined>;

export type Rate = { input: number; output: number };
export type Tokens = { input: number; output: number };

/** `groq-pass` is Groq, `openrouter-max` and `openrouter-paid` are OpenRouter: the vendor a provider id stands for. */
const vendorOf = (provider: string) => provider.replace(/-(?:pass|max|paid)$/, "");

/** Does a call on this provider bill Heidi: marked paid, or made on a pass holder's own vendor key. */
export function billable(call: { provider: string; paid: boolean; byok?: boolean }): boolean {
  if (call.byok) return false;
  return call.paid || /-pass$/.test(call.provider);
}

/** Does a link of a chain bill Heidi when it answers (the same rule, before the call). */
export function billableLink(link: { provider: object }): boolean {
  const provider = link.provider as { id?: unknown; paid?: unknown; byok?: unknown };
  return billable({ provider: typeof provider.id === "string" ? provider.id : "", paid: provider.paid === true, byok: provider.byok === true });
}

function ownRates(env: Env): Map<string, Rate> {
  const rates = new Map<string, Rate>();
  for (const pair of (env.HEIDI_METER_USD_PER_M ?? "").split(",")) {
    const match = pair.trim().match(/^(.+)=(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
    if (match) rates.set(match[1]!.trim(), { input: Number(match[2]), output: Number(match[3]) });
  }
  return rates;
}

/** The dearest input and the dearest output anybody priced: what an unpriced model is counted at. */
export const DEAREST: Rate = {
  input: Math.max(...PRICE_LIST.map((p) => p.input)),
  output: Math.max(...PRICE_LIST.map((p) => p.output)),
};

/** Dollars per million tokens for this model on this provider. Never null: see rule 3 above. */
export function rateOf(provider: string, model: string, env: Env = process.env): Rate {
  const own = ownRates(env).get(model);
  if (own) return own;
  const bare = model.includes("/") ? model.slice(model.lastIndexOf("/") + 1) : model;
  // On a router the vendor is the model's own prefix (`vendor/model`), not the router.
  const prefix = model.includes("/") ? model.slice(0, model.indexOf("/")).replace(/^x-ai$/, "xai") : null;
  const listed = priceOf(vendorOf(provider), model) ?? (prefix ? priceOf(prefix, model) : null) ?? PRICE_LIST.find((p) => p.model === bare) ?? null;
  return listed ? { input: listed.input, output: listed.output } : DEAREST;
}

/** Francs for one dollar (`HEIDI_USD_CHF`); 1 when unset or not a positive number. */
export function usdToChf(env: Env = process.env): number {
  const value = Number(env.HEIDI_USD_CHF?.trim());
  return Number.isFinite(value) && value > 0 ? value : 1;
}

/** What these tokens cost at this rate, in millionths of a franc, rounded UP: a fraction is never dropped. */
export function microOf(rate: Rate, tokens: Tokens, env: Env = process.env): number {
  const usd = (Math.max(0, tokens.input) * rate.input + Math.max(0, tokens.output) * rate.output) / 1_000_000;
  return Math.ceil(usd * usdToChf(env) * MICRO_PER_FRANC);
}

/**
 * What these tokens cost at this rate in millionths of a DOLLAR, rounded up:
 * the currency a reader's own vendor bills them in (`own-key.ts`).
 */
export function microUsdOf(rate: Rate, tokens: Tokens): number {
  return Math.ceil(Math.max(0, tokens.input) * rate.input + Math.max(0, tokens.output) * rate.output);
}

/** One finished call as the usage log reports it (`@bitbaum/ai-kit` `UsageEvent`), narrowed to what is priced. */
export type PricedCall = { provider: string; model: string; paid: boolean; byok?: boolean; inputTokens?: number | undefined; outputTokens?: number | undefined };

/** The cost of one served call; 0 for a call that does not bill Heidi. `fallback`: the most it can have used, for a call that reported no tokens. */
export function costMicro(call: PricedCall, fallback: Tokens, env: Env = process.env): number {
  if (!billable(call)) return 0;
  const counted = typeof call.inputTokens === "number" && typeof call.outputTokens === "number";
  const tokens = counted ? { input: call.inputTokens as number, output: call.outputTokens as number } : fallback;
  return microOf(rateOf(call.provider, call.model, env), tokens, env);
}

/**
 * THE HOLD: the most a piece of work can cost on this chain, reserved before
 * it runs. The dearest billed link of the chain, at the most tokens one call
 * can use, times the most calls the work makes. 0 when no link of the chain
 * bills Heidi: then there is nothing to reserve and nothing to count.
 */
export function holdMicro(chain: readonly { model: string; provider: object }[], budget: { tokens: Tokens; calls: number }, env: Env = process.env): number {
  let dearest = 0;
  for (const link of chain) {
    if (!billableLink(link)) continue;
    const id = (link.provider as { id?: unknown }).id;
    dearest = Math.max(dearest, microOf(rateOf(typeof id === "string" ? id : "", link.model, env), budget.tokens, env));
  }
  return dearest * budget.calls;
}
