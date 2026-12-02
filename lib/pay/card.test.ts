import { test, before, after, mock } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/schema.ts";
import { cardConfig } from "../config/payments.ts";
import { signStripePayload } from "@bitbaum/paykit/stripe";

/**
 * Paying in francs, the whole path: against Heidi's own migrations on a real
 * Postgres and a Stripe that answers as its API reference says. A session is
 * asked for once, the buyer comes back, Stripe says paid, the pass is granted
 * exactly once; and the webhook does the same from its side.
 *
 * Both rails are on here, because the defect worth guarding is one rail's
 * checkout being read, reused or settled as the other's.
 */

const ENV = {
  DATABASE_URL: "postgres://pglite.invalid/heidi",
  HEIDI_SALES_ENABLED: "1",
  HEIDI_PASS_30_SATS: "21000",
  STRIPE_SECRET_KEY: "sk_test_heidi",
  STRIPE_WEBHOOK_SECRET: "whsec_heidi",
  HEIDI_PASS_30_CHF: "12",
  HEIDI_PASS_365_CHF: "99.50",
};
const saved: Record<string, string | undefined> = {};
const realFetch = globalThis.fetch;

let pg: PGlite;
let service: typeof import("./service.ts");
let webhook: typeof import("../../app/api/pay/webhook/stripe/route.ts");
const stripe = { created: 0, forms: [] as Record<string, string>[], auth: [] as string[], paid: new Set<string>(), down: false };
const orangecat = { created: 0 };

before(async () => {
  for (const [k, v] of Object.entries(ENV)) {
    saved[k] = process.env[k];
    process.env[k] = v;
  }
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

  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    if (url.host === "api.stripe.com") {
      if (stripe.down) throw new TypeError("fetch failed");
      stripe.auth.push(String((init?.headers as Record<string, string>).authorization));
      if (init?.method === "POST" && url.pathname === "/v1/checkout/sessions") {
        const form = Object.fromEntries(new URLSearchParams(String(init.body)));
        stripe.forms.push(form);
        const id = `cs_test_${++stripe.created}`;
        return json(200, { id, url: `https://checkout.stripe.com/c/pay/${id}`, expires_at: Math.floor(Date.now() / 1000) + 86_400, status: "open", payment_status: "unpaid" });
      }
      const id = url.pathname.split("/").pop() as string;
      const paid = stripe.paid.has(id);
      return json(200, { id, status: paid ? "complete" : "open", payment_status: paid ? "paid" : "unpaid", amount_total: 1200, currency: "chf" });
    }
    // OrangeCat, as in `service.test.ts`.
    if (init?.method === "POST") {
      orangecat.created++;
      return json(201, {
        success: true,
        data: {
          payment_intent: { id: `00000000-0000-4000-8000-00000000010${orangecat.created}`, expires_at: new Date(Date.now() + 600_000).toISOString() },
          status_token: "t".repeat(43),
          qr_data: "LNBC210U1TEST",
          expires_in_seconds: 600,
        },
      });
    }
    return json(200, { success: true, data: { status: "invoice_ready", paid_at: null } });
  }) as typeof fetch;

  service = await import("./service.ts");
  webhook = await import("../../app/api/pay/webhook/stripe/route.ts");
});

after(async () => {
  globalThis.fetch = realFetch;
  for (const k of Object.keys(ENV)) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
  await pg.close();
});

test("francs are read as rappen, and the rail is off without a key or without a price", () => {
  const on = cardConfig(ENV);
  assert.deepEqual(on?.plans.map((p) => [p.id, p.days, p.price.amount, p.price.currency]), [
    ["month", 30, 1200, "CHF"],
    ["year", 365, 9950, "CHF"],
  ]);
  assert.equal(on?.baseUrl, "https://api.stripe.com");
  assert.equal(cardConfig({ ...ENV, HEIDI_PASS_30_CHF: "12.5", HEIDI_PASS_365_CHF: "" })?.plans[0].price.amount, 1250);

  assert.equal(cardConfig({ ...ENV, STRIPE_SECRET_KEY: "" }), null, "on without a key");
  assert.equal(cardConfig({ STRIPE_SECRET_KEY: "sk_test_x" }), null, "on without a price");
  for (const bad of ["0", "-5", "12,50", "12.345", "twelve", "CHF 12", "1e3"]) {
    assert.equal(cardConfig({ STRIPE_SECRET_KEY: "sk_test_x", HEIDI_PASS_30_CHF: bad }), null, `"${bad}" was read as a price`);
  }
});

test("both rails are offered, francs first, and neither key nor secret is in what a page is given", () => {
  const state = service.paymentsState();
  assert.equal(state.state, "on");
  if (state.state !== "on") return;
  assert.deepEqual(state.rails.map((r) => [r.id, r.plans.map((p) => p.id)]), [
    ["card", ["month", "year"]],
    ["bitcoin", ["month"]],
  ]);
  assert.equal(JSON.stringify(state.rails).includes("sk_test"), false);
  assert.equal(JSON.stringify(state.rails).includes("whsec"), false);
});

test("a pass in francs asks Stripe for one hosted, one-time session in the buyer's language", async () => {
  const started = await service.startCheckout("actor-1", "month", {
    rail: "card",
    locale: "gsw",
    productName: (plan) => `Heidi · ${plan.days} Täg`,
  });
  assert.ok(started.ok);
  if (!started.ok) return;
  assert.equal(started.checkout.provider, "stripe");
  assert.equal(started.checkout.invoice, null);
  assert.equal(started.checkout.payUrl, "https://checkout.stripe.com/c/pay/cs_test_1");
  assert.deepEqual([started.checkout.amount, started.checkout.currency], [1200, "CHF"]);

  assert.equal(stripe.auth[0], "Bearer sk_test_heidi");
  const form = stripe.forms[0];
  assert.equal(form.mode, "payment");
  // Stripe is told nothing about the Heidi account.
  assert.equal("client_reference_id" in form, false);
  assert.equal(JSON.stringify(stripe.forms).includes("actor-1"), false);
  assert.equal(form["line_items[0][price_data][currency]"], "chf");
  assert.equal(form["line_items[0][price_data][unit_amount]"], "1200");
  assert.equal(form["line_items[0][price_data][product_data][name]"], "Heidi · 30 Täg");
  // Zurich German is not a language Stripe's page has; German is the nearest it does.
  assert.equal(form.locale, "de");
  assert.match(form.success_url, /\/gsw\/pass\/checkout\/\{CHECKOUT_SESSION_ID\}$/);
  assert.match(form.cancel_url, /\/gsw\/plans$/);
  // Which methods are offered is the Stripe account's: TWINT is switched on there, not here.
  assert.equal(Object.keys(form).some((k) => k.startsWith("payment_method_types")), false);

  // A second press shows the session still open.
  const again = await service.startCheckout("actor-1", "month", { rail: "card", locale: "gsw" });
  assert.equal(again.ok && again.checkout.id, "cs_test_1");
  assert.equal(stripe.created, 1);
});

test("the same pass on the other rail is its own checkout: an invoice is never handed out as a payment page", async () => {
  const bitcoin = await service.startCheckout("actor-1", "month", { rail: "bitcoin" });
  assert.ok(bitcoin.ok);
  assert.equal(bitcoin.ok && bitcoin.checkout.provider, "orangecat");
  assert.equal(bitcoin.ok && bitcoin.checkout.currency, "SAT");
  assert.equal(orangecat.created, 1);

  const card = await service.startCheckout("actor-1", "month", { rail: "card" });
  assert.equal(card.ok && card.checkout.id, "cs_test_1");
  // The year is sold in francs only here.
  const year = await service.startCheckout("actor-1", "year", { rail: "bitcoin" });
  assert.deepEqual(year.ok ? null : [year.status, year.error], [400, "unknown-plan"]);
});

test("back from Stripe: the page's own question settles the pass, once", async () => {
  assert.equal(await service.checkoutView("cs_test_1", "somebody-else"), null);
  const waiting = await service.checkoutView("cs_test_1", "actor-1");
  assert.deepEqual([waiting?.rail, waiting?.state, waiting?.entitlement], ["card", "pending", null]);
  assert.equal(JSON.stringify(waiting).includes("sk_test"), false);

  stripe.paid.add("cs_test_1");
  const [a, b] = await Promise.all([service.checkoutView("cs_test_1", "actor-1"), service.checkoutView("cs_test_1", "actor-1")]);
  assert.equal(a?.state, "paid");
  assert.equal(b?.state, "paid");
  const rows = await pg.query<{ expires_at: Date }>("select expires_at from entitlements where actor_id = 'actor-1'");
  assert.equal(rows.rows.length, 1);
  const days = (new Date(rows.rows[0].expires_at).getTime() - Date.now()) / 86_400_000;
  assert.ok(days > 29.9 && days < 30.1, `the pass runs ${days} days, not 30`);
});

const deliver = (body: string, secret = "whsec_heidi") =>
  webhook.POST(
    new Request("https://heidi.invalid/api/pay/webhook/stripe", {
      method: "POST",
      headers: { "stripe-signature": signStripePayload(body, secret), "content-type": "application/json" },
      body,
    }),
  );
const completed = (id: string, over: Record<string, unknown> = {}) =>
  JSON.stringify({ id: "evt_1", type: "checkout.session.completed", data: { object: { id, status: "complete", payment_status: "paid", amount_total: 9950, currency: "chf", ...over } } });

test("Stripe's webhook grants the year once, adds it to the month, and refuses what is not Stripe's or not enough", async () => {
  const started = await service.startCheckout("actor-1", "year", { rail: "card" });
  assert.ok(started.ok);
  const id = started.ok ? started.checkout.id : "";

  const forged = await deliver(completed(id), "whsec_somebody_else");
  assert.equal(forged.status, 400);
  const short = await deliver(completed(id, { amount_total: 1200 }));
  assert.deepEqual([short.status, (await short.json()).outcome], [200, "underpaid"]);
  const euros = await deliver(completed(id, { currency: "eur" }));
  assert.equal((await euros.json()).outcome, "underpaid");
  const unpaid = await deliver(completed(id, { payment_status: "unpaid" }));
  assert.equal((await unpaid.json()).outcome, "ignored");
  const stranger = await deliver(completed("cs_test_not_ours"));
  assert.deepEqual([stranger.status, (await stranger.json()).outcome], [200, "unknown-checkout"]);

  const first = await deliver(completed(id));
  assert.deepEqual([first.status, (await first.json()).outcome], [200, "granted"]);
  const second = await deliver(completed(id));
  assert.equal((await second.json()).outcome, "duplicate");

  const rows = await pg.query<{ expires_at: Date }>("select expires_at from entitlements where actor_id = 'actor-1'");
  const days = (new Date(rows.rows[0].expires_at).getTime() - Date.now()) / 86_400_000;
  assert.ok(days > 394.9 && days < 395.1, `30 and 365 days make ${days}`);
});

test("when Stripe cannot be reached the buyer is told it did not work, and nothing technical", async () => {
  stripe.down = true;
  try {
    const failed = await service.startCheckout("actor-9", "month", { rail: "card" });
    assert.deepEqual(failed.ok ? null : [failed.status, failed.error], [502, "provider"]);
    // `fetch failed` used to be printed under the pay button.
    assert.equal(failed.ok ? "" : failed.message, undefined);
  } finally {
    stripe.down = false;
  }
});

test("with the key taken away the rail is off: no session, no webhook, and the other rail still sells", async () => {
  const key = process.env.STRIPE_SECRET_KEY;
  delete process.env.STRIPE_SECRET_KEY;
  try {
    const state = service.paymentsState();
    assert.deepEqual(state.state === "on" ? state.rails.map((r) => r.id) : [], ["bitcoin"]);
    const off = await service.startCheckout("actor-3", "month", { rail: "card" });
    assert.deepEqual(off.ok ? null : [off.status, off.error], [503, "off"]);
    assert.equal((await deliver(completed("cs_test_1"))).status, 503);
  } finally {
    process.env.STRIPE_SECRET_KEY = key;
  }
});
