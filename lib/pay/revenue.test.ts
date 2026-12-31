import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/schema.ts";
import { SUBSCRIPTION_PRICE_DEFAULTS } from "../config/payments.ts";
import { MODEL_SHARE, spendCapMicro } from "../config/spend.ts";
import { capFromPaid } from "../domain/spend/cap.ts";
import { paidPer30Micro, per30Micro, recordInvoice } from "./revenue.ts";

const DAY = 86_400_000;
type Db = { insert: (table: unknown) => { values: (row: Record<string, unknown>) => Promise<unknown> } };
const NOW = new Date("2026-12-14T12:00:00.000Z");
const FRANC = 1_000_000;

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await pg.exec(statement);
  }
  return drizzle(pg, { schema }) as never;
}

const invoice = (over: Record<string, unknown> = {}) =>
  ({
    type: "invoice_paid",
    eventId: "evt_1",
    createdAt: new Date(NOW.getTime() - 2 * DAY).toISOString(),
    subscriptionId: "sub_1",
    customerId: "cus_1",
    invoiceId: "in_1",
    periodEnd: new Date(NOW.getTime() + 28 * DAY).toISOString(),
    amount: { amount: 1500, currency: "CHF" },
    ...over,
  }) as never;

test("a payment counts per thirty days, never more than it is", () => {
  const from = new Date(0);
  assert.equal(per30Micro({ amountRappen: 1500, from, until: new Date(30 * DAY) }), 15 * FRANC);
  assert.equal(per30Micro({ amountRappen: 12900, from, until: new Date(365 * DAY) }), Math.floor((12900 * 10_000 * 30) / 365));
  assert.equal(per30Micro({ amountRappen: 800, from, until: new Date(7 * DAY) }), 8 * FRANC, "a short period is not multiplied up");
});

test("the caps the default prices really give, as `config/spend.ts` and `docs/payments.md` state them", () => {
  // The comments said «1.80 of 15» for Plus while Plus cost CHF 9 (found 2026-12-31). A price change must change them too.
  const month = (tier: "plus" | "max") => capFromPaid(tier, Number(SUBSCRIPTION_PRICE_DEFAULTS[tier].month) * FRANC);
  const year = (tier: "plus" | "max") => capFromPaid(tier, per30Micro({ amountRappen: Number(SUBSCRIPTION_PRICE_DEFAULTS[tier].year) * 100, from: new Date("2027-01-01T00:00:00Z"), until: new Date("2028-01-01T00:00:00Z") }));
  assert.equal(month("plus"), 1_080_000);
  assert.equal(month("max"), 1_800_000);
  assert.ok(month("plus") < spendCapMicro("plus") && month("max") < spendCapMicro("max"), "the ceilings are not reached");
  assert.ok(Math.abs(year("plus") - 780_000) < 10_000, String(year("plus")));
  assert.ok(Math.abs(year("max") - 1_270_000) < 10_000, String(year("max")));
});

test("the cap is the share of what the person pays, under the tier's ceiling; nothing paid, nothing billed", () => {
  assert.equal(capFromPaid("plus", 15 * FRANC), Math.min(spendCapMicro("plus"), Math.floor(15 * FRANC * MODEL_SHARE)));
  assert.equal(capFromPaid("plus", 15 * FRANC), 1_800_000, "a full-price Plus month: the decided 1.80");
  assert.equal(capFromPaid("plus", 8 * FRANC), 960_000, "an intro month at CHF 8");
  assert.equal(capFromPaid("max", 29 * FRANC), spendCapMicro("max"), "Max: the ceiling");
  assert.equal(capFromPaid("plus", 0), 0, "invite days, an owner's code: no billed model");
  assert.equal(capFromPaid("free", 100 * FRANC), 0);
});

test("an invoice is recorded once, and found through the subscription even when it came before the person was known", async () => {
  const db = await database();
  assert.equal(await recordInvoice(invoice(), db), true);
  assert.equal(await recordInvoice(invoice(), db), false, "delivered twice, written once");
  assert.equal(await paidPer30Micro("person", NOW, db), 0, "nobody known yet");
  await (db as Db).insert(schema.paySubscriptions).values({ actorId: "person", provider: "stripe", subscriptionId: "sub_1", status: "active", planId: "plus-month" });
  const paid = await paidPer30Micro("person", NOW, db);
  assert.equal(paid, 15 * FRANC);
  assert.equal(capFromPaid("plus", paid), 1_800_000);
  // After the period it paid for, it no longer counts.
  assert.equal(await paidPer30Micro("person", new Date(NOW.getTime() + 29 * DAY), db), 0);
});

test("a one-time pass and a redeemed gift count over their days; a code the owner issued counts nothing", async () => {
  const db = (await database()) as Db;
  const settled = new Date(NOW.getTime() - 10 * DAY);
  await db.insert(schema.payCheckouts).values({ id: "co_pass", actorId: "p", provider: "stripe", planId: "year", amount: 12900, currency: "CHF", settledAt: settled, kind: "self" });
  await db.insert(schema.payCheckouts).values({ id: "co_gift", actorId: "buyer", provider: "stripe", planId: "month", amount: 1500, currency: "CHF", settledAt: settled, kind: "gift" });
  await db.insert(schema.passCodes).values({ id: "g1", hint: "g", days: 30, label: "gift", createdBy: "buyer", source: "gift", buyerId: "buyer", checkoutId: "co_gift", redeemedBy: "r", redeemedAt: new Date(NOW.getTime() - DAY) });
  await db.insert(schema.passCodes).values({ id: "o1", hint: "o", days: 365, label: "org", createdBy: "owner", source: "owner", redeemedBy: "c", redeemedAt: new Date(NOW.getTime() - DAY) });
  assert.equal(await paidPer30Micro("p", NOW, db as never), Math.floor((12900 * 10_000 * 30) / 365));
  assert.equal(await paidPer30Micro("r", NOW, db as never), 15 * FRANC, "the buyer's payment, from the day the gift was redeemed");
  assert.equal(await paidPer30Micro("buyer", NOW, db as never), 0, "buying a gift buys the buyer nothing");
  assert.equal(await paidPer30Micro("c", NOW, db as never), 0);
});
