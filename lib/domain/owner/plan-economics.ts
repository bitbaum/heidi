import type { Run } from "../../db/run.ts";
import type { Cost } from "../../kits/metrics/types.ts";
import { planEconomics, type PlanEconomics } from "../../kits/metrics/plan-economics.ts";
import { costFacts, entries } from "./costs.ts";
import { marginReport, type PersonLine } from "./margin.ts";

/**
 * HEIDI'S ADAPTER for the per-plan usage economics (AI06, the kit's
 * `plan-economics.ts`), over the margin's thirty days:
 *
 *   - people: everybody with revenue or a billed model call in the window
 *     (`marginReport` `all`), on the tier the ledger recorded (Plus when none);
 *   - model cost: the spend ledger, Heidi's francs only, as the meter priced it;
 *   - payment fees: what the owner entered as `cogs.payments` on
 *     `/manage/money/costs`, for the periods inside the window. Never
 *     entered: not connected, and no contribution is shown;
 *   - support: Heidi keeps no support cost, so it is not connected.
 *
 * Amounts in millionths of a franc, like the margin.
 */
const MICRO_PER_RAPPEN = 10_000;

export function feesIn(costs: readonly Cost[], since: Date, now: Date): number | undefined {
  const fees = costs.filter((c) => c.category === "cogs.payments");
  if (!fees.length) return undefined;
  return fees.filter((c) => c.at > since && c.at <= now).reduce((s, c) => s + c.amount * MICRO_PER_RAPPEN, 0);
}

export function usesOf(all: readonly PersonLine[]) {
  return all.map((p) => ({ plan: p.tier === "max" ? "max" : "plus", revenue: p.revenueMicro, modelCost: p.costMicro }));
}

export async function heidiPlanEconomics(run: Run, now: Date = new Date(), env: Record<string, string | undefined> = process.env): Promise<PlanEconomics[]> {
  const [margin, list] = await Promise.all([marginReport(run, now, env), entries(run)]);
  const { costs } = costFacts(list, now);
  return planEconomics(usesOf(margin.all), { paymentFees: feesIn(costs, new Date(margin.since), now) });
}
