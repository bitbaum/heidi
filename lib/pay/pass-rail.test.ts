import { test, before, after, mock } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/schema.ts";

/**
 * The one-time pass in francs, against what the owner set on «Zahlungen».
 *
 * Found in the payment dry run of 2026-12-17: /plans read the owner's
 * settings over the environment (`payEnv`) and the pass's routes read the
 * environment alone. With «Verkauf» switched off on the page and
 * `HEIDI_SALES_ENABLED=1` left in the environment, /plans said «coming soon»
 * and `POST /api/pay/checkout` still opened a Stripe page; with the key
 * pasted on the page only, the page offered a button the route refused.
 * And a subscriber could buy a pass on top of a subscription that renews by
 * itself, paying twice for the same days.
 */

const ENV = {
  DATABASE_URL: "postgres://pglite.invalid/heidi",
  HEIDI_SALES_ENABLED: "1",
  STRIPE_SECRET_KEY: "sk_test_heidi",
  STRIPE_WEBHOOK_SECRET: "whsec_heidi",
  HEIDI_PASS_30_CHF: "12",
  // A key pasted on the page is sealed under the session secret.
  BETTER_AUTH_SECRET: "a-test-secret-of-forty-characters-000000",
};
const saved: Record<string, string | undefined> = {};
const realFetch = globalThis.fetch;
let pg: PGlite;
let service: typeof import("./service.ts");
let settings: typeof import("./settings.ts");
const sessions: Record<string, string>[] = [];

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
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    assert.equal(url.host, "api.stripe.com", `unexpected call to ${url.host}`);
    if (init?.method === "POST" && url.pathname === "/v1/checkout/sessions") {
      sessions.push(Object.fromEntries(new URLSearchParams(String(init.body))));
      const id = `cs_test_rail_${sessions.length}`;
      return Response.json({ id, url: `https://checkout.stripe.com/c/pay/${id}`, expires_at: Math.floor(Date.now() / 1000) + 86_400 });
    }
    return Response.json({ id: url.pathname.split("/").pop(), status: "open", payment_status: "unpaid" });
  }) as typeof fetch;
  service = await import("./service.ts");
  settings = await import("./settings.ts");
});

after(async () => {
  globalThis.fetch = realFetch;
  for (const k of Object.keys(ENV)) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
  await pg.close();
});

test("«Verkauf» switched off on the owner's page stops the pass, whatever the environment says", async () => {
  assert.equal((await settings.saveSettings({ HEIDI_SALES_ENABLED: "0" })).ok, true);
  try {
    const env = await settings.payEnv();
    assert.deepEqual(service.paymentsState(env), { state: "off" });
    const started = await service.startCheckout("buyer-1", "month", { rail: "card" });
    assert.deepEqual(started.ok ? null : [started.status, started.error], [503, "off"]);
    const gift = await service.startCheckout("buyer-1", "month", { rail: "card", gift: {} });
    assert.equal(gift.ok, false);
    assert.equal(sessions.length, 0, "Stripe was asked for a page while selling was off");
  } finally {
    await settings.saveSettings({ HEIDI_SALES_ENABLED: "" });
  }
});

test("the key pasted on the owner's page alone sells the pass the page offers", async () => {
  delete process.env.STRIPE_SECRET_KEY;
  try {
    assert.equal(service.paymentsState().state, "off", "the environment alone has no key");
    assert.equal((await settings.saveSettings({ STRIPE_SECRET_KEY: "sk_test_fromThePage1" })).ok, true);
    const started = await service.startCheckout("buyer-2", "month", { rail: "card" });
    assert.ok(started.ok, "the route refused what /plans offered");
    assert.equal(sessions.at(-1)?.mode, "payment");
    assert.equal(sessions.at(-1)?.["line_items[0][price_data][unit_amount]"], "1200");
  } finally {
    await settings.saveSettings({}, { clear: ["STRIPE_SECRET_KEY"] });
    process.env.STRIPE_SECRET_KEY = ENV.STRIPE_SECRET_KEY;
  }
});

test("a pass for oneself is refused while a subscription runs; a gift is not", async () => {
  const end = new Date(Date.now() + 20 * 86_400_000);
  await pg.query(
    `insert into pay_subscriptions (actor_id, provider, subscription_id, customer_id, plan_id, status, period_end, cancel_at_period_end, payment_failed)
     values ('subscriber', 'stripe', 'sub_1', 'cus_1', 'max-month', 'active', $1, false, false)`,
    [end],
  );
  await pg.query(`insert into entitlements (actor_id, plan_id, expires_at, courses) values ('subscriber', 'max-month', $1, '{gsw-zh}')`, [end]);
  const before = sessions.length;
  const own = await service.startCheckout("subscriber", "month", { rail: "card" });
  assert.deepEqual(own.ok ? null : [own.status, own.error], [409, "overlap"]);
  assert.equal(sessions.length, before, "Stripe was asked for a page the subscriber would pay twice");
  const plan = (await pg.query<{ plan_id: string }>(`select plan_id from entitlements where actor_id = 'subscriber'`)).rows[0];
  assert.equal(plan?.plan_id, "max-month", "Max must stay Max");

  const gift = await service.startCheckout("subscriber", "month", { rail: "card", gift: {} });
  assert.ok(gift.ok, "a gift is for somebody else and never overlaps");
});
