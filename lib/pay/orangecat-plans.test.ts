import { test, before, after, mock } from "node:test";
import assert from "node:assert/strict";
import { createPrivateKey, generateKeyPairSync, sign } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/schema.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { orangeCatKeys, readReceipt, type Jwk } from "./orangecat-receipt.ts";

/**
 * Plus and Max bought on OrangeCat, from the order to the plan, against
 * our own migrations on a real Postgres. OrangeCat is a key pair made
 * here: what it signs is accepted, and nothing else is.
 */
const DAY = 86_400_000;
const ENV = { DATABASE_URL: "postgres://pglite.invalid/heidi", ORANGECAT_BASE_URL: "https://orangecat.test" };
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const JWK: Jwk = { ...(publicKey.export({ format: "jwk" }) as Jwk), kid: "k1" };
const other = generateKeyPairSync("rsa", { modulusLength: 2048 });

const b64 = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
function token(claims: Record<string, unknown> = {}, header: Record<string, unknown> = {}, key = privateKey) {
  const now = Math.floor(Date.now() / 1000);
  const body = `${b64({ alg: "RS256", typ: "purchase+jwt", kid: "k1", ...header })}.${b64({
    iss: "https://orangecat.test/receipts",
    aud: "https://fragheidi.ch",
    jti: "pay-1",
    iat: now,
    exp: now + 600,
    order: "hp_x",
    plan: "plus-month",
    days: 30,
    price: 9,
    currency: "CHF",
    paid_at: new Date().toISOString(),
    ...claims,
  })}`;
  return `${body}.${sign("RSA-SHA256", Buffer.from(body), createPrivateKey(key.export({ type: "pkcs8", format: "pem" }))).toString("base64url")}`;
}
const read = (value: unknown) => readReceipt(value, { issuer: "https://orangecat.test/receipts", audience: ["https://fragheidi.ch"], keys: async (kid) => (kid === "k1" ? JWK : null) });

test("a genuine receipt is read, and says what was bought", async () => {
  const receipt = await read(token());
  assert.equal(receipt?.paymentId, "pay-1");
  assert.equal(receipt?.order, "hp_x");
  assert.equal(receipt?.plan, "plus-month");
  assert.equal(receipt?.days, 30);
  assert.equal(receipt?.amountRappen, 900);
});

test("anything that is not a genuine receipt for this shop is refused", async () => {
  const [head, body, signature] = token().split(".") as [string, string, string];
  const raised = JSON.parse(Buffer.from(body, "base64url").toString());
  const refused: Record<string, unknown> = {
    "signed by somebody else": token({}, {}, other.privateKey),
    "changed after signing": `${head}.${b64({ ...raised, plan: "max-year", days: 365 })}.${signature}`,
    "no signature": `${head}.${body}.`,
    "alg none": `${b64({ alg: "none", typ: "purchase+jwt", kid: "k1" })}.${body}.`,
    "a sign-in token": token({}, { typ: "JWT" }),
    "the sign-in issuer": token({ iss: "https://orangecat.test" }),
    "made out to another shop": token({ aud: "https://loki.orangecat.ch" }),
    "a key nobody published": token({}, { kid: "k2" }),
    expired: token({ exp: Math.floor(Date.now() / 1000) - 3600 }),
    "from the future": token({ iat: Math.floor(Date.now() / 1000) + 3600 }),
    "an unknown plan": token({ plan: "gold-month" }),
    "no days": token({ days: 0 }),
    "half days": token({ days: 1.5 }),
    "no price": token({ price: 0 }),
    "another currency": token({ currency: "USD" }),
    "no order": token({ order: "" }),
    "not a token": "hello",
    nothing: undefined,
  };
  for (const [what, value] of Object.entries(refused)) assert.equal(await read(value), null, what);
});

test("OrangeCat's keys are kept, read again for a new key, and not asked for made-up ones without end", async () => {
  let asked = 0;
  let clock = 0;
  let published: Jwk[] = [JWK];
  const keys = orangeCatKeys("https://orangecat.test", (async () => (asked++, Response.json({ keys: published }))) as typeof fetch, () => clock);
  assert.equal((await keys("k1"))?.kid, "k1");
  await keys("k1");
  for (let i = 0; i < 20; i++) assert.equal(await keys(`made-up-${i}`), null);
  assert.equal(asked, 1);
  published = [JWK, { ...JWK, kid: "k9" }];
  clock += 31_000;
  assert.equal((await keys("k9"))?.kid, "k9");
  assert.equal(asked, 2);
});

let pg: PGlite;
let plans: typeof import("./orangecat-plans.ts");
let database: Parameters<(typeof import("./orangecat-plans.ts"))["orderOnOrangeCat"]>[3];
const saved: Record<string, string | undefined> = {};
const realFetch = globalThis.fetch;

before(async () => {
  for (const [k, v] of Object.entries(ENV)) {
    saved[k] = process.env[k];
    process.env[k] = v;
  }
  pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await pg.exec(statement);
  }
  const db = drizzle(pg, { schema });
  database = db as never;
  mock.module(new URL("../db/index.ts", import.meta.url).href, { namedExports: { db, getDb: () => db, dbConfigured: () => true, schema } });
  globalThis.fetch = (async () => Response.json({ keys: [JWK] })) as typeof fetch;
  plans = await import("./orangecat-plans.ts");
});

after(async () => {
  globalThis.fetch = realFetch;
  for (const [k, v] of Object.entries(saved)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  await pg.close();
});

const order = async (actor: string, plan: "plus-month" | "plus-year" | "max-month" | "max-year") => {
  const result = await plans.orderOnOrangeCat(actor, plan, ENV, database);
  assert.ok(result.ok);
  const url = new URL(result.redirect);
  assert.equal(`${url.origin}${url.pathname}`, `https://orangecat.test/heidi-pass/${plan}`);
  return url.searchParams.get("order") as string;
};
const held = async (actor: string) => (await pg.query<{ plan_id: string; expires_at: Date }>("select plan_id, expires_at from entitlements where actor_id = $1", [actor])).rows[0];
const send = async (claims: Record<string, unknown>) => {
  const { POST } = await import("../../app/api/pay/orangecat/receipt/route.ts");
  const response = await POST(new Request("https://fragheidi.ch/api/pay/orangecat/receipt", { method: "POST", body: JSON.stringify({ receipt: token(claims) }) }));
  return { status: response.status, body: (await response.json()) as { outcome?: string; error?: string } };
};
const near = (date: Date, days: number) => assert.ok(Math.abs(new Date(date).getTime() - (Date.now() + days * DAY)) < 60_000, `${new Date(date).toISOString()} is not ${days} days away`);

test("buying Plus: the order is the buyer's, the receipt starts the plan, and a second delivery changes nothing", async () => {
  const id = await order("anna", "plus-month");
  assert.equal(await order("anna", "plus-month"), id, "a second press is the same order");
  assert.equal(await held("anna"), undefined, "an order gives nothing by itself");

  assert.deepEqual(await send({ order: id, jti: "p-anna" }), { status: 200, body: { received: true, outcome: "granted" } });
  assert.equal((await held("anna")).plan_id, "plus-month");
  near((await held("anna")).expires_at, 30);
  assert.equal((await send({ order: id, jti: "p-anna" })).body.outcome, "duplicate");
  near((await held("anna")).expires_at, 30);

  // What she paid is in the ledger her AI allowance is read from.
  const { paidPer30Micro } = await import("./revenue.ts");
  assert.equal(await paidPer30Micro("anna", new Date(), database), 9_000_000);

  const { checkoutView } = await import("./service.ts");
  const view = await checkoutView(id, "anna");
  assert.equal(view?.state, "paid");
  assert.equal(view?.rail, "orangecat");
  assert.equal(await checkoutView(id, "somebody-else"), null);
});

test("paying the same order twice is two payments: both count", async () => {
  const id = await order("ben", "plus-year");
  await send({ order: id, jti: "p-ben-1", plan: "plus-year", days: 365, price: 79 });
  await send({ order: id, jti: "p-ben-2", plan: "plus-year", days: 365, price: 79 });
  near((await held("ben")).expires_at, 730);
});

test("the back office: a plan paid once is revenue and never recurring, and the purchase is listed with what runs", async () => {
  const run = async (text: string, params: readonly unknown[]) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
  const { heidiFacts } = await import("../domain/owner/metrics-source.ts");
  const { purchases } = await import("../domain/owner/purchases.ts");
  const paidId = await order("emil", "plus-month");
  await send({ order: paidId, jti: "p-emil-1" });
  const openId = await order("emil", "plus-month");
  assert.notEqual(openId, paidId);

  const mine = (await heidiFacts(run, new Date(), 3, ENV)).payments.filter((p) => p.customer === "emil");
  assert.deepEqual(mine.map((p) => [p.amount, p.kind, p.method]), [[900, "one-time", "orangecat"]]);

  const list = await purchases(run);
  const [bought, ...rest] = list.paid.filter((p) => p.actorId === "emil");
  assert.equal(rest.length, 0, "the order and its payment are one purchase");
  assert.deepEqual([bought?.id, bought?.planId, bought?.amount, bought?.currency, bought?.gift, bought?.holds?.planId], ["orangecat:p-emil-1", "plus-month", 900, "CHF", false, "plus-month"]);
  assert.deepEqual(list.waiting.filter((p) => p.actorId === "emil").map((p) => p.id), [openId]);
});

test("a month bought early is paid for when it comes, not twice now", async () => {
  const { paidPer30Micro } = await import("./revenue.ts");
  await send({ order: await order("finn", "plus-month"), jti: "p-finn-1" });
  await send({ order: await order("finn", "plus-month"), jti: "p-finn-2" });
  const on = (days: number) => paidPer30Micro("finn", new Date(Date.now() + days * DAY), database);
  assert.equal(await on(0.01), 9_000_000);
  assert.equal(await on(45), 9_000_000, "the second month has its own payment behind it");
  assert.equal(await on(61), 0);
  // Its money is in the figures the day it was paid, before its month begins.
  const run = async (text: string, params: readonly unknown[]) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
  const { heidiFacts } = await import("../domain/owner/metrics-source.ts");
  assert.equal((await heidiFacts(run, new Date(), 3, ENV)).payments.filter((p) => p.customer === "finn").length, 2);
});

test("money given back ends that purchase once: the plan, the AI allowance and the figures", async () => {
  const run = async (text: string, params: readonly unknown[]) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
  const { refundPlan } = await import("./orangecat-refund.ts");
  const { paidPer30Micro } = await import("./revenue.ts");
  const { heidiFacts } = await import("../domain/owner/metrics-source.ts");
  const { purchases } = await import("../domain/owner/purchases.ts");
  await send({ order: await order("gina", "plus-month"), jti: "p-gina-1" });
  const first = await order("gina", "max-month");
  await send({ order: first, jti: "p-gina-2", plan: "max-month", price: 15 });
  assert.equal((await held("gina")).plan_id, "max-month");

  const twice = await Promise.all([1, 2].map(() => refundPlan("orangecat:p-gina-2", ENV, database)));
  assert.deepEqual(twice.sort(), ["not-found", "refunded"]);
  assert.equal((await held("gina")).plan_id, "plus-month", "the Plus she paid for is hers again");
  near((await held("gina")).expires_at, 30);
  assert.equal(await paidPer30Micro("gina", new Date(), database), 9_000_000);
  assert.deepEqual((await heidiFacts(run, new Date(), 3, ENV)).payments.filter((p) => p.customer === "gina").map((p) => p.amount), [900]);
  const shown = (await purchases(run)).paid.filter((p) => p.actorId === "gina");
  assert.deepEqual(shown.map((p) => [p.id, p.refundable, p.refundedAt !== null]).sort(), [["orangecat:p-gina-1", true, false], ["orangecat:p-gina-2", false, true]]);

  // OrangeCat sending the old receipt again starts nothing.
  assert.equal((await send({ order: first, jti: "p-gina-2", plan: "max-month", price: 15 })).body.outcome, "duplicate");
  assert.equal(await refundPlan("orangecat:p-gina-1", ENV, database), "refunded");
  assert.ok(new Date((await held("gina")).expires_at).getTime() <= Date.now() + 1000);
  assert.equal(await refundPlan("orangecat:nobody", ENV, database), "not-found");
});

test("three deliveries at the same moment grant once", async () => {
  const id = await order("cleo", "max-month");
  const outcomes = await Promise.all([1, 2, 3].map(() => send({ order: id, jti: "p-cleo", plan: "max-month", price: 15 })));
  assert.deepEqual(outcomes.map((o) => o.body.outcome).sort(), ["duplicate", "duplicate", "granted"]);
  near((await held("cleo")).expires_at, 30);
});

test("a genuine receipt for an order we never made is refused loudly and starts nothing", async () => {
  const before = (await pg.query<{ n: number }>("select count(*)::int as n from pay_events")).rows[0].n;
  assert.equal((await send({ order: "hp_nobody", jti: "p-lost" })).status, 404);
  assert.equal((await pg.query<{ n: number }>("select count(*)::int as n from pay_events")).rows[0].n, before, "it can still be settled once the order is found");
});

test("nobody loses time they paid for when they change between Plus and Max", () => {
  const now = new Date("2026-12-26T12:00:00Z");
  const worth = (tier: string) => (tier === "max" ? 1500 : 900);
  const inDays = (days: number) => new Date(now.getTime() + days * DAY);
  const after = (planId: string | null, left: number, plan: "plus-month" | "max-month") => {
    const next = plans.afterPurchase(planId ? { planId, expiresAt: inDays(left) } : null, plan, 30, now, worth);
    return { planId: next.planId, expiresAt: next.expiresAt };
  };
  assert.deepEqual(after(null, 0, "plus-month"), { planId: "plus-month", expiresAt: inDays(30) });
  assert.deepEqual(after("plus-month", -5, "max-month"), { planId: "max-month", expiresAt: inDays(30) });
  assert.deepEqual(after("plus-year", 100, "plus-month"), { planId: "plus-month", expiresAt: inDays(130) });
  // 100 days of Plus are worth 60 of Max.
  assert.deepEqual(after("plus-year", 100, "max-month"), { planId: "max-month", expiresAt: inDays(90) });
  // Plus bought on top of Max never ends the Max: 30 days of Plus are 18 of Max.
  assert.deepEqual(after("max-month", 10, "plus-month"), { planId: "max-month", expiresAt: inDays(28) });
});

test("the owner can buy before sales are on; nobody else can", () => {
  assert.equal(plans.orangeCatOpen({}, false, true), false);
  assert.equal(plans.orangeCatOpen({}, true, true), true);
  assert.equal(plans.orangeCatOpen({ HEIDI_SALES_ENABLED: "1" }, false, true), true);
  assert.equal(plans.orangeCatOpen({ HEIDI_SALES_ENABLED: "1" }, true, false), false, "no database, nothing to hold it in");
});

test("OrangeCat is told the owner's prices, in francs", () => {
  assert.deepEqual(plans.priceList({ HEIDI_PLUS_MONTH_CHF: "9.50" })[0], { plan: "plus-month", days: 30, price: 9.5, currency: "CHF" });
  assert.deepEqual(plans.priceList({}).map((p) => [p.plan, p.price]), [["plus-month", 9], ["plus-year", 79], ["max-month", 15], ["max-year", 129]]);
});

test("a subscriber Stripe already charges cannot order the same days", async () => {
  await pg.query("insert into pay_subscriptions (actor_id, provider, subscription_id, plan_id, status, period_end) values ('dora','stripe','sub_1','plus-month','active', now() + interval '20 days')");
  assert.deepEqual(await plans.orderOnOrangeCat("dora", "plus-month", ENV, database), { ok: false, status: 409, error: "overlap" });
});

test("in every language the words say it is paid once, and never that it renews", () => {
  for (const locale of LOCALES) {
    const { orangecat: words } = getDictionary(locale).plans;
    for (const line of [words.nameMonth, words.nameYear, words.active, words.paid]) assert.match(line, /\{plan\}/, locale);
    for (const line of [words.active, words.paid, words.addLine]) assert.match(line, /\{date\}/, locale);
    assert.doesNotMatch(words.paid, /automatisch|automatically|automatiquement|automaticamente|автоматически/, locale);
  }
});
