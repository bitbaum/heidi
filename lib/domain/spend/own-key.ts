import { createHash } from "node:crypto";
import type { ByokConfig } from "../model/byok.ts";
import { microUsdOf, rateOf, type Tokens } from "./price.ts";

/**
 * A READER'S OWN KEY NEVER SPENDS MORE THAN THEY SAID IT MAY.
 *
 * A brought key bills the reader's own vendor account, not Heidi. Heidi
 * cannot see that bill, so it keeps its own count, the same way it counts
 * its own francs (`meter.ts`, reserve then settle):
 *
 *   1. Before a call: the most this piece of work can cost on that model
 *      (`BUDGETS` in `gate.ts`, at the model's price per token) is held
 *      against the reader's limit for the last thirty days.
 *   2. It does not fit: the key is NOT used. The work runs on what the reader
 *      would have had without a key, and the answer says so, with the limit
 *      and when room comes back.
 *   3. After: the hold becomes what the vendor reported the call used, priced
 *      at the vendor's list price (`price.ts`). A model nobody priced is
 *      counted at the dearest price on the list, so the count can only run
 *      ahead of the real bill, never behind it.
 *
 * THE LIMIT is the reader's, set beside their key (`capUsd`, dollars per
 * thirty days, `byok.ts`), with a default so that nobody who never opened
 * the setting can be surprised. It is a promise Heidi keeps about Heidi's
 * calls only: the vendor's own spending limit is the one that holds for
 * everything else on that key, and the setting links to it.
 *
 * WHICH ROWS. `spend_ledger` with `payer = 'own-key'`, amounts in millionths
 * of a dollar, `actor_id = key:<hash>`. The key itself is never stored; the
 * hash is one-way, and only lets two requests with the same key share one
 * count.
 */

import { DEFAULT_OWN_CAP_USD } from "./own-key-limits.ts";

export { DEFAULT_OWN_CAP_USD, OWN_CAP_RANGE_USD } from "./own-key-limits.ts";

export const MICRO_PER_DOLLAR = 1_000_000;

/** The ledger's name for a key: one-way, so the key cannot be read back from it. */
export function ownKeyId(key: string): string {
  return `key:${createHash("sha256").update(key.trim()).digest("hex").slice(0, 32)}`;
}

/** The reader's limit in millionths of a dollar. */
export function ownCapMicro(config: Pick<ByokConfig, "capUsd">): number {
  return Math.round((config.capUsd ?? DEFAULT_OWN_CAP_USD) * MICRO_PER_DOLLAR);
}

/** The most one piece of work can cost on this model, in millionths of a dollar. */
export function ownHoldMicro(config: Pick<ByokConfig, "provider" | "model">, budget: { tokens: Tokens; calls: number }, env?: Record<string, string | undefined>): number {
  return microUsdOf(rateOf(config.provider, config.model, env), budget.tokens) * budget.calls;
}

/** What one finished call on the reader's key cost, in millionths of a dollar. */
export function ownCostMicro(
  call: { provider: string; model: string; inputTokens?: number | undefined; outputTokens?: number | undefined },
  fallback: Tokens,
  env?: Record<string, string | undefined>,
): number {
  const counted = typeof call.inputTokens === "number" && typeof call.outputTokens === "number";
  const tokens = counted ? { input: call.inputTokens as number, output: call.outputTokens as number } : fallback;
  return microUsdOf(rateOf(call.provider, call.model, env), tokens);
}
