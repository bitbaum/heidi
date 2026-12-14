import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { marginReport } from "./margin.ts";

const DAY = 86_400_000;
const NOW = new Date("2026-12-14T12:00:00.000Z");
const ago = (days: number) => new Date(NOW.getTime() - days * DAY).toISOString();

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await pg.exec(statement);
  }
  const run = async (text: string, params: readonly unknown[]) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
  return { pg, run };
}

test("revenue against model cost: accrued per plan and per person, own keys apart, and who cost more than they paid", async () => {
  const { pg, run } = await database();
  // Plus, monthly: CHF 15 for the 30 days ending in 20 days, so 10 of its 30 days fall in the window.
  await pg.query(`insert into pay_subscriptions (actor_id, provider, subscription_id, status, plan_id) values ('plus-person', 'stripe', 'sub_p', 'active', 'plus-month')`);
  await pg.query(`insert into revenue_ledger (id, subscription_id, source, amount, currency, covers_from, covers_until) values ('stripe:in_p', 'sub_p', 'stripe-invoice', 1500, 'CHF', $1, $2)`, [ago(10), ago(-20)]);
  // Max, yearly: CHF 249 paid 100 days ago for 365 days: 30/365 of it in the window.
  await pg.query(`insert into pay_subscriptions (actor_id, provider, subscription_id, status, plan_id) values ('max-person', 'stripe', 'sub_m', 'active', 'max-year')`);
  await pg.query(`insert into revenue_ledger (id, subscription_id, source, amount, currency, covers_from, covers_until) values ('stripe:in_m', 'sub_m', 'stripe-invoice', 24900, 'CHF', $1, $2)`, [ago(100), ago(-265)]);
  // Model calls: Plus 0.40, Max 0.10, an invite holder 0.05 (paid nothing), a released hold, and an own key.
  const spend = (actor: string, micro: number, opts: { tier?: string; payer?: string; state?: string; models?: string } = {}) =>
    pg.query(`insert into spend_ledger (actor_id, kind, micro, state, payer, tier, models, created_at) values ($1, 'chat', $2, $3, $4, $5, $6, $7)`, [
      actor,
      micro,
      opts.state ?? "committed",
      opts.payer ?? "heidi",
      opts.tier ?? "plus",
      opts.models ?? "vendor/model-a",
      ago(3),
    ]);
  await spend("plus-person", 400_000);
  await spend("max-person", 100_000, { tier: "max", models: "vendor/model-b" });
  await spend("invite-person", 50_000);
  await spend("plus-person", 999_999, { state: "released" });
  await spend("key:abc", 1_250_000, { payer: "own-key", tier: "own-key" });

  const m = await marginReport(run, NOW, {});
  const plusRevenue = Math.floor(1500 * 10_000 * (10 / 30));
  const maxRevenue = Math.floor(24900 * 10_000 * (30 / 365));
  assert.equal(m.revenueMicro, plusRevenue + maxRevenue);
  assert.equal(m.costMicro, 550_000, "a released hold is not a cost; an own key is not Heidi's");
  assert.equal(m.marginMicro, m.revenueMicro - 550_000);
  assert.deepEqual(
    m.plans.map((p) => [p.tier, p.people, p.revenueMicro, p.costMicro]),
    [
      ["plus", 2, plusRevenue, 450_000],
      ["max", 1, maxRevenue, 100_000],
    ],
  );
  assert.equal(m.people[0]!.actorId, "plus-person", "dearest first");
  assert.deepEqual(m.people[0]!.models, ["vendor/model-a"]);
  assert.deepEqual(
    m.overspent.map((p) => p.actorId),
    ["invite-person"],
    "the one who paid nothing and still cost something is named",
  );
  assert.deepEqual(m.ownKeys, { keys: 1, spentUsd: 1.25 });
});
