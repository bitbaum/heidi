import { and, asc, eq, isNull } from "drizzle-orm";
import { isSubscriptionPlan, type SubscriptionPlanId } from "../config/payments.ts";
import { db } from "../db/index.ts";
import { entitlements, revenueLedger } from "../db/schema.ts";
import { afterPurchase, planLasts, worthIn, type Held, type Worth } from "./orangecat-plans.ts";
import { tierOfPlan } from "./tier.ts";

/**
 * A plan's money was given back: the plan ends with it.
 *
 * THE MONEY moves outside, from the seller's own wallet or TWINT: nobody holds
 * it in between, so nothing here can send it. The owner sends it, then says so
 * (Money → «Käufe»).
 *
 * THE RULE: as if that purchase had never been made. What the person holds is
 * worked out again from the purchases that remain, in the order they were
 * bought, with the arithmetic that started them (`afterPurchase`). So a second
 * month stays when the first is given back, and a Plus that a Max had taken in
 * is a Plus again, for the days it was paid for.
 *
 * TIME FROM ELSEWHERE (a code, a gift, a subscription) is not in these
 * purchases: it is what is held beyond them, and it is kept.
 */
export type Bought = { id: string; plan: SubscriptionPlanId; at: Date };
type Covers = { id: string; from: Date; until: Date };
export type AfterRefund = { planId: string; expiresAt: Date; covers: Covers[] };

/** Under this, what is held and what was bought are the same: clocks, not days. */
const SAME_MS = 60_000;

function replay(list: readonly Bought[], worth: Worth): { held: Held; covers: Covers[] } {
  let held: Held = null;
  const covers: Covers[] = [];
  for (const { id, plan, at } of list) {
    const before: Held = held;
    const next = afterPurchase(before, plan, planLasts(plan), at, worth);
    covers.push({ id, from: next.from, until: next.expiresAt });
    held = next;
  }
  return { held, covers };
}

export function afterRefund(current: NonNullable<Held>, bought: readonly Bought[], refunded: string, now: Date, worth: Worth): AfterRefund | null {
  const gone = bought.find((b) => b.id === refunded);
  if (!gone) return null;
  const all = replay(bought, worth).held!;
  const { held: rest, covers } = replay(bought.filter((b) => b.id !== refunded), worth);
  const more = current.expiresAt.getTime() - all.expiresAt.getTime();
  const beyond = more > SAME_MS ? more : 0;

  // What still runs says the tier. Nothing but time from elsewhere: that is Plus, unless Max itself came from there.
  const running = rest && rest.expiresAt.getTime() > now.getTime() ? rest : null;
  const was = tierOfPlan(current.planId);
  const tier = was !== tierOfPlan(all.planId) ? was : running ? tierOfPlan(running.planId) : "plus";
  const kept = was === tier ? beyond : beyond * (was === "max" ? worth("max") / worth("plus") : worth("plus") / worth("max"));

  const base = Math.max(rest?.expiresAt.getTime() ?? 0, gone.at.getTime());
  return {
    planId: running && tierOfPlan(running.planId) === tier ? running.planId : was === tier ? current.planId : "month",
    expiresAt: new Date(base + kept),
    covers: covers
      .filter((c) => bought.findIndex((b) => b.id === c.id) > bought.indexOf(gone))
      .map((c) => ({ ...c, from: new Date(c.from.getTime() + (c.from.getTime() > gone.at.getTime() ? kept : 0)), until: new Date(c.until.getTime() + kept) })),
  };
}

export type RefundOutcome = "refunded" | "not-found";

/** Mark one payment as given back, once, and set what the person holds without it. */
export async function refundPlan(id: string, env: Record<string, string | undefined>, database: typeof db = db, now: Date = new Date()): Promise<RefundOutcome> {
  return database.transaction(async (tx): Promise<RefundOutcome> => {
    const [payment] = await tx.select().from(revenueLedger).where(and(eq(revenueLedger.id, id), eq(revenueLedger.source, "pass")));
    if (!payment) return "not-found";
    // The entitlement first, the lock a receipt takes too (`settleReceipt`): a purchase and a refund wait for each other.
    const [current] = payment.actorId ? await tx.select().from(entitlements).where(eq(entitlements.actorId, payment.actorId)).for("update") : [];
    const [marked] = await tx
      .update(revenueLedger)
      .set({ refundedAt: now })
      .where(and(eq(revenueLedger.id, id), isNull(revenueLedger.refundedAt)))
      .returning({ id: revenueLedger.id });
    if (!marked) return "not-found";
    // The account is gone, or holds nothing: only the money is left to correct.
    if (!payment.actorId || !current) return "refunded";

    const rows = await tx
      .select()
      .from(revenueLedger)
      .where(and(eq(revenueLedger.actorId, payment.actorId), eq(revenueLedger.source, "pass"), isNull(revenueLedger.refundedAt)))
      .orderBy(asc(revenueLedger.createdAt));
    const bought = [...rows, payment]
      .flatMap((r) => (r.planId && isSubscriptionPlan(r.planId) ? [{ id: r.id, plan: r.planId, at: r.createdAt }] : []))
      .sort((a, b) => a.at.getTime() - b.at.getTime());
    const next = afterRefund(current, bought, id, now, worthIn(env));
    if (!next) return "refunded";
    await tx.update(entitlements).set({ planId: next.planId, expiresAt: next.expiresAt, updatedAt: now }).where(eq(entitlements.actorId, payment.actorId));
    // What was bought after it begins earlier now: its AI allowance moves with it (`revenue.ts`).
    for (const c of next.covers) await tx.update(revenueLedger).set({ coversFrom: c.from, coversUntil: c.until }).where(eq(revenueLedger.id, c.id));
    return "refunded";
  });
}
