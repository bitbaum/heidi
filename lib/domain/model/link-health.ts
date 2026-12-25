import { planTurn, type Link } from "@bitbaum/ai-kit";
import { isWeakFallback } from "./stats.ts";
import { turnMemory } from "./turn-memory.ts";

/**
 * Which links of the free chain are worth asking FIRST.
 *
 * The order itself is `@bitbaum/ai-kit`'s `planTurn` (it began here, DHE-19:
 * a turn that reached the one link that worked had already spent 25-89 s on
 * the ones that did not). What stays here is what only Heidi knows: which
 * model is never asked, and which one is the weak router asked last.
 */

/**
 * Links that must never be asked, by model id.
 *
 * `nvidia/nemotron-3-super-120b-a12b:free` answers 404 «This model is
 * unavailable for free. The paid version is available…» (journal 2026-12-05
 * 01:55). Its paid twin is NOT a replacement here: this chain is free only.
 */
export const DROPPED_MODELS: readonly string[] = ["nvidia/nemotron-3-super-120b-a12b:free"];

export const isDropped = (model: string): boolean => DROPPED_MODELS.includes(model);

/** The links to try this turn, in order (`planTurn`): dropped models never, the weak router last. */
export function plan(chain: readonly Link[], opts: { now?: number; pin?: string; standing?: (model: string) => number } = {}): Link[] {
  return planTurn(
    chain.filter((l) => !isDropped(l.model)),
    turnMemory,
    { ...opts, lastResort: (l) => isWeakFallback(l.model) },
  );
}

/** For tests. */
export function resetLinkHealth(): void {
  turnMemory.reset();
}
