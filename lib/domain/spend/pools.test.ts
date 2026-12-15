import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../../db/schema.ts";
import { spendMeterOn, type Pool } from "./meter.ts";
import { metered } from "./gate.ts";
import { poolsOn } from "./pools.ts";
import { orgsOn, readOrgCap } from "../orgs/store.ts";

/**
 * THE SHARED POOLS: an organisation's cap (AI07). Held in the same
 * transaction as the person's own cap, under a lock on the pool, so two
 * members arriving together cannot both take the last room.
 */
const NOW = new Date("2026-12-15T10:00:00.000Z");
const PLUS = 1_800_000;

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  const db = drizzle(pg, { schema }) as never;
  return { pg, db, meter: spendMeterOn(db), orgs: orgsOn(db), pools: poolsOn(db) };
}

test("the admin's form: francs or empty, in range", () => {
  assert.equal(readOrgCap(""), null);
  assert.equal(readOrgCap("12.5"), 12_500_000);
  assert.equal(readOrgCap("12,5"), 12_500_000);
  assert.equal(readOrgCap("-1"), undefined);
  assert.equal(readOrgCap("lots"), undefined);
  assert.equal(readOrgCap("999999"), undefined);
});

test("an organisation's cap holds all members together, and two members at once cannot both take the last room", async () => {
  const { meter } = await database();
  const org: Pool = { kind: "org", orgId: "00000000-0000-4000-8000-000000000001", cap: 500_000 };
  const first = await meter.reserve("m1", "chat", 300_000, PLUS, NOW, { pools: [org] });
  assert.equal(first.ok, true);
  // 200,000 left in the pool; each of two others asks for 200,000 at the same moment.
  const both = await Promise.all([
    meter.reserve("m2", "chat", 200_000, PLUS, NOW, { pools: [org] }),
    meter.reserve("m3", "chat", 200_000, PLUS, NOW, { pools: [org] }),
  ]);
  assert.deepEqual(both.map((r) => r.ok).sort(), [false, true]);
  const refused = both.find((r) => !r.ok);
  assert.equal(refused && !refused.ok ? refused.by : null, "org");
  assert.equal((await meter.poolState(org, NOW)).spent, 500_000);
  // A reader's own key is their bill: the organisation's pool never counts or refuses it.
  assert.equal((await meter.reserve("key:abc", "chat", 900_000, 5_000_000, NOW, { payer: "own-key", pools: [org] })).ok, true);
});

test("the spend gate enforces the admin's cap on the server: over it, the work runs on free and says so", async () => {
  const { db, meter, orgs, pools } = await database();
  const { org } = await orgs.create({ name: "AOZ", sector: "everyday", seats: 5, passDays: 90, createdBy: "owner" }, NOW);
  await orgs.join(org.joinToken, { actorId: "m1", displayName: "M1" }, NOW);
  await orgs.setCap(org.id, 0);
  const PAID = [{ model: "vendor/paid-model", provider: { id: "openrouter", paid: true } }];
  const env = { HEIDI_METER_USD_PER_M: "vendor/paid-model=1/2" };
  const served: string[] = [];
  const out = await metered({ actorId: "m1", tier: "plus" }, "chat", async (tier) => served.push(tier), {
    meter,
    chain: PAID,
    env,
    now: NOW,
    database: true,
    capOf: async () => PLUS,
    poolsOf: pools,
  });
  assert.deepEqual(served, ["free"]);
  assert.equal(out.meter?.state, "spent");
  // Lift the cap: the same person is served on their tier, and the row is the organisation's.
  await orgs.setCap(org.id, 5_000_000);
  served.length = 0;
  await metered({ actorId: "m1", tier: "plus" }, "chat", async (tier) => served.push(tier), { meter, chain: PAID, env, now: NOW, database: true, capOf: async () => PLUS, poolsOf: pools });
  assert.deepEqual(served, ["plus"]);
  void db;
});

test("the admin sees one total, and only from three people up", async () => {
  const { meter, orgs } = await database();
  const { org } = await orgs.create({ name: "Seeblick", sector: "care", seats: 5, passDays: 30, createdBy: "owner" }, NOW);
  await orgs.setCap(org.id, 2_000_000);
  const pool: Pool = { kind: "org", orgId: org.id, cap: 2_000_000 };
  for (const id of ["a", "b"]) await orgs.join(org.joinToken, { actorId: id, displayName: id }, NOW);
  const held = await meter.reserve("a", "chat", 100_000, PLUS, NOW, { pools: [pool] });
  if (held.ok) await meter.settle(held.id, 40_000, NOW);
  const withCap = { ...org, monthlyCapMicro: 2_000_000 };
  assert.equal(await orgs.usage(withCap, NOW), null, "two people: nothing shown");
  await orgs.join(org.joinToken, { actorId: "c", displayName: "c" }, NOW);
  assert.deepEqual(await orgs.usage(withCap, NOW), { spentMicro: 40_000, capMicro: 2_000_000 });
});
