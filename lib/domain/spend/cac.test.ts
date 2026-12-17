import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { checkedRange, costByFeature, costPerPayingUser, perHead, teaserCost, teaserCostPerSignup } from "./cac.ts";

async function migrated(): Promise<Run> {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  return async (text, params) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
}

const DECEMBER = { from: "2026-12-01", to: "2027-01-01" };

async function seeded(): Promise<Run> {
  const run = await migrated();
  const usage = (day: string, kind: string, id: string, feature: string, tier: string, billed: number, list: number, uses = 1) =>
    run(`insert into ai_usage (day, actor_kind, actor_id, feature, tier, uses, calls, billed_micro, list_micro) values ($1, $2, $3, $4, $5, $6, $6, $7, $8)`, [day, kind, id, feature, tier, uses, billed, list]);
  // December: two guests and a free account tried things; a paying person chatted; the system's batch ran.
  await usage("2026-12-03", "guest", "g1", "chat", "guest", 0, 4_000, 2);
  await usage("2026-12-04", "guest", "g2", "speaking", "guest", 0, 2_000);
  await usage("2026-12-05", "account", "u1", "dictation", "free", 30_000, 30_000, 3);
  await usage("2026-12-06", "account", "u2", "chat", "plus", 90_000, 90_000);
  await usage("2026-12-06", "system", "reading-batch", "retell", "system", 0, 50_000);
  // November: outside the range.
  await usage("2026-11-30", "guest", "g0", "chat", "guest", 0, 999_999);
  const user = (id: string, at: string) => run(`insert into users (id, email, created_at) values ($1, $2, $3)`, [id, `${id}@example.test`, at]);
  await user("u1", "2026-12-05T09:00:00Z");
  await user("u2", "2026-12-02T09:00:00Z");
  await user("u0", "2026-11-20T09:00:00Z");
  const pay = (id: string, actor: string, at: string) =>
    run(`insert into revenue_ledger (id, actor_id, source, amount, currency, covers_from, covers_until, created_at) values ($1, $2, 'pass', 1500, 'CHF', $3, $3, $3)`, [id, actor, at]);
  await pay("p1", "u2", "2026-12-06T10:00:00Z");
  await pay("p0", "u0", "2026-11-21T10:00:00Z");
  await pay("p0b", "u0", "2026-12-21T10:00:00Z");
  const spend = (actor: string, micro: number, state: string, payer = "heidi") =>
    run(`insert into spend_ledger (actor_id, kind, micro, state, payer, created_at) values ($1, 'chat', $2, $3, $4, '2026-12-06T10:00:00Z')`, [actor, micro, state, payer]);
  await spend("u2", 90_000, "committed");
  await spend("u0", 10_000, "held");
  await spend("u0", 0, "released");
  await spend("key:abc", 70_000, "committed", "own-key");
  return run;
}

test("the teasers cost what guests and free accounts used in the range, nothing of the paying, the system or November", async () => {
  const run = await seeded();
  assert.deepEqual(await teaserCost(run, DECEMBER), { billedMicro: 30_000, listMicro: 36_000 });
});

test("teaser cost per sign-up: the range's teasers over the accounts made in it", async () => {
  const run = await seeded();
  assert.deepEqual(await teaserCostPerSignup(run, DECEMBER), {
    count: 2,
    total: { billedMicro: 30_000, listMicro: 36_000 },
    each: { billedMicro: 15_000, listMicro: 18_000 },
  });
});

test("per paying person: the teasers over the first-time payers, and Heidi's own billed calls over everybody who paid", async () => {
  const run = await seeded();
  const cost = await costPerPayingUser(run, DECEMBER);
  // u2 paid for the first time in December; u0 paid again but first paid in November.
  assert.deepEqual(cost.teaserPerNewPayer, { count: 1, total: { billedMicro: 30_000, listMicro: 36_000 }, each: { billedMicro: 30_000, listMicro: 36_000 } });
  // Heidi's francs only, holds counted, released and own-key rows not: 100,000 over two payers.
  assert.deepEqual(cost.servedPerPayer, { count: 2, total: { billedMicro: 100_000, listMicro: 100_000 }, each: { billedMicro: 50_000, listMicro: 50_000 } });
});

test("cost by feature and tier, dearest first, with how many people used each", async () => {
  const run = await seeded();
  const rows = await costByFeature(run, DECEMBER);
  assert.deepEqual(rows.map((r) => `${r.feature}/${r.tier}:${r.actors}:${r.uses}:${r.listMicro}`), [
    "chat/plus:1:1:90000",
    "retell/system:1:1:50000",
    "dictation/free:1:3:30000",
    "chat/guest:1:2:4000",
    "speaking/guest:1:1:2000",
  ]);
});

test("nobody signed up is no per-head figure, never a division by zero; a bad range is refused before any statement", async () => {
  assert.deepEqual(perHead({ billedMicro: 5, listMicro: 7 }, 0), { count: 0, total: { billedMicro: 5, listMicro: 7 }, each: null });
  assert.deepEqual(perHead({ billedMicro: 10, listMicro: 10 }, 3).each, { billedMicro: 4, listMicro: 4 }, "rounded up, never down");
  assert.throws(() => checkedRange({ from: "2027-01-01", to: "2026-12-01" }), RangeError);
  assert.throws(() => checkedRange({ from: "2026-12-01'; drop table users; --", to: "2027-01-01" }), RangeError);
  const run = await migrated();
  assert.equal((await teaserCostPerSignup(run, DECEMBER)).each, null);
});
