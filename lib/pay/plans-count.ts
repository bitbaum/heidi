import { countFunnel } from "../domain/metrics/funnel.ts";
import { ACTIVE_COURSE } from "../course/registry.ts";
import { tierOfPlan } from "./tier.ts";

/**
 * The two funnel steps of the plans page's path that only the server can
 * see (`domain/metrics/funnel.ts`): a checkout was started (`checkout_start`)
 * and a pass was paid (`paid`). The audience is the pass being bought and
 * the course is the one a checkout sells (`store.ts`), so checkouts and
 * payments of one pass divide. The browser's steps (the page shown, a
 * sign-up form shown) come through `/api/funnel`.
 *
 * A count, no account and no address. One that could not be written is one
 * short and must never fail a payment (`countFunnel` never throws).
 */
const FUNNEL_STEP = { checkout: "checkout_start", paid: "paid" } as const;

export async function countPlans(step: "checkout" | "paid", planId: string, count: typeof countFunnel = countFunnel): Promise<void> {
  await count(FUNNEL_STEP[step], ACTIVE_COURSE.id, tierOfPlan(planId)).catch(() => undefined);
}
