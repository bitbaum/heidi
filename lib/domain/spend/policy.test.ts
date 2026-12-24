import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { NO_LOSS, type MoneyPolicy } from "@bitbaum/adminkit/spend";
import { MODEL_SHARE, spendCapMicro } from "../../config/spend.ts";
import * as schema from "../../db/schema.ts";
import type { Tier } from "../../pay/tier.ts";
import { capFromPaid } from "./cap.ts";
import { metered, recordCallForTest } from "./gate.ts";
import { spendMeterOn } from "./meter.ts";
import { planCeilingMicro } from "./policy.ts";

/**
 * THE OWNER'S MONEY POLICY (2026-12-23): nobody who does not pay reaches a
 * billed model until a loss budget is set, and then never past it, per
 * person and in total, with requests arriving together.
 */
const NOW = new Date("2026-12-23T10:00:00.000Z");
const CHF = 1_000_000;
const PAID = [{ model: "vendor/paid-model", provider: { id: "openrouter", paid: true } }];
/** 1/2 dollars a million; a dollar is a franc in tests. A chat hold is CHF 0.114. */
const PRICE = { HEIDI_METER_USD_PER_M: "vendor/paid-model=1/2" };
const call = () => ({ t: 0, app: "HEIDI", provider: "openrouter", model: "vendor/paid-model", outcome: "served" as const, paid: true, byok: false, inputTokens: 100_000, outputTokens: 0 });

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  return spendMeterOn(drizzle(pg, { schema }) as never);
}

const budget = (more: Partial<MoneyPolicy> = {}): MoneyPolicy => ({ keepPercent: 88, lossMicro: CHF, perPersonMicro: 300_000, until: "2027-06-30", ...more });

/** One free account's chat turn that costs CHF 0.10 when it is served by a billed model. */
async function turn(meter: ReturnType<typeof spendMeterOn>, actorId: string | null, policyOf: () => Promise<MoneyPolicy>, tier: Tier = "free") {
  let served: Tier | null = null;
  const { meter: note } = await metered(
    { actorId, tier },
    "chat",
    async (route) => {
      served = route;
      if (route !== "free") recordCallForTest(call());
    },
    { meter, chain: PAID, env: PRICE, now: NOW, database: true, capOf: async () => 0, poolsOf: async () => [], policyOf, usage: { add: async () => undefined } as never },
  );
  return { served: served as Tier | null, note };
}

test("the policy nobody set is the decided one: 12% of what somebody paid, under the plan's ceiling", () => {
  assert.equal(100 - NO_LOSS.keepPercent, MODEL_SHARE * 100);
  for (const tier of ["plus", "max"] as const) assert.equal(planCeilingMicro(tier), spendCapMicro(tier));
  assert.equal(capFromPaid("plus", 15 * CHF), 1_800_000);
});

test("the owner's share moves the cap, and it never passes what the person paid", () => {
  const half = budget({ keepPercent: 50, lossMicro: 0, perPersonMicro: 0, until: null });
  assert.equal(capFromPaid("plus", 9 * CHF, half), 4.5 * CHF);
  assert.equal(capFromPaid("free", 9 * CHF, half), 0);
});

test("without a loss budget a free account stays on the free route, and so does one whose budget is over", async () => {
  const meter = await database();
  for (const policy of [NO_LOSS, budget({ until: "2026-12-22" })]) {
    assert.deepEqual(await turn(meter, "a", async () => policy), { served: "free", note: null });
  }
  assert.deepEqual(await turn(meter, "a", async () => Promise.reject(new Error("unreadable"))), { served: "free", note: null });
  assert.equal((await meter.poolState({ kind: "global", cap: 0 }, NOW)).spent, 0);
});

test("a loss budget serves free accounts until their own share is used, quietly; a visitor never draws on it", async () => {
  const meter = await database();
  const policyOf = async () => budget();
  assert.deepEqual(await turn(meter, null, policyOf), { served: "free", note: null });
  const routes: (Tier | null)[] = [];
  for (let i = 0; i < 4; i++) routes.push((await turn(meter, "a", policyOf)).served);
  // 0.10 + 0.10 spent, and the third hold of 0.114 no longer fits in 0.30.
  assert.deepEqual(routes, ["plus", "plus", "free", "free"]);
  assert.equal((await turn(meter, "a", policyOf)).note, null);
});

test("many free accounts at once never hold more than the loss budget together, and paying people are outside it", async () => {
  const meter = await database();
  await meter.reserve("payer", "chat", 5 * CHF, 10 * CHF, NOW, { tier: "plus" });
  const cap = 400_000;
  const all = await Promise.all(Array.from({ length: 8 }, (_, i) => turn(meter, `p${i}`, async () => budget({ lossMicro: cap }))));
  const served = all.filter((t) => t.served === "plus").length;
  assert.ok(served >= 1 && served <= 4, `${served} served`);
  assert.ok((await meter.poolState({ kind: "loss", cap }, NOW)).spent <= cap);
});

test("somebody on a paid tier who paid nothing does not draw on the loss budget", async () => {
  const meter = await database();
  const t = await turn(meter, "invited", async () => budget(), "plus");
  assert.equal(t.served, "free");
  assert.equal(t.note?.state, "spent");
});
