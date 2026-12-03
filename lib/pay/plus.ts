import { and, eq, isNull } from "drizzle-orm";
import {
  applySubscriptionEvent,
  isActive,
  subscriptionAccessUntil,
  subscriptionStanding,
  type SubscriptionEvent,
  type SubscriptionPlan,
  type SubscriptionRecord,
  type SubscriptionStanding,
  type SubscriptionStatus,
} from "@bitbaum/paykit/checkout";
import { subscriptionPricing, type SubscriptionPricing } from "@bitbaum/paykit/plans";
import { StripeError, stripeBilling, type StripeBilling } from "@bitbaum/paykit/stripe";
import { isPlusPlan, plusConfig, type PlusConfig } from "../config/payments.ts";
import { salesEnabled } from "../config/sales.ts";
import { SITE_URL } from "../config/site.ts";
import { db, dbConfigured } from "../db/index.ts";
import { entitlements, payCheckouts, payEvents, paySubscriptions } from "../db/schema.ts";
import { countPlans } from "./plans-count.ts";
import { entitlementOf, ownCheckout, saveCheckout, type CheckoutRow } from "./store.ts";

/**
 * Heidi Plus: the subscription. Everything that talks to Stripe or decides
 * what an event means is `@bitbaum/paykit`; this file joins it to Heidi's
 * configuration and database.
 *
 * WHAT PLUS GIVES is exactly what a pass gives: the same `entitlements` row,
 * read by the same `hasPass`, so every cap and route that knows a pass knows
 * Plus. The row is moved to the end of the paid period each time Stripe says
 * a period was paid, and never moved back: a cancelled or failed subscription
 * keeps what was paid for, and simply is not extended.
 *
 * WHO A SUBSCRIPTION BELONGS TO is the checkout Heidi stored when it sent the
 * person to Stripe, as for a pass: Stripe is told nothing about the Heidi
 * account (`sendReference: false`). After that, the subscription id stored
 * in `pay_subscriptions` is the link.
 */

export const PLUS_PROVIDER = "stripe";

/** The languages Stripe's pages speak among Heidi's (Checkout and the portal take the same codes). */
const STRIPE_LOCALES: Record<string, string> = { de: "de", gsw: "de", fr: "fr", it: "it", en: "en", ru: "ru" };

export function billingFor(config: PlusConfig, opts: { locale?: string; productName?: (plan: SubscriptionPlan) => string; introName?: (months: number) => string } = {}): StripeBilling {
  const prefix = opts.locale ? `/${opts.locale}` : "";
  const stripeLocale = opts.locale ? STRIPE_LOCALES[opts.locale] : undefined;
  return stripeBilling({
    secretKey: config.secretKey,
    webhookSecret: config.webhookSecret,
    baseUrl: config.baseUrl,
    sendReference: false,
    // Back to the same checkout page a pass has: it reads the session and starts Plus.
    successUrl: `${SITE_URL}${prefix}/pass/checkout/{CHECKOUT_SESSION_ID}`,
    cancelUrl: `${SITE_URL}${prefix}/plans`,
    ...(stripeLocale ? { locale: stripeLocale } : {}),
    ...(opts.productName ? { productName: opts.productName } : {}),
    ...(opts.introName ? { introName: (intro) => (opts.introName as (m: number) => string)(intro.months) } : {}),
  });
}

/** What /plans offers for Plus. Prices only from the environment; off without a database or with sales off. */
export type PlusOffer = { on: false } | { on: true; pricing: SubscriptionPricing; plans: SubscriptionPlan[] };

export function plusOffer(env: Record<string, string | undefined> = process.env, db: boolean = dbConfigured()): PlusOffer {
  if (!db || !salesEnabled(env)) return { on: false };
  const config = plusConfig(env);
  if (!config) return { on: false };
  const month = config.plans.find((p) => p.interval === "month");
  const year = config.plans.find((p) => p.interval === "year");
  return { on: true, plans: config.plans, pricing: subscriptionPricing({ month: month?.price, year: year?.price, intro: month?.intro ?? null }) };
}

type Row = typeof paySubscriptions.$inferSelect;

function toRecord(row: Row): SubscriptionRecord {
  return {
    subscriptionId: row.subscriptionId,
    customerId: row.customerId,
    planId: row.planId,
    status: row.status as SubscriptionStatus,
    periodEnd: row.periodEnd ? row.periodEnd.toISOString() : null,
    cancelAtPeriodEnd: row.cancelAtPeriodEnd,
    paymentFailed: row.paymentFailed,
    updatedAt: row.eventAt ? row.eventAt.toISOString() : null,
  };
}

export async function subscriptionOf(actorId: string, database: typeof db = db): Promise<SubscriptionRecord | null> {
  const [row] = await database.select().from(paySubscriptions).where(eq(paySubscriptions.actorId, actorId));
  return row ? toRecord(row) : null;
}

/** What settings shows about this person's Plus. */
export async function plusStanding(actorId: string, now: Date = new Date()): Promise<{ standing: SubscriptionStanding; manageable: boolean }> {
  const record = await subscriptionOf(actorId).catch(() => null);
  return { standing: subscriptionStanding(record, now), manageable: Boolean(record?.customerId) };
}

/**
 * Does this person already hold something a new subscription would overlap:
 * a subscription that still renews or still gives access, or a pass that has
 * not run out.
 */
export type Overlap = { kind: "subscription"; until: string | null; manageable: boolean } | { kind: "pass"; until: string } | null;

export async function overlapFor(actorId: string, now: Date = new Date()): Promise<Overlap> {
  const record = await subscriptionOf(actorId);
  const standing = subscriptionStanding(record, now);
  if (standing.state === "renews" || standing.state === "ends" || standing.state === "payment_failed") {
    return { kind: "subscription", until: standing.date, manageable: Boolean(record?.customerId) };
  }
  const pass = await entitlementOf(actorId);
  if (pass && isActive(pass, now)) return { kind: "pass", until: pass.expiresAt };
  return null;
}

/**
 * Write a record and move the pass to what it gives, in one transaction.
 * The pass only ever moves later: a pass bought in Bitcoin that runs longer
 * than the subscription is not shortened by it.
 */
async function store(database: typeof db, actorId: string, record: SubscriptionRecord): Promise<void> {
  await database.transaction(async (tx) => {
    const values = {
      provider: PLUS_PROVIDER,
      subscriptionId: record.subscriptionId,
      customerId: record.customerId,
      planId: record.planId,
      status: record.status,
      periodEnd: record.periodEnd ? new Date(record.periodEnd) : null,
      cancelAtPeriodEnd: record.cancelAtPeriodEnd,
      paymentFailed: record.paymentFailed,
      eventAt: record.updatedAt ? new Date(record.updatedAt) : null,
      updatedAt: new Date(),
    };
    await tx.insert(paySubscriptions).values({ actorId, ...values }).onConflictDoUpdate({ target: paySubscriptions.actorId, set: values });

    const until = subscriptionAccessUntil(record);
    if (!until) return;
    const [current] = await tx.select().from(entitlements).where(eq(entitlements.actorId, actorId)).for("update");
    if (current && current.expiresAt.getTime() >= new Date(until).getTime()) return;
    const planId = record.planId && isPlusPlan(record.planId) ? record.planId : "plus-month";
    await tx
      .insert(entitlements)
      .values({ actorId, planId, expiresAt: new Date(until) })
      .onConflictDoUpdate({ target: entitlements.actorId, set: { planId, expiresAt: new Date(until), updatedAt: new Date() } });
  });
}

/**
 * The checkout came back paid (through the webhook or the return page): read
 * the subscription it made and start Plus. Safe to run twice: the second run
 * finds the same subscription and the same period end.
 */
async function startFromCheckout(
  billing: StripeBilling,
  checkout: Pick<CheckoutRow, "id" | "actorId" | "planId">,
  subscriptionId: string,
  customerId: string | null,
  at: string | null,
  database: typeof db,
): Promise<SubscriptionRecord | null> {
  const snapshot = await billing.readSubscription(subscriptionId);
  const existing = await subscriptionOf(checkout.actorId, database);
  // A person who subscribes again (after an old one ended) replaces the old record.
  const base = existing && existing.subscriptionId === subscriptionId ? existing : null;
  const started = applySubscriptionEvent(base, {
    eventId: null,
    createdAt: at,
    type: "subscription_updated",
    subscription: { ...snapshot, customerId: snapshot.customerId ?? customerId, planId: snapshot.planId ?? checkout.planId },
  });
  if (!started) return null;
  await store(database, checkout.actorId, started);
  const claimed = await database
    .update(payCheckouts)
    .set({ settledAt: new Date() })
    .where(and(eq(payCheckouts.id, checkout.id), isNull(payCheckouts.settledAt)))
    .returning({ id: payCheckouts.id });
  if (claimed.length) await countPlans("paid");
  return started;
}

export type EventOutcome = "handled" | "duplicate" | "unknown-subscription" | "unknown-checkout" | "ignored";

/**
 * One verified Stripe event about a subscription. Idempotent by the event's
 * id (`pay_events`), and safe without it: every step only moves forward.
 */
export async function handleSubscriptionEvent(event: SubscriptionEvent, config: PlusConfig, database: typeof db = db): Promise<EventOutcome> {
  if (event.eventId) {
    const [seen] = await database.select({ id: payEvents.id }).from(payEvents).where(eq(payEvents.id, event.eventId));
    if (seen) return "duplicate";
  }
  const outcome = await apply(event, config, database);
  if (event.eventId) {
    await database.insert(payEvents).values({ id: event.eventId, provider: PLUS_PROVIDER, type: event.type }).onConflictDoNothing();
  }
  return outcome;
}

async function apply(event: SubscriptionEvent, config: PlusConfig, database: typeof db): Promise<EventOutcome> {
  if (event.type === "checkout_completed") {
    const [checkout] = await database.select().from(payCheckouts).where(eq(payCheckouts.id, event.checkoutId));
    if (!checkout || !isPlusPlan(checkout.planId)) return "unknown-checkout";
    if (!event.paid || !event.subscriptionId) return "ignored";
    await startFromCheckout(billingFor(config), checkout, event.subscriptionId, event.customerId, event.createdAt, database);
    return "handled";
  }
  const subscriptionId = event.type === "subscription_updated" || event.type === "subscription_ended" ? event.subscription.id : event.subscriptionId;
  const [row] = await database.select().from(paySubscriptions).where(eq(paySubscriptions.subscriptionId, subscriptionId));
  // Not one of Heidi's yet: an invoice paid before the checkout's own event
  // arrived. Nothing is lost: the checkout's event reads the subscription,
  // period end included.
  if (!row) return "unknown-subscription";
  const next = applySubscriptionEvent(toRecord(row), event);
  if (!next) return "ignored";
  await store(database, row.actorId, next);
  return "handled";
}

/**
 * The return page's question for a Plus checkout: has it been paid, and if
 * so, start Plus now rather than wait for the webhook.
 */
export async function plusCheckoutState(row: CheckoutRow, database: typeof db = db): Promise<"pending" | "paid" | "expired" | "failed"> {
  if (row.settledAt) return "paid";
  const config = plusConfig();
  if (!config) return "pending";
  const billing = billingFor(config);
  const state = await billing.readSubscriptionCheckout(row.id);
  if (state.state === "paid" && state.subscriptionId) {
    await startFromCheckout(billing, row, state.subscriptionId, state.customerId, null, database);
  }
  return state.state;
}

export type SubscribeResult =
  | { ok: true; redirect: string }
  | { ok: false; status: 400 | 409 | 502 | 503; error: "off" | "unknown-plan" | "overlap" | "provider" };

/**
 * Send this person to Stripe to subscribe to the monthly or yearly plan.
 * Refused while they already hold a plan that would overlap: the page offers
 * to manage that one instead.
 */
export async function startSubscription(
  actorId: string,
  interval: "month" | "year",
  opts: { locale?: string; email?: string | null; productName?: (plan: SubscriptionPlan) => string; introName?: (months: number) => string } = {},
): Promise<SubscribeResult> {
  const offer = plusOffer();
  const config = plusConfig();
  if (!offer.on || !config) return { ok: false, status: 503, error: "off" };
  const plan = config.plans.find((p) => p.interval === interval);
  if (!plan) return { ok: false, status: 400, error: "unknown-plan" };
  if (await overlapFor(actorId)) return { ok: false, status: 409, error: "overlap" };

  try {
    const existing = await subscriptionOf(actorId);
    const checkout = await billingFor(config, opts).createSubscriptionCheckout({
      plan,
      reference: actorId,
      // A returning subscriber keeps their Stripe customer (and its saved card).
      customerId: existing?.customerId ?? null,
      email: opts.email ?? null,
    });
    await saveCheckout(checkout);
    const row = await ownCheckout(checkout.id, actorId);
    if (!row) return { ok: false, status: 502, error: "provider" };
    return { ok: true, redirect: checkout.payUrl };
  } catch (error) {
    // Stripe's sentences are for whoever holds the key: logged, not shown.
    console.error(`[pay] no subscription checkout: ${error instanceof Error ? error.name : "unknown"}${error instanceof StripeError ? ` ${error.status}` : ""}`);
    return { ok: false, status: 502, error: "provider" };
  }
}

/** Stripe's page to manage or cancel, for this person. Null when they have no Stripe customer. */
export async function portalUrl(actorId: string, locale: string, returnPath: string): Promise<string | null> {
  const config = plusConfig();
  const record = await subscriptionOf(actorId);
  if (!config || !record?.customerId) return null;
  const { url } = await billingFor(config, { locale }).createPortalSession({ customerId: record.customerId, returnUrl: `${SITE_URL}${returnPath}` });
  return url;
}

/**
 * Stop a person's subscription at Stripe now, because their account is being
 * deleted: nobody should go on paying for an account that no longer exists.
 * Best effort, and it says whether it could.
 */
export async function cancelForErasure(actorId: string, database: typeof db = db): Promise<"none" | "cancelled" | "failed"> {
  const record = await subscriptionOf(actorId, database).catch(() => null);
  if (!record || record.status === "canceled" || record.status === "incomplete_expired") return "none";
  const config = plusConfig();
  if (!config) return "failed";
  try {
    await billingFor(config).cancelSubscription(record.subscriptionId);
    return "cancelled";
  } catch {
    return "failed";
  }
}
