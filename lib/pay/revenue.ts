import { and, eq, gt, isNotNull, isNull, or } from "drizzle-orm";
import type { SubscriptionEvent } from "@bitbaum/paykit/checkout";
import { chfPrice, isSubscriptionPlan, passDays } from "../config/payments.ts";
import { MICRO_PER_FRANC } from "../config/spend.ts";
import { db } from "../db/index.ts";
import { passCodes, payCheckouts, paySubscriptions, revenueLedger } from "../db/schema.ts";

/**
 * WHAT A PERSON ACTUALLY PAID, spread over the days it pays for.
 *
 * WHY. Heidi must never spend more on somebody's model calls than they pay
 * (owner, 2026-12-14). The franc cap is therefore a share of what THIS person
 * paid (`lib/domain/spend/cap.ts`), not a constant per plan: an intro month
 * at CHF 8 buys less than a full one at CHF 15, a year paid at once is spread
 * over its 365 days, and days nobody paid for (an invite, a code the owner
 * issued) buy no billed model at all.
 *
 * THREE SOURCES, read together:
 *
 *   1. Subscription invoices (`revenue_ledger`, written by `recordInvoice`
 *      from Stripe's `invoice.paid`): the amount, and the period it pays for.
 *      Matched to the person directly or through their subscription, since an
 *      invoice can arrive before the checkout that names the person.
 *   2. One-time passes the person bought for themselves (`pay_checkouts`,
 *      settled, `kind = self`, not a subscription plan): the amount over the
 *      pass's days from the day it settled.
 *   3. A gift they redeemed (`pass_codes`, `source = gift`): the buyer's
 *      payment over the gift's days from the day it was redeemed.
 *
 * MONEY. Francs only. A pass paid in sats counts at its listed franc price
 * when one is set (`chfPrice`), else as nothing: an amount Heidi cannot put
 * in francs is never guessed upward. Amounts are what the provider reported
 * (VAT included where VAT was charged: Heidi is not registered today, see
 * `lib/config/spend.ts`).
 */

const DAY_MS = 86_400_000;
/** Millionths of a franc in one rappen. */
const MICRO_PER_RAPPEN = MICRO_PER_FRANC / 100;

export type Payment = { amountRappen: number; from: Date; until: Date };

/** What one payment brings in per thirty days while it runs, in millionths of a franc. Never more than the payment itself. */
export function per30Micro(payment: Payment): number {
  const days = Math.max(1, (payment.until.getTime() - payment.from.getTime()) / DAY_MS);
  return Math.floor(payment.amountRappen * MICRO_PER_RAPPEN * Math.min(1, 30 / days));
}

/** A franc amount in rappen for a checkout: francs as paid, sats at the plan's listed franc price, otherwise nothing. */
function rappenOf(row: { amount: number; currency: string; planId: string }, env: Record<string, string | undefined>): number {
  if (row.currency.toUpperCase() === "CHF") return row.amount;
  return chfPrice(row.planId, env) ?? 0;
}

/** Every payment that covers `now` for this person. */
export async function paymentsNow(actorId: string, now: Date = new Date(), database: typeof db = db, env: Record<string, string | undefined> = process.env): Promise<Payment[]> {
  const out: Payment[] = [];

  const invoices = await database
    .select({ amount: revenueLedger.amount, currency: revenueLedger.currency, from: revenueLedger.coversFrom, until: revenueLedger.coversUntil })
    .from(revenueLedger)
    .leftJoin(paySubscriptions, eq(paySubscriptions.subscriptionId, revenueLedger.subscriptionId))
    .where(and(or(eq(revenueLedger.actorId, actorId), eq(paySubscriptions.actorId, actorId)), gt(revenueLedger.coversUntil, now), isNull(revenueLedger.refundedAt)));
  for (const row of invoices) {
    if (row.currency.toUpperCase() !== "CHF") continue;
    if (new Date(row.from).getTime() > now.getTime()) continue;
    out.push({ amountRappen: Number(row.amount), from: new Date(row.from), until: new Date(row.until) });
  }

  const passes = await database
    .select({ amount: payCheckouts.amount, currency: payCheckouts.currency, planId: payCheckouts.planId, settledAt: payCheckouts.settledAt })
    .from(payCheckouts)
    .where(and(eq(payCheckouts.actorId, actorId), eq(payCheckouts.kind, "self"), isNotNull(payCheckouts.settledAt)));
  for (const row of passes) {
    if (isSubscriptionPlan(row.planId) || !row.settledAt) continue;
    const days = passDays(row.planId);
    if (!days) continue;
    const from = new Date(row.settledAt);
    const until = new Date(from.getTime() + days * DAY_MS);
    if (until.getTime() > now.getTime()) out.push({ amountRappen: rappenOf(row, env), from, until });
  }

  const gifts = await database
    .select({ redeemedAt: passCodes.redeemedAt, days: passCodes.days, amount: payCheckouts.amount, currency: payCheckouts.currency, planId: payCheckouts.planId })
    .from(passCodes)
    .innerJoin(payCheckouts, eq(payCheckouts.id, passCodes.checkoutId))
    .where(and(eq(passCodes.redeemedBy, actorId), eq(passCodes.source, "gift"), isNull(passCodes.refundedAt), isNotNull(payCheckouts.settledAt)));
  for (const row of gifts) {
    if (!row.redeemedAt) continue;
    const from = new Date(row.redeemedAt);
    const until = new Date(from.getTime() + row.days * DAY_MS);
    if (until.getTime() > now.getTime()) out.push({ amountRappen: rappenOf(row, env), from, until });
  }
  return out;
}

/** What this person pays per thirty days right now, in millionths of a franc. */
export async function paidPer30Micro(actorId: string, now: Date = new Date(), database: typeof db = db, env: Record<string, string | undefined> = process.env): Promise<number> {
  return (await paymentsNow(actorId, now, database, env)).reduce((sum, p) => sum + per30Micro(p), 0);
}

/**
 * Record a paid subscription invoice (`invoice.paid`), once: keyed by the
 * invoice id. The person may not be known yet; the subscription id finds
 * them later. An invoice without an amount or a period records nothing.
 */
export async function recordInvoice(event: SubscriptionEvent, database: typeof db = db): Promise<boolean> {
  if (event.type !== "invoice_paid" || !event.amount || !event.periodEnd) return false;
  const id = `stripe:${event.invoiceId ?? event.eventId ?? `${event.subscriptionId}:${event.periodEnd}`}`;
  const [known] = await database.select({ actorId: paySubscriptions.actorId, planId: paySubscriptions.planId }).from(paySubscriptions).where(eq(paySubscriptions.subscriptionId, event.subscriptionId));
  const until = new Date(event.periodEnd);
  const created = event.createdAt ? new Date(event.createdAt) : new Date();
  // The period it pays for ends at `periodEnd`; it starts when it was paid, and never after its own end.
  const from = created.getTime() < until.getTime() ? created : new Date(until.getTime() - 30 * DAY_MS);
  const inserted = await database
    .insert(revenueLedger)
    .values({
      id,
      actorId: known?.actorId ?? null,
      subscriptionId: event.subscriptionId,
      source: "stripe-invoice",
      planId: known?.planId ?? null,
      amount: event.amount.amount,
      currency: event.amount.currency.toUpperCase(),
      coversFrom: from,
      coversUntil: until,
    })
    .onConflictDoNothing()
    .returning({ id: revenueLedger.id });
  return inserted.length > 0;
}
