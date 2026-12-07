import { test, before, after, mock } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/schema.ts";
import { salesEnabled } from "../config/sales.ts";

/**
 * The master switch. Fixture prices only: no real price is in the code, and
 * these tests turn selling on themselves.
 */

const ENV = { HEIDI_PASS_30_SATS: "1000", HEIDI_PASS_365_SATS: "9000", DATABASE_URL: "postgres://pglite.invalid/heidi" };
const saved: Record<string, string | undefined> = {};
const realFetch = globalThis.fetch;
let pg: PGlite;
let service: typeof import("./service.ts");
let calls: string[];

before(async () => {
  for (const [k, v] of Object.entries({ ...ENV, HEIDI_SALES_ENABLED: undefined })) {
    saved[k] = process.env[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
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
  calls = [];
  let created = 0;
  let status = "invoice_ready";
  (globalThis as { __orangecat?: { set(s: string): void } }).__orangecat = { set: (s) => (status = s) };
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    calls.push(`${init?.method ?? "GET"} ${new URL(url).pathname}`);
    const json = (code: number, data: unknown) =>
      new Response(JSON.stringify({ success: true, data }), { status: code, headers: { "content-type": "application/json" } });
    if (url.endsWith("/api/v1/payments/public") && init?.method === "POST") {
      created++;
      return json(201, {
        payment_intent: { id: `00000000-0000-4000-8000-00000000010${created}`, expires_at: new Date(Date.now() + 600_000).toISOString() },
        status_token: "t".repeat(43),
        qr_data: "LNBC10U1TEST",
        expires_in_seconds: 600,
      });
    }
    return json(200, { status, paid_at: status === "paid" ? new Date().toISOString() : null });
  }) as typeof fetch;
  service = await import("./service.ts");
});

after(async () => {
  globalThis.fetch = realFetch;
  for (const [k, v] of Object.entries(saved)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  delete process.env.HEIDI_SALES_ENABLED;
  await pg.close();
});

test("selling is off unless the switch says on, in every spelling of off", () => {
  assert.equal(salesEnabled({}), false);
  for (const v of ["", "0", "false", "off", "no", "maybe", "2"]) assert.equal(salesEnabled({ HEIDI_SALES_ENABLED: v }), false, v);
  for (const v of ["1", "true", "on", "yes", " ON "]) assert.equal(salesEnabled({ HEIDI_SALES_ENABLED: v }), true, v);
});

test("with prices set and the switch off: not on sale, no checkout, no invoice, no error", async () => {
  assert.deepEqual(service.paymentsState(), { state: "off" });
  const result = await service.startCheckout("buyer-off", "month");
  assert.deepEqual(result.ok ? null : [result.status, result.error], [503, "off"]);
  const year = await service.startCheckout("buyer-off", "year", { rail: "card" });
  assert.equal(year.ok, false);
  assert.deepEqual(calls, [], "something was asked of OrangeCat while selling was off");
  const rows = (await pg.query<{ n: number }>("select count(*)::int as n from pay_checkouts")).rows[0].n;
  assert.equal(rows, 0);
});

let actorMocked = false;
const checkout = async (body: string | null, ip = "198.51.100.9") => {
  if (!actorMocked) {
    actorMocked = true;
    mock.module(new URL("../domain/actor.ts", import.meta.url).href, {
      namedExports: { requireActor: async () => ({ ok: true, actorId: "buyer-off" }) },
    });
  }
  const { POST } = await import("../../app/api/pay/checkout/route.ts");
  return POST(
    new Request("https://heidi.invalid/api/pay/checkout", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      ...(body === null ? {} : { body }),
    }),
  );
};

test("the checkout route answers 503 off to every request while sales are off, whatever the body", async () => {
  for (const body of ["{}", JSON.stringify({ plan: "month" }), JSON.stringify({ plan: "nope" }), JSON.stringify({ plan: "year", rail: "card" }), JSON.stringify({ plan: "month", rail: "x" }), "not json", null]) {
    const response = await checkout(body);
    assert.equal(response.status, 503, String(body));
    assert.deepEqual(await response.json(), { error: "off" }, String(body));
  }
  assert.deepEqual(calls, [], "something was asked of a provider while selling was off");
  assert.equal((await pg.query<{ n: number }>("select count(*)::int as n from pay_checkouts")).rows[0].n, 0);
});

test("sales on but no price set: the route is still 503 off, before the plan is looked at", async () => {
  process.env.HEIDI_SALES_ENABLED = "1";
  const prices = { a: process.env.HEIDI_PASS_30_SATS, b: process.env.HEIDI_PASS_365_SATS };
  delete process.env.HEIDI_PASS_30_SATS;
  delete process.env.HEIDI_PASS_365_SATS;
  try {
    for (const body of ["{}", JSON.stringify({ plan: "nope" }), JSON.stringify({ plan: "month", rail: "card" })]) {
      const response = await checkout(body);
      assert.equal(response.status, 503, body);
      assert.deepEqual(await response.json(), { error: "off" });
    }
  } finally {
    process.env.HEIDI_PASS_30_SATS = prices.a;
    process.env.HEIDI_PASS_365_SATS = prices.b;
    delete process.env.HEIDI_SALES_ENABLED;
  }
  assert.deepEqual(calls, []);
});

test("sales on with a fixture price: the route still validates the plan and creates the invoice for month", async () => {
  process.env.HEIDI_SALES_ENABLED = "1";
  try {
    const bad = await checkout("{}");
    assert.equal(bad.status, 400);
    assert.deepEqual(await bad.json(), { error: "unknown-plan" });
    assert.equal((await checkout(JSON.stringify({ plan: "nope" }))).status, 400);
    assert.equal((await checkout(JSON.stringify({ plan: "month", rail: "x" }))).status, 400);
    assert.deepEqual(calls, [], "an invalid request reached the provider");
    // Switzerland and Liechtenstein only (`billing-country.ts`): refused before the provider is asked.
    for (const body of [{ plan: "month" }, { plan: "month", billingCountry: "DE" }]) {
      const refused = await checkout(JSON.stringify(body));
      assert.equal(refused.status, 400);
      assert.deepEqual(await refused.json(), { error: "billing-country", countries: ["CH", "LI"] });
    }
    assert.deepEqual(calls, [], "a payment from another country reached the provider");
    const ok = await checkout(JSON.stringify({ plan: "month", billingCountry: "LI" }));
    assert.equal(ok.status, 201);
    assert.ok(((await ok.json()) as { id?: string }).id);
    assert.deepEqual(calls, ["POST /api/v1/payments/public"]);
  } finally {
    delete process.env.HEIDI_SALES_ENABLED;
  }
  calls.length = 0;
});

test("switched on: a real invoice for the fixed period; an invoice made while on still settles after it is switched off", async () => {
  process.env.HEIDI_SALES_ENABLED = "1";
  const state = service.paymentsState();
  assert.equal(state.state, "on");

  const started = await service.startCheckout("buyer-on", "month");
  assert.ok(started.ok);
  assert.equal(calls[0], "POST /api/v1/payments/public");
  const id = started.ok ? started.checkout.id : "";
  assert.equal(started.ok && started.checkout.invoice, "LNBC10U1TEST");

  // Selling is switched off before the buyer pays.
  delete process.env.HEIDI_SALES_ENABLED;
  assert.deepEqual(service.paymentsState(), { state: "off" });
  (globalThis as unknown as { __orangecat: { set(s: string): void } }).__orangecat.set("paid");

  // Both ways in at once: the page's poll and the webhook's settle. One grant.
  const config = (await import("../config/payments.ts")).paymentsConfig();
  assert.ok(config);
  const [view, outcome] = await Promise.all([
    service.checkoutView(id, "buyer-on"),
    service.settle({ provider: "orangecat", externalId: id, amount: { amount: 1000, currency: "SAT" }, providerRef: config.entityId, eventId: "e1" }, config.plans),
  ]);
  assert.equal(view?.state, "paid");
  assert.ok(["granted", "duplicate"].includes(outcome.outcome));
  const rows = (await pg.query<{ expires_at: Date }>("select expires_at from entitlements where actor_id = 'buyer-on'")).rows;
  assert.equal(rows.length, 1);
  const days = (new Date(rows[0].expires_at).getTime() - Date.now()) / 86_400_000;
  assert.ok(days > 29.9 && days < 30.1, `${days} days`);

  // No auto-renew: nothing else was asked of OrangeCat to create, and a second look grants nothing more.
  assert.equal(calls.filter((c) => c.startsWith("POST")).length, 1);
  await service.checkoutView(id, "buyer-on");
  const after = (await pg.query<{ expires_at: Date }>("select expires_at from entitlements where actor_id = 'buyer-on'")).rows;
  assert.equal(new Date(after[0].expires_at).getTime(), new Date(rows[0].expires_at).getTime());
});

test("the page and the webhook never read the switch, only the checkout route and the page's offer do", () => {
  const webhook = readFileSync(new URL("../../app/api/pay/webhook/route.ts", import.meta.url), "utf8");
  assert.ok(!webhook.includes("salesEnabled"), "the webhook would drop a payment already made");
  const service = readFileSync(new URL("./service.ts", import.meta.url), "utf8");
  const view = service.slice(service.indexOf("export async function checkoutView"), service.indexOf("export function settle"));
  assert.ok(!view.includes("salesEnabled"), "the poll would stop settling when selling is off");
});

test("organisations have no checkout and no price: only codes", () => {
  const page = readFileSync(new URL("../../app/[locale]/organisations/page.tsx", import.meta.url), "utf8");
  assert.ok(!/api\/pay\/checkout|BuyPass|HEIDI_PASS_/.test(page));
});
