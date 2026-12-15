import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../../db/schema.ts";
import { spendMeterOn, type Pool } from "./meter.ts";
import { metered, recordCallForTest } from "./gate.ts";
import { globalPoolOf, poolsOn, GLOBAL_CAP_ENV } from "./pools.ts";

/**
 * AI05: THE GLOBAL CAP ACROSS EVERY ACCOUNT, with the same reserve-then-settle
 * as a person's cap, and the three ways a billed turn ends badly, each under
 * concurrent holds: a retry (two billed calls in one turn), an abandoned
 * response (the hold is never settled) and a failed request.
 */
const NOW = new Date("2026-12-15T10:00:00.000Z");
const PLUS = 1_800_000;
const PAID = [{ model: "vendor/paid-model", provider: { id: "openrouter", paid: true } }];
/** 1/2 dollars a million; a dollar is a franc in tests. */
const PRICE = { HEIDI_METER_USD_PER_M: "vendor/paid-model=1/2" };
/** One served call of 100,000 in and 50,000 out: CHF 0.20. */
const call = () => ({ t: 0, app: "HEIDI", provider: "openrouter", model: "vendor/paid-model", outcome: "served" as const, paid: true, byok: false, inputTokens: 100_000, outputTokens: 50_000 });

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  const db = drizzle(pg, { schema }) as never;
  return { meter: spendMeterOn(db), pools: poolsOn(db) };
}

test("the global cap is read from the environment, and only a number is a cap", () => {
  assert.equal(globalPoolOf({}), null);
  assert.equal(globalPoolOf({ [GLOBAL_CAP_ENV]: "" }), null);
  assert.equal(globalPoolOf({ [GLOBAL_CAP_ENV]: "lots" }), null);
  assert.equal(globalPoolOf({ [GLOBAL_CAP_ENV]: "-3" }), null);
  assert.deepEqual(globalPoolOf({ [GLOBAL_CAP_ENV]: "250" }), { kind: "global", cap: 250_000_000 });
  assert.deepEqual(globalPoolOf({ [GLOBAL_CAP_ENV]: "0" }), { kind: "global", cap: 0 });
});

test("many accounts at once never hold more than the global cap together", async () => {
  const { meter } = await database();
  const global: Pool = { kind: "global", cap: 1_000_000 };
  const holds = await Promise.all(Array.from({ length: 8 }, (_, i) => meter.reserve(`p${i}`, "chat", 300_000, PLUS, NOW, { pools: [global] })));
  assert.equal(holds.filter((h) => h.ok).length, 3, "three holds of 0.30 fit in 1.00, the fourth does not");
  assert.ok(holds.filter((h) => !h.ok).every((h) => !h.ok && h.by === "global"));
  assert.equal((await meter.poolState(global, NOW)).spent, 900_000);
});

/** `metered` as a chat turn: the global cap from the environment, each person's cap the Plus ceiling. */
function turn(meter: ReturnType<typeof spendMeterOn>, pools: ReturnType<typeof poolsOn>, capChf: string) {
  const env = { ...PRICE, [GLOBAL_CAP_ENV]: capChf };
  return (actorId: string, work: (tier: string) => Promise<unknown>) =>
    metered({ actorId, tier: "plus" }, "chat", work, { meter, chain: PAID, env, now: NOW, database: true, capOf: async () => PLUS, poolsOf: pools });
}

test("a RETRY bills both calls; a FAILED request bills what it made and frees the rest; concurrent turns see both", async () => {
  const { meter, pools } = await database();
  const global: Pool = { kind: "global", cap: 1_000_000 };
  // The chat hold is 3 calls of 30,000/4,000 at 1/2: CHF 0.114 a turn.
  const run = turn(meter, pools, "1");
  const served: string[] = [];
  await Promise.all([
    // A retry: the first answer was rejected and the turn asked again. Both calls cost.
    run("retry", async (tier) => {
      served.push(tier);
      recordCallForTest(call());
      recordCallForTest(call());
    }),
    // A failed request: one call answered, then the stream broke. That call costs; nothing else.
    run("failed", async (tier) => {
      served.push(tier);
      recordCallForTest(call());
      throw new Error("the stream broke");
    }).catch(() => undefined),
    // A failed request before any call answered: its hold is released entirely.
    run("nothing", async (tier) => {
      served.push(tier);
      throw new Error("the provider refused");
    }).catch(() => undefined),
  ]);
  assert.deepEqual(served.sort(), ["plus", "plus", "plus"]);
  assert.equal((await meter.state("retry", NOW)).spent, 400_000);
  assert.equal((await meter.state("failed", NOW)).spent, 200_000);
  assert.equal((await meter.state("nothing", NOW)).spent, 0);
  assert.equal((await meter.poolState(global, NOW)).spent, 600_000);
});

test("an ABANDONED response keeps its full hold counting against the global cap, so concurrent turns are refused rather than overspend", async () => {
  const { meter, pools } = await database();
  const global: Pool = { kind: "global", cap: 1_000_000 };
  // The process died mid-call: the hold was taken and never settled.
  const abandoned = await meter.reserve("gone", "chat", 900_000, PLUS, NOW, { pools: [global] });
  assert.equal(abandoned.ok, true);
  const run = turn(meter, pools, "1");
  const served: string[] = [];
  const notes = await Promise.all(["a", "b"].map((id) => run(id, async (tier) => served.push(tier))));
  // 0.10 left, a chat hold is 0.114: neither billed call is made, both run on free and are told so.
  assert.deepEqual(served, ["free", "free"]);
  assert.deepEqual(notes.map((n) => n.meter?.state), ["spent", "spent"]);
  assert.equal((await meter.poolState(global, NOW)).spent, 900_000);
  // Settled later at what it cost, the room comes back.
  if (abandoned.ok) await meter.settle(abandoned.id, 100_000, NOW);
  served.length = 0;
  await run("a", async (tier) => served.push(tier));
  assert.deepEqual(served, ["plus"]);
});
