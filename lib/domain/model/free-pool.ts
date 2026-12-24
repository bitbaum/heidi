import { linkId, type Link } from "@bitbaum/ai-kit";

/**
 * OpenRouter's free models are ONE allowance: a number of REQUESTS a day (50,
 * or 1,000 on an account that has bought credits) for the whole account, over
 * all `:free` models and every product that holds the key. A REFUSED request
 * counts too (openrouter.ai/pricing, read 2026-12-24).
 *
 * WHY THIS FILE. The chat asked a full chain again on every message, because
 * a refusal is fast and, at Groq, free. Here each refusal took one of the 50:
 * four models, twice a turn, so a few messages on a full day used up the next
 * answers of everybody (live 2026-12-24). So:
 *
 *  - once the vendor says the day is spent, no free model there is asked
 *    until the day turns (`poolSpent`);
 *  - a free model that is busy is never asked «just in case» while it cools
 *    (`link-health.plan`).
 *
 * On `globalThis` for the reason `cooldown.ts` is.
 */
const KEY = Symbol.for("heidi.free-pool");
const state: { until: number } = ((globalThis as Record<symbol, { until: number } | undefined>)[KEY] ??= { until: 0 });

/** A free model of OpenRouter: asking it costs one of the day's requests, answered or not. */
export function countsRequests(link: Link): boolean {
  return link.provider.id === "openrouter" && (link.model.endsWith(":free") || linkId(link) === "openrouter/openrouter/free");
}

/** Next UTC midnight, when the allowance is new. */
const nextDay = (now: number): number => {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
};

/** Read a refusal: «Rate limit exceeded: free-models-per-day» is the whole account's day, not one model's minute. */
export function learnPool(link: Link, message: string, now = Date.now()): boolean {
  if (!countsRequests(link) || !/free-models-per-day|free model requests per day/i.test(message)) return false;
  state.until = nextDay(now);
  return true;
}

/** The day's free requests are gone. */
export const poolSpent = (now = Date.now()): boolean => state.until > now;

/** The chain without the links whose allowance is gone for today. */
export function withoutSpentPool<L extends Link>(chain: readonly L[], now = Date.now()): L[] {
  return poolSpent(now) ? chain.filter((link) => !countsRequests(link)) : [...chain];
}

/** For tests. */
export function resetPool(): void {
  state.until = 0;
}
