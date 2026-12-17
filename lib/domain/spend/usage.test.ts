import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { actorOf, dayOf, memoryUsageStore, postgresUsageStore, priceCall, recordingUsage, recordUsage, recordUsageCallForTest, type Actor } from "./usage.ts";

/** The owner's own price table, so the sums are round: one dollar a million in, two out, a dollar a franc. */
const ENV = { HEIDI_METER_USD_PER_M: "vendor/free-model=1/2,vendor/paid-model=1/2" };
const NOW = new Date("2026-12-17T10:00:00.000Z");
const FREE_CALL = { provider: "groq", model: "vendor/free-model", paid: false, byok: false, inputTokens: 100_000, outputTokens: 50_000 };
const PAID_CALL = { ...FREE_CALL, provider: "openrouter", model: "vendor/paid-model", paid: true };
const GUEST: Actor = { kind: "guest", id: "g-1", tier: "guest" };

async function migrated(): Promise<{ pg: PGlite; run: Run }> {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  return { pg, run: async (text, params) => (await pg.query(text, [...params])).rows as Record<string, unknown>[] };
}

test("a free link bills Heidi nothing, but its list price is still counted; a paid link is both; an own key neither", () => {
  // 100,000 in and 50,000 out at 1/2 dollars a million: 0.20 dollars, 0.20 francs at the default rate.
  assert.deepEqual(priceCall(FREE_CALL, ENV), { billed: 0, list: 200_000 });
  assert.deepEqual(priceCall(PAID_CALL, ENV), { billed: 200_000, list: 200_000 });
  assert.deepEqual(priceCall({ ...PAID_CALL, byok: true }, ENV), { billed: 0, list: 0 });
});

test("who a use is written under: an own key first, then the account, then the guest; nobody is nothing", () => {
  assert.deepEqual(actorOf({ accountId: "a", tier: "plus" }), { kind: "account", id: "a", tier: "plus" });
  assert.deepEqual(actorOf({ accountId: "a", tier: "free", ownKey: true }), { kind: "account", id: "a", tier: "own-key" });
  assert.deepEqual(actorOf({ guestId: "g", tier: "free" }), { kind: "guest", id: "g", tier: "guest" });
  assert.equal(actorOf({ tier: "free" }), null);
});

test("a use is written once with what its calls cost, even when a second recorder is nested inside", async () => {
  const store = memoryUsageStore();
  const result = await recordingUsage(GUEST, "chat", async () => {
    recordUsageCallForTest(FREE_CALL);
    return recordingUsage(GUEST, "chat", async () => {
      recordUsageCallForTest(FREE_CALL);
      return "answer";
    }, { store, env: ENV, now: NOW });
  }, { store, env: ENV, now: NOW });
  assert.equal(result, "answer");
  const rows = [...store.rows.values()];
  assert.equal(rows.length, 1);
  assert.deepEqual({ ...rows[0], actor: undefined }, { day: "2026-12-17", actor: undefined, feature: "chat", uses: 1, calls: 2, input: 200_000, output: 100_000, units: 0, billed: 0, list: 400_000 });
});

test("work that brought nothing, or threw, keeps its calls but is not a use", async () => {
  const store = memoryUsageStore();
  await recordingUsage(GUEST, "reading", async () => {
    recordUsageCallForTest(FREE_CALL);
    return { ok: false };
  }, { store, env: ENV, now: NOW, used: (r) => r.ok });
  await assert.rejects(recordingUsage(GUEST, "reading", async () => {
    recordUsageCallForTest(FREE_CALL);
    throw new Error("vendor down");
  }, { store, env: ENV, now: NOW }));
  assert.equal(await store.usesOf(GUEST, "reading"), 0);
  assert.equal([...store.rows.values()][0]?.calls, 2);
});

test("nobody known writes nothing, and a store that fails never fails the work", async () => {
  const store = memoryUsageStore();
  assert.equal(await recordingUsage(null, "chat", async () => 1, { store }), 1);
  assert.equal(store.rows.size, 0);
  const broken = { ...store, add: async () => Promise.reject(new Error("db down")) };
  assert.equal(await recordingUsage(GUEST, "chat", async () => 2, { store: broken }), 2);
});

test("the Postgres store adds up per day, actor, feature and tier, and sums only the teasers for the ceiling", async () => {
  const { run } = await migrated();
  const store = postgresUsageStore(run);
  const day = dayOf(NOW);
  await recordUsage(GUEST, "speaking", { uses: 1, calls: 1, billed: 0, list: 100 }, { store, now: NOW });
  await recordUsage(GUEST, "speaking", { uses: 1, calls: 1, billed: 0, list: 100 }, { store, now: NOW });
  await recordUsage(GUEST, "speaking", { uses: 1, billed: 0, list: 100 }, { store, now: new Date("2026-12-16T10:00:00Z") });
  await recordUsage({ kind: "account", id: "free-1", tier: "free" }, "dictation", { uses: 1, units: 1, billed: 50, list: 50 }, { store, now: NOW });
  await recordUsage({ kind: "account", id: "plus-1", tier: "plus" }, "chat", { uses: 1, billed: 9_000, list: 9_000 }, { store, now: NOW });
  await recordUsage({ kind: "system", id: "reading-batch", tier: "system" }, "retell", { uses: 1, billed: 0, list: 7_000 }, { store, now: NOW });
  assert.equal(await store.usesOf(GUEST, "speaking"), 3, "a guest's uses are every day's together");
  assert.equal(await store.usesOf(GUEST, "reading"), 0);
  assert.equal(await store.teaserSpent(day, "billed"), 50, "guest and free only: a paying person and the system are not teasers");
  assert.equal(await store.teaserSpent(day, "list"), 250);
  const [row] = await run(`select uses, calls, list_micro from ai_usage where actor_id = 'g-1' and day = $1`, [day]);
  assert.deepEqual({ uses: Number(row?.uses), calls: Number(row?.calls), list: Number(row?.list_micro) }, { uses: 2, calls: 2, list: 200 });
});
