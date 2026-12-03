import { test, before, after, mock } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/schema.ts";
import { plusConfig, plusPlans } from "../config/payments.ts";
import { readiness } from "./readiness.ts";

/**
 * Heidi Plus, the subscription: what /plans shows from the owner's prices,
 * what each Stripe event does to the pass, that the owner's page lists what
 * is missing without showing a value, and that no price is written in code.
 *
 * Every price below is a TEST value, set the way the owner sets them: in the
 * environment.
 */

const PRICES = { HEIDI_PLUS_MONTH_CHF: "10", HEIDI_PLUS_YEAR_CHF: "84", HEIDI_PLUS_INTRO_CHF: "5", HEIDI_PLUS_INTRO_MONTHS: "2" };
const KEYS = { STRIPE_SECRET_KEY: "sk_test_plus_value_that_must_not_show", STRIPE_WEBHOOK_SECRET: "whsec_plus_value_that_must_not_show" };
const ENV = { HEIDI_SALES_ENABLED: "1", ...KEYS, ...PRICES };

let pg: PGlite;
let plus: typeof import("./plus.ts");
const realFetch = globalThis.fetch;
/** What Stripe answers for GET /v1/subscriptions/{id}. */
const stripe: { subscription: Record<string, unknown>; calls: string[] } = { subscription: {}, calls: [] };

before(async () => {
  pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  const db = drizzle(pg, { schema });
  mock.module(new URL("../db/index.ts", import.meta.url).href, {
    namedExports: { db, getDb: () => db, dbConfigured: () => true, schema },
  });
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    stripe.calls.push(`${init?.method ?? "GET"} ${url.pathname}`);
    if (url.pathname.startsWith("/v1/subscriptions/")) return Response.json(stripe.subscription);
    return Response.json({ error: { message: "not in this test" } }, { status: 404 });
  }) as typeof fetch;
  plus = await import("./plus.ts");
});

after(async () => {
  globalThis.fetch = realFetch;
  await pg.close();
});

const day = 86_400_000;
const unix = (ms: number) => Math.floor(ms / 1000);
const iso = (ms: number) => new Date(unix(ms) * 1000).toISOString();

async function passUntil(actorId: string): Promise<string | null> {
  const rows = await pg.query<{ expires_at: Date }>("select expires_at from entitlements where actor_id = $1", [actorId]);
  return rows.rows[0] ? new Date(rows.rows[0].expires_at).toISOString() : null;
}

test("the page's prices come from the environment: the yearly saving and the intro are computed", () => {
  const offer = plus.plusOffer(ENV, true);
  assert.ok(offer.on);
  assert.equal(offer.pricing.month?.amount, 1000);
  assert.equal(offer.pricing.year?.amount, 8400);
  // 84 a year is 7 a month; 120 at the monthly price: 30 % less.
  assert.equal(offer.pricing.yearPerMonth?.amount, 700);
  assert.equal(offer.pricing.savePercent, 30);
  assert.deepEqual(offer.pricing.intro, { amount: { amount: 500, currency: "CHF" }, months: 2 });

  // An intro that is not cheaper is not an intro; a yearly price that saves nothing shows no saving.
  const flat = plus.plusOffer({ ...ENV, HEIDI_PLUS_INTRO_CHF: "10", HEIDI_PLUS_YEAR_CHF: "120" }, true);
  assert.ok(flat.on);
  assert.equal(flat.pricing.intro, null);
  assert.equal(flat.pricing.savePercent, null);
});

test("without prices, or with sales off, or without the webhook secret, Plus is not sold", () => {
  assert.equal(plus.plusOffer({ HEIDI_SALES_ENABLED: "1", ...KEYS }, true).on, false);
  assert.equal(plus.plusOffer({ ...ENV, HEIDI_SALES_ENABLED: "" }, true).on, false);
  assert.equal(plus.plusOffer({ ...ENV, STRIPE_WEBHOOK_SECRET: "" }, true).on, false);
  assert.equal(plus.plusOffer(ENV, false).on, false, "no database, no subscription record");
});

test("no price is written in code: an empty environment prices nothing, and no copy names a franc amount", () => {
  assert.deepEqual(plusPlans({}), []);
  assert.equal(plusConfig({ ...KEYS }), null);
  const files = [
    "../../app/[locale]/plans/page.tsx",
    "../../app/[locale]/plans/plans-view.tsx",
    "../../app/[locale]/plans/plus-review.tsx",
    "../../app/[locale]/settings/subscription-section.tsx",
    "../../app/api/pay/subscribe/route.ts",
    "./plus.ts",
    ...["de", "en", "fr", "it", "rm", "ru", "gsw"].map((l) => `../i18n/dictionaries/${l}.ts`),
  ];
  for (const file of files) {
    const code = readFileSync(new URL(file, import.meta.url), "utf8");
    const found = code.match(/\b(?:CHF|Fr\.)\s?\d|\d+(?:[.,]\d{2})?\s?(?:CHF|Franken|francs|franchi)\b/);
    assert.equal(found, null, `${file} names a price: ${found?.[0]}`);
  }
});

test("a paid checkout starts Plus; each paid invoice moves the pass to its period end", async () => {
  const config = plusConfig(ENV);
  assert.ok(config);
  const start = Date.now();
  await pg.query(
    "insert into pay_checkouts (id, actor_id, provider, plan_id, amount, currency) values ('cs_test_1', 'actor-plus', 'stripe', 'plus-month', 500, 'CHF')",
  );
  stripe.subscription = {
    id: "sub_1",
    customer: "cus_1",
    status: "active",
    cancel_at_period_end: false,
    metadata: { plan_id: "plus-month" },
    items: { data: [{ current_period_end: unix(start + 30 * day) }] },
  };

  const started = await plus.handleSubscriptionEvent(
    { type: "checkout_completed", eventId: "evt_1", createdAt: iso(start), checkoutId: "cs_test_1", subscriptionId: "sub_1", customerId: "cus_1", paid: true, planId: "plus-month" },
    config,
  );
  assert.equal(started, "handled");
  assert.equal(await passUntil("actor-plus"), iso(start + 30 * day));
  const row = await plus.subscriptionOf("actor-plus");
  assert.equal(row?.subscriptionId, "sub_1");
  assert.equal(row?.customerId, "cus_1");

  // The same event again: Stripe retries; nothing happens twice.
  const again = await plus.handleSubscriptionEvent(
    { type: "checkout_completed", eventId: "evt_1", createdAt: iso(start), checkoutId: "cs_test_1", subscriptionId: "sub_1", customerId: "cus_1", paid: true, planId: "plus-month" },
    config,
  );
  assert.equal(again, "duplicate");

  // The renewal a month later.
  const renewed = await plus.handleSubscriptionEvent(
    { type: "invoice_paid", eventId: "evt_2", createdAt: iso(start + 30 * day), subscriptionId: "sub_1", customerId: "cus_1", invoiceId: "in_2", periodEnd: iso(start + 60 * day), amount: { amount: 500, currency: "CHF" } },
    config,
  );
  assert.equal(renewed, "handled");
  assert.equal(await passUntil("actor-plus"), iso(start + 60 * day));
  const standing = await plus.plusStanding("actor-plus", new Date(start + 31 * day));
  assert.deepEqual(standing, { standing: { state: "renews", date: iso(start + 60 * day) }, manageable: true });
});

test("a failed payment shows in Settings and keeps what was paid; a cancelled subscription stops renewing", async () => {
  const config = plusConfig(ENV);
  assert.ok(config);
  const now = Date.now();
  const before = await passUntil("actor-plus");

  const failed = await plus.handleSubscriptionEvent(
    { type: "payment_failed", eventId: "evt_3", createdAt: iso(now + 60 * day), subscriptionId: "sub_1", customerId: "cus_1", invoiceId: "in_3", nextAttemptAt: null },
    config,
  );
  assert.equal(failed, "handled");
  assert.equal(await passUntil("actor-plus"), before, "a failed payment takes nothing away");
  assert.equal((await plus.plusStanding("actor-plus", new Date(now + 31 * day))).standing.state, "payment_failed");

  const ended = await plus.handleSubscriptionEvent(
    {
      type: "subscription_ended",
      eventId: "evt_4",
      createdAt: iso(now + 61 * day),
      subscription: { id: "sub_1", customerId: "cus_1", status: "canceled", periodEnd: before, cancelAtPeriodEnd: false, cancelAt: null, endedAt: iso(now + 61 * day), planId: "plus-month" },
    },
    config,
  );
  assert.equal(ended, "handled");
  assert.equal(await passUntil("actor-plus"), before, "the paid period is kept");
  assert.notEqual((await plus.plusStanding("actor-plus", new Date(now + 31 * day))).standing.state, "renews");

  // Stripe moves a subscription's period on when it bills, paid or not: a
  // `past_due` update names a period nobody paid for, and gives nothing.
  const pastDue = await plus.handleSubscriptionEvent(
    {
      type: "subscription_updated",
      eventId: "evt_5",
      createdAt: iso(now + 62 * day),
      subscription: { id: "sub_1", customerId: "cus_1", status: "past_due", periodEnd: iso(now + 90 * day), cancelAtPeriodEnd: false, cancelAt: null, endedAt: null, planId: "plus-month" },
    },
    config,
  );
  assert.equal(pastDue, "handled");
  assert.equal(await passUntil("actor-plus"), before, "an unpaid period moved the pass");
});

test("an invoice for a subscription Heidi has not linked yet is answered, and changes nothing", async () => {
  const config = plusConfig(ENV);
  assert.ok(config);
  const outcome = await plus.handleSubscriptionEvent(
    { type: "invoice_paid", eventId: "evt_9", createdAt: new Date().toISOString(), subscriptionId: "sub_unknown", customerId: null, invoiceId: null, periodEnd: null, amount: null },
    config,
  );
  assert.equal(outcome, "unknown-subscription");
});

test("the owner's page lists what Plus needs and the proposal, never a value", () => {
  const rail = (env: Record<string, string>) => readiness(env).rails.find((r) => r.id === "plus");
  const off = rail({});
  assert.equal(off?.on, false);
  assert.deepEqual(
    off?.checks.filter((c) => !c.set && !c.optional).map((c) => c.name),
    ["HEIDI_SALES_ENABLED=1", "STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "HEIDI_PLUS_MONTH_CHF"],
  );
  // The proposal is shown as a proposal, next to the variable it is for.
  assert.equal(off?.checks.find((c) => c.name === "HEIDI_PLUS_MONTH_CHF")?.proposal, "12");
  assert.ok(off?.steps.some((s) => s.includes("https://dashboard.stripe.com/settings/billing/portal")));
  assert.ok(off?.steps.some((s) => s.includes("invoice.paid") && s.includes("customer.subscription.deleted")));

  const dump = JSON.stringify(readiness(ENV));
  for (const value of Object.values(KEYS)) assert.equal(dump.includes(value), false, `${value} reached the page`);
});
