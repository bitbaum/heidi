/**
 * A subscription invoice Stripe gave back (`charge.refunded`).
 *
 * Until 2026-12-31 nothing read that event: a refunded payment kept its plan to
 * the end of the period and stayed in `revenue_ledger` as revenue, so the money
 * page counted francs that had been returned and the person's AI allowance was
 * still a share of them. `orangecat-refund.ts` does this for a purchase the
 * owner marks by hand; this is the same correction, heard from Stripe.
 *
 * FULL refunds only. A partial refund is the owner settling something with a
 * customer who keeps the plan; taking the plan away for it would be wrong, and
 * what part of the period it stood for is not Stripe's to say.
 */
import { and, eq, isNull } from "drizzle-orm";
import { db } from "../db/index.ts";
import { entitlements, paySubscriptions, revenueLedger } from "../db/schema.ts";
import { STRIPE_REFUND_EVENT } from "./stripe-setup.ts";

/** How close an entitlement's end must be to a period's end to be that period's. */
const SAME_MS = 24 * 60 * 60_000;

/** The invoice a verified Stripe event says was refunded in full, or null: another event, a partial refund, a charge without an invoice. */
export function readStripeRefund(raw: string): { invoiceId: string } | null {
  let event: unknown;
  try {
    event = JSON.parse(raw);
  } catch {
    return null;
  }
  const e = event as { type?: unknown; data?: { object?: { refunded?: unknown; invoice?: unknown } } } | null;
  if (!e || e.type !== STRIPE_REFUND_EVENT) return null;
  const charge = e.data?.object;
  if (!charge || charge.refunded !== true) return null;
  // Expanded or not: Stripe sends the id, or the invoice object with one.
  const invoice = typeof charge.invoice === "string" ? charge.invoice : (charge.invoice as { id?: unknown } | null)?.id;
  return typeof invoice === "string" && invoice ? { invoiceId: invoice } : null;
}

/**
 * When the plan ends once this payment is given back, or null to leave it.
 *
 * The plan is left alone when it runs past the refunded period: that time came
 * from somewhere else (a pass, a later invoice) and was paid for. Otherwise it
 * ends now, or at the period's start if that is still ahead.
 */
export function endAfterRefund(expiresAt: Date, paid: { from: Date; until: Date }, now: Date): Date | null {
  if (expiresAt.getTime() > paid.until.getTime() + SAME_MS) return null;
  const end = new Date(Math.max(now.getTime(), paid.from.getTime()));
  return end.getTime() < expiresAt.getTime() ? end : null;
}

export type StripeRefundOutcome = "refunded" | "duplicate" | "not-found";

/** Mark the invoice as given back, once, and end the time it bought. */
export async function refundStripeInvoice(invoiceId: string, database: typeof db = db, now: Date = new Date()): Promise<StripeRefundOutcome> {
  const id = `stripe:${invoiceId}`;
  return database.transaction(async (tx): Promise<StripeRefundOutcome> => {
    const [payment] = await tx.select().from(revenueLedger).where(and(eq(revenueLedger.id, id), eq(revenueLedger.source, "stripe-invoice")));
    if (!payment) return "not-found";
    // The person may not have been known when the invoice was recorded (`recordInvoice`): the subscription finds them.
    const [holder] =
      payment.actorId || !payment.subscriptionId
        ? []
        : await tx.select({ actorId: paySubscriptions.actorId }).from(paySubscriptions).where(eq(paySubscriptions.subscriptionId, payment.subscriptionId));
    const actorId = payment.actorId ?? holder?.actorId ?? null;
    // The entitlement first, the lock a purchase takes too: a payment and a refund wait for each other.
    const [current] = actorId ? await tx.select().from(entitlements).where(eq(entitlements.actorId, actorId)).for("update") : [];
    const [marked] = await tx
      .update(revenueLedger)
      .set({ refundedAt: now })
      .where(and(eq(revenueLedger.id, id), isNull(revenueLedger.refundedAt)))
      .returning({ id: revenueLedger.id });
    if (!marked) return "duplicate";
    if (!actorId || !current) return "refunded";
    const end = endAfterRefund(current.expiresAt, { from: payment.coversFrom, until: payment.coversUntil }, now);
    if (end) await tx.update(entitlements).set({ expiresAt: end, updatedAt: now }).where(eq(entitlements.actorId, actorId));
    return "refunded";
  });
}

/**
 * Was the period that ends at `until` given back? `store()` in `plus.ts` only
 * ever moves a plan's end later, so without this the next event of the same
 * subscription (Stripe sends several per period) would hand the refunded time
 * straight back.
 */
export async function periodRefunded(subscriptionId: string, until: Date, database: { select: (typeof db)["select"] } = db): Promise<boolean> {
  const rows = await database
    .select({ until: revenueLedger.coversUntil, refundedAt: revenueLedger.refundedAt })
    .from(revenueLedger)
    .where(and(eq(revenueLedger.subscriptionId, subscriptionId), eq(revenueLedger.source, "stripe-invoice")));
  return rows.some((r) => r.refundedAt !== null && Math.abs(r.until.getTime() - until.getTime()) <= SAME_MS);
}
