import { randomBytes } from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import type { SubscriptionPlan } from "@bitbaum/paykit/checkout";
import { payee, subscriptionPlans, tierPlans, type Interval, type SubscriptionPlanId, type SubscriptionTier } from "../config/payments.ts";
import { salesEnabled } from "../config/sales.ts";
import { ACTIVE_COURSE } from "../course/registry.ts";
import { db, dbConfigured } from "../db/index.ts";
import { entitlements, payCheckouts, payEvents, revenueLedger } from "../db/schema.ts";
import { coveredCourses, withCourses } from "./courses.ts";
import type { Receipt } from "./orangecat-receipt.ts";
import { countPlans } from "./plans-count.ts";
import { overlapFor } from "./plus.ts";
import type { CheckoutRow } from "./store.ts";
import { tierOfPlan } from "./tier.ts";

/**
 * Plus and Max, bought on OrangeCat.
 *
 * THE WAY. This app writes an order for the signed-in person (`pay_checkouts`)
 * and sends them to OrangeCat with its number. They pay there, however the
 * seller can be paid. OrangeCat sends the signed receipt back
 * (`orangecat-receipt.ts`), with the order's number on it, and the plan
 * starts for the account that made the order. The order is what ties the
 * payment to a person: it does not matter how they signed up here, or which
 * account they pay with there.
 *
 * PAID ONCE. Nothing on this way renews: a month is 30 days, a year 365.
 *
 * WHAT IT COSTS is the owner's price, the same as on every other way
 * (`subscriptionPlans`); OrangeCat asks for it (`priceList`).
 */
export const ORANGECAT_PLAN_PROVIDER = "orangecat-plan";

const DAYS: Record<Interval, number> = { month: 30, year: 365 };
const DAY_MS = 86_400_000;

type Env = Record<string, string | undefined>;

export const planLasts = (plan: string): number => DAYS[plan.endsWith("-year") ? "year" : "month"];

/**
 * Can this person buy a plan on OrangeCat now. The owner can before sales are
 * switched on: the first purchase is theirs, to see it work before anybody
 * else is asked for money.
 */
export function orangeCatOpen(env: Env, owner: boolean, database: boolean = dbConfigured()): boolean {
  return database && (salesEnabled(env) || owner) && subscriptionPlans(env).length > 0;
}

/** What OrangeCat charges, in francs: read by it before it shows a price. */
export function priceList(env: Env): { plan: string; days: number; price: number; currency: "CHF" }[] {
  return subscriptionPlans(env).map((plan) => ({ plan: plan.id, days: planLasts(plan.id), price: plan.price.amount / 100, currency: "CHF" }));
}

export type OrderResult = { ok: true; redirect: string } | { ok: false; status: 400 | 409; error: "unknown-plan" | "overlap" };

/** The order for this plan (the open one, or a new one) and the address on OrangeCat to pay it at. */
export async function orderOnOrangeCat(actorId: string, planId: SubscriptionPlanId, env: Env, database: typeof db = db): Promise<OrderResult> {
  const plan: SubscriptionPlan | undefined = subscriptionPlans(env).find((p) => p.id === planId);
  if (!plan) return { ok: false, status: 400, error: "unknown-plan" };
  // Stripe already charges this person for the same days.
  if ((await overlapFor(actorId, new Date(), database))?.kind === "subscription") return { ok: false, status: 409, error: "overlap" };

  const [open] = await database
    .select()
    .from(payCheckouts)
    .where(and(eq(payCheckouts.actorId, actorId), eq(payCheckouts.provider, ORANGECAT_PLAN_PROVIDER), eq(payCheckouts.planId, planId), isNull(payCheckouts.settledAt)))
    .orderBy(desc(payCheckouts.createdAt))
    .limit(1);
  if (open?.payUrl && open.amount === plan.price.amount) return { ok: true, redirect: open.payUrl };

  const id = `hp_${randomBytes(18).toString("base64url")}`;
  const payUrl = `${payee(env).baseUrl}/heidi-pass/${planId}?order=${id}`;
  await database.insert(payCheckouts).values({
    id,
    actorId,
    course: ACTIVE_COURSE.id,
    provider: ORANGECAT_PLAN_PROVIDER,
    planId,
    amount: plan.price.amount,
    currency: "CHF",
    payUrl,
  });
  return { ok: true, redirect: payUrl };
}

export type Held = { planId: string; expiresAt: Date } | null | undefined;

/**
 * What somebody holds after buying `days` of `plan`.
 *
 *   nothing running    the plan, from now
 *   the same tier      the days are added to the end
 *   a different tier   the HIGHER of the two, and the days of the lower one
 *                      are turned into days of the higher at what they are
 *                      worth: `worth` is a tier's monthly price. Nobody loses
 *                      a day they paid for, and buying Plus never ends a Max.
 *
 * `from` is when the bought time begins: behind what runs, or now. It is what
 * the payment pays for. Counted from now, a month added early had no payment
 * behind it when it came, and so no billed model (`revenue.ts`).
 */
export function afterPurchase(current: Held, plan: SubscriptionPlanId, days: number, now: Date, worth: Worth): { planId: string; expiresAt: Date; from: Date } {
  const left = current ? current.expiresAt.getTime() - now.getTime() : 0;
  if (!current || left <= 0) return { planId: plan, expiresAt: new Date(now.getTime() + days * DAY_MS), from: now };
  const bought = tierOfPlan(plan);
  const held = tierOfPlan(current.planId);
  if (bought === held) return { planId: plan, expiresAt: new Date(current.expiresAt.getTime() + days * DAY_MS), from: current.expiresAt };
  const rate = worth("plus") / worth("max");
  return bought === "max"
    ? { planId: plan, expiresAt: new Date(now.getTime() + days * DAY_MS + left * rate), from: now }
    : { planId: current.planId, expiresAt: new Date(current.expiresAt.getTime() + days * DAY_MS * rate), from: current.expiresAt };
}

/** A tier's price for a month, in rappen; both tiers have one, by default or by the owner's hand. */
export type Worth = (tier: SubscriptionTier) => number;
export const worthIn = (env: Env): Worth => (tier: SubscriptionTier) => {
  const plans = tierPlans(tier, env);
  const month = plans.find((p) => p.interval === "month");
  const year = plans.find((p) => p.interval === "year");
  return month?.price.amount ?? (year ? year.price.amount / 12 : 1);
};

export type ReceiptOutcome = "granted" | "duplicate" | "unknown-order";

/**
 * Start what a receipt paid for, once per payment and all in one transaction:
 * the plan, the order marked paid, and the amount in the ledger the person's
 * AI allowance is read from (`revenue.ts`).
 *
 * The plan and the days are the RECEIPT's, what was paid for; the order only
 * says who for. A second payment on one order (the buyer paid twice) is a
 * second payment: its days are added too.
 */
export async function settleReceipt(receipt: Receipt, env: Env, database: typeof db = db, now: Date = new Date()): Promise<ReceiptOutcome> {
  const outcome = await database.transaction(async (tx): Promise<ReceiptOutcome> => {
    const [order] = await tx
      .select()
      .from(payCheckouts)
      .where(and(eq(payCheckouts.id, receipt.order), eq(payCheckouts.provider, ORANGECAT_PLAN_PROVIDER)))
      .for("update");
    if (!order) return "unknown-order";
    const event = `orangecat:${receipt.paymentId}`;
    const [first] = await tx.insert(payEvents).values({ id: event, provider: ORANGECAT_PLAN_PROVIDER, type: "purchase" }).onConflictDoNothing().returning({ id: payEvents.id });
    if (!first) return "duplicate";

    const [current] = await tx.select().from(entitlements).where(eq(entitlements.actorId, order.actorId)).for("update");
    const next = afterPurchase(current, receipt.plan, receipt.days, now, worthIn(env));
    const running = Boolean(current && current.expiresAt.getTime() > now.getTime());
    const courses = withCourses(running && current ? coveredCourses(current) : [], [order.course]);
    await tx
      .insert(entitlements)
      .values({ actorId: order.actorId, planId: next.planId, expiresAt: next.expiresAt, course: order.course, courses })
      .onConflictDoUpdate({ target: entitlements.actorId, set: { planId: next.planId, expiresAt: next.expiresAt, courses, updatedAt: now } });
    await tx.insert(revenueLedger).values({
      id: event,
      actorId: order.actorId,
      source: "pass",
      planId: receipt.plan,
      amount: receipt.amountRappen,
      currency: "CHF",
      coversFrom: next.from,
      coversUntil: next.expiresAt,
      createdAt: now,
    });
    if (!order.settledAt) await tx.update(payCheckouts).set({ settledAt: now }).where(eq(payCheckouts.id, order.id));
    return "granted";
  });
  if (outcome === "granted") await countPlans("paid", receipt.plan);
  return outcome;
}

/** Where an order stands, for the page the buyer comes back to: the receipt decides, nothing is asked of OrangeCat. */
export const orderState = (row: Pick<CheckoutRow, "settledAt">): "paid" | "pending" => (row.settledAt ? "paid" : "pending");
