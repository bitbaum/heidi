import type { UsageOutcome } from "@bitbaum/ai-kit";
import type { Run } from "../../db/run.ts";
import { appRun } from "./app-run.ts";

/**
 * WHICH MODEL ACTUALLY ANSWERED, a day at a time (`ai_model_days`).
 *
 * Every model call walks a chain: the first link is the model the feature
 * wants, the later ones are there for when it is busy, out of its daily
 * allowance or refused by the spend rules. How often a feature is answered
 * by a later link is the fallback rate, and nothing recorded it: `/models`
 * counts per process and forgets on every deploy, `ai_usage` has no model.
 *
 * HOW A FALLBACK IS SEEN. ai-kit reports every link it tries, in order: a
 * `failed` or `refused` link, then the next, until one is `served`. A served
 * call that came after a failed or refused link of the same walk was not
 * served by the chain's first link. `walkStep` keeps that one bit between
 * events. A link skipped without a report (no key configured on this
 * deployment, a vendor already condemned in this walk) is not part of the
 * chain this deployment can start with, so it does not count as a fallback.
 *
 * Counted per use (`spend/usage.ts` opens one tally per recorded use) and
 * written once when the use ends: one upsert per model the use touched.
 * `calls = served_first + fell_back`, always.
 *
 * A model id, a feature, a tier and counts. Nobody's: nothing here is erased
 * with an account.
 */

export type ModelCount = { calls: number; servedFirst: number; fellBack: number };
export type ModelTally = Map<string, ModelCount>;

/** What one walk remembers between ai-kit's reports: whether a link before this one failed or was refused. */
export type WalkState = { afterFailure: boolean };

export const FRESH_WALK: WalkState = { afterFailure: false };

/**
 * One reported link, into the tally. Pure apart from the tally and state it
 * is handed. A served call closes its walk, so the next call starts fresh.
 */
export function walkStep(state: WalkState, tally: ModelTally, event: { outcome: UsageOutcome; model: string }): WalkState {
  if (event.outcome !== "served") return { afterFailure: true };
  const row = tally.get(event.model) ?? { calls: 0, servedFirst: 0, fellBack: 0 };
  tally.set(event.model, {
    calls: row.calls + 1,
    servedFirst: row.servedFirst + (state.afterFailure ? 0 : 1),
    fellBack: row.fellBack + (state.afterFailure ? 1 : 0),
  });
  return FRESH_WALK;
}

const ADD = `
  insert into ai_model_days (day, feature, tier, model, calls, served_first, fell_back) values ($1, $2, $3, $4, $5, $6, $7)
  on conflict (day, feature, tier, model) do update set
    calls = ai_model_days.calls + excluded.calls,
    served_first = ai_model_days.served_first + excluded.served_first,
    fell_back = ai_model_days.fell_back + excluded.fell_back`;

export type ModelDaysDeps = { run?: Run };

/** Write a use's tally. Never throws: a lost row is an analytics gap, never a failed answer. */
export async function recordModelDays(day: string, feature: string, tier: string, tally: ModelTally, deps: ModelDaysDeps = {}): Promise<void> {
  if (tally.size === 0) return;
  try {
    const run = deps.run ?? (await appRun());
    if (!run) return;
    for (const [model, c] of tally) await run(ADD, [day, feature, tier, model, c.calls, c.servedFirst, c.fellBack]);
  } catch (error) {
    console.error("[heidi/model-days] a model's day could not be written", { feature, error: (error as Error).name });
  }
}
