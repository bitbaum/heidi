import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../../db/schema.ts";
import { spendCapMicro, SPEND_WINDOW_MS } from "../../config/spend.ts";
import { metered, recordCallForTest, servedTier, BUDGETS } from "./gate.ts";
import { spendMeterOn } from "./meter.ts";
import { billable, costMicro, DEAREST, holdMicro, microOf, rateOf } from "./price.ts";

const DAY = 86_400_000;
/** The tier's ceiling as the cap: what a person paying full price gets (`cap.ts`, which has its own tests). */
const tierCap = async (_actorId: string, tier: "free" | "plus" | "max") => spendCapMicro(tier);
const NOW = new Date("2026-12-07T10:00:00.000Z");

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  const db = drizzle(pg, { schema });
  return { pg, meter: spendMeterOn(db as never) };
}

/** A route with one billed link, priced by the owner's table so the sums below are round. */
const PAID = [{ model: "vendor/paid-model", provider: { id: "openrouter", paid: true } }];
const FREE = [{ model: "vendor/free-model", provider: { id: "groq" } }];
const ENV = { HEIDI_METER_USD_PER_M: "vendor/paid-model=1/2" };
/** One served call on the billed link: 100,000 in and 50,000 out at 1/2 dollars a million is CHF 0.20. */
const call = (input = 100_000, output = 50_000) => ({ t: 0, app: "HEIDI", provider: "openrouter", model: "vendor/paid-model", outcome: "served" as const, paid: true, byok: false, inputTokens: input, outputTokens: output });

test("the caps are Plus 1.80 and Max 2.95 francs in thirty days, and free has none", () => {
  assert.equal(spendCapMicro("plus"), 1_800_000);
  assert.equal(spendCapMicro("max"), 2_950_000);
  assert.equal(spendCapMicro("free"), 0);
  assert.equal(SPEND_WINDOW_MS, 30 * DAY);
});

test("only a call that bills Heidi has a price; an unpriced model is counted at the dearest, never at nothing", () => {
  assert.equal(billable({ provider: "groq", paid: false }), false);
  assert.equal(billable({ provider: "groq-pass", paid: false }), true);
  assert.equal(billable({ provider: "openrouter", paid: true }), true);
  assert.equal(billable({ provider: "openrouter", paid: true, byok: true }), false);
  assert.equal(costMicro({ provider: "groq", model: "m", paid: false, inputTokens: 1e6, outputTokens: 1e6 }, { input: 0, output: 0 }), 0);
  assert.deepEqual(rateOf("openrouter", "nobody/priced-this", {}), DEAREST);
  assert.deepEqual(rateOf("openrouter", "vendor/paid-model", ENV), { input: 1, output: 2 });
  assert.equal(costMicro(call(), { input: 0, output: 0 }, ENV), 200_000);
  // No token count on the answer: the most the call can have used.
  assert.equal(costMicro({ provider: "openrouter", model: "vendor/paid-model", paid: true }, { input: 1_000_000, output: 0 }, ENV), 1_000_000);
  // A dollar is a franc until the owner says otherwise, and a fraction is rounded up.
  assert.equal(microOf({ input: 1, output: 0 }, { input: 1, output: 0 }, {}), 1);
  assert.equal(microOf({ input: 1, output: 0 }, { input: 1_000_000, output: 0 }, { HEIDI_USD_CHF: "0.8" }), 800_000);
  assert.equal(holdMicro(FREE, BUDGETS.chat, ENV), 0);
  assert.equal(holdMicro([...FREE, ...PAID], { tokens: { input: 100_000, output: 50_000 }, calls: 3 }, ENV), 600_000);
});

test("a Plus user cannot spend above CHF 1.80 in thirty days, and gets room back as the window moves", async () => {
  const { meter } = await database();
  const cap = spendCapMicro("plus");
  for (let i = 0; i < 9; i++) {
    const held = await meter.reserve("plus-user", "chat", 200_000, cap, new Date(NOW.getTime() + i * 60_000));
    assert.equal(held.ok, true, `turn ${i + 1}`);
    if (held.ok) await meter.settle(held.id, 200_000);
  }
  assert.equal((await meter.state("plus-user", new Date(NOW.getTime() + DAY))).spent, 1_800_000);
  const refused = await meter.reserve("plus-user", "chat", 1, cap, new Date(NOW.getTime() + DAY));
  assert.equal(refused.ok, false);
  if (!refused.ok) assert.equal(refused.resetsAt.toISOString(), new Date(NOW.getTime() + 30 * DAY).toISOString());
  // Renewing, a gift or invite days change nothing: only time does.
  assert.equal((await meter.reserve("plus-user", "chat", 1, cap, new Date(NOW.getTime() + 29 * DAY))).ok, false);
  assert.equal((await meter.reserve("plus-user", "chat", 200_000, cap, new Date(NOW.getTime() + 30 * DAY + 1))).ok, true);
});

test("a Max user cannot spend above CHF 2.95 in thirty days", async () => {
  const { meter } = await database();
  const cap = spendCapMicro("max");
  const first = await meter.reserve("max-user", "chat", 2_950_000, cap, NOW);
  assert.equal(first.ok, true);
  assert.equal((await meter.reserve("max-user", "chat", 1, cap, NOW)).ok, false);
  // The same spending would have been refused on Plus.
  assert.equal((await meter.reserve("other", "chat", 2_950_000, spendCapMicro("plus"), NOW)).ok, false);
});

test("two reserves at once cannot both commit past the cap", async () => {
  const { meter } = await database();
  const cap = spendCapMicro("plus");
  const held = await Promise.all(Array.from({ length: 6 }, () => meter.reserve("racer", "chat", 500_000, cap, NOW)));
  // 6 x 0.50 was asked of 1.80: three fit, three are refused, whichever arrive first.
  assert.equal(held.filter((r) => r.ok).length, 3);
  for (const r of held) if (r.ok) await meter.settle(r.id, 500_000, NOW);
  assert.equal((await meter.state("racer", NOW)).spent, 1_500_000);
  assert.equal((await meter.reserve("racer", "chat", 400_000, cap, NOW)).ok, false);
});

test("a hold is settled once, to what the work cost; an unsettled one keeps counting in full", async () => {
  const { meter } = await database();
  const cap = spendCapMicro("plus");
  const a = await meter.reserve("p", "chat", 600_000, cap, NOW);
  const b = await meter.reserve("p", "chat", 600_000, cap, NOW);
  const c = await meter.reserve("p", "chat", 600_000, cap, NOW);
  assert.ok(a.ok && b.ok && c.ok);
  if (!(a.ok && b.ok && c.ok)) return;
  await meter.settle(a.id, 50_000, NOW); // cost less than the hold
  await meter.settle(a.id, 600_000, NOW); // a second settle changes nothing
  await meter.settle(b.id, 0, NOW); // no billed model answered: released
  // c was never settled (the process died): its whole hold still counts.
  assert.equal((await meter.state("p", NOW)).spent, 650_000);
});

test("metered: the work runs on the person's tier inside the cap and is charged what its billed calls cost", async () => {
  const { meter } = await database();
  const deps = { capOf: tierCap, meter, chain: PAID, env: ENV, now: NOW, database: true };
  const ran = await metered({ actorId: "u", tier: "plus" }, "chat", async (tier) => {
    recordCallForTest(call());
    recordCallForTest({ ...call(), provider: "groq", paid: false }); // a free link answered too: costs nothing
    recordCallForTest({ ...call(), outcome: "failed" });
    return tier;
  }, deps);
  assert.deepEqual(ran, { result: "plus", meter: null });
  assert.equal((await meter.state("u", NOW)).spent, 200_000);
});

test("metered: at the cap the billed call is not made, the work runs on the free route, and the caller is told", async () => {
  const { meter } = await database();
  const cap = spendCapMicro("plus");
  const full = await meter.reserve("u", "chat", cap, cap, NOW);
  assert.ok(full.ok);
  const ran = await metered({ actorId: "u", tier: "plus" }, "chat", async (tier) => tier, { capOf: tierCap, meter, chain: PAID, env: ENV, now: NOW, database: true });
  assert.equal(ran.result, "free");
  assert.equal(ran.meter?.state, "spent");
  assert.equal(ran.meter?.resetsAt, new Date(NOW.getTime() + 30 * DAY).toISOString());
  assert.equal((await meter.state("u", NOW)).spent, cap, "nothing more was held or charged");
  assert.equal(await servedTier({ actorId: "u", tier: "plus" }, { capOf: tierCap, meter, now: NOW, database: true }), "free");
  assert.equal(await servedTier({ actorId: "fresh", tier: "max" }, { capOf: tierCap, meter, now: NOW, database: true }), "max");
});

test("metered: writing help and tone checks debit the same ledger as the chat, under the one cap", async () => {
  const { pg, meter } = await database();
  const deps = { capOf: tierCap, meter, chain: PAID, env: ENV, now: NOW, database: true };
  const spend = (kind: "chat" | "writing" | "tone", input: number) => metered({ actorId: "w", tier: "plus" }, kind, async () => recordCallForTest(call(input, 0)), deps);
  await spend("chat", 1_000_000);
  await spend("writing", 400_000);
  await spend("tone", 395_000);
  const rows = await pg.query<{ kind: string; micro: string }>("select kind, micro from spend_ledger where actor_id = 'w' order by created_at, kind");
  assert.deepEqual(rows.rows.map((r) => [r.kind, Number(r.micro)]).sort(), [["chat", 1_000_000], ["tone", 395_000], ["writing", 400_000]]);
  assert.equal((await meter.state("w", NOW)).spent, 1_795_000);
  // Half a rappen is left: the next writing tap's hold (about one rappen) does not fit, so it is served as free and told so.
  const next = await metered({ actorId: "w", tier: "plus" }, "writing", async (tier) => tier, deps);
  assert.equal(next.result, "free");
  assert.equal(next.meter?.state, "spent");
});

test("metered: free, a brought key, and a route with no billed link reserve nothing", async () => {
  const { pg, meter } = await database();
  const base = { capOf: tierCap, meter, env: ENV, now: NOW, database: true };
  assert.equal((await metered({ actorId: "f", tier: "free" }, "chat", async (t) => t, { ...base, chain: PAID })).result, "free");
  assert.equal((await metered({ actorId: "k", tier: "max", ownKey: true }, "chat", async (t) => t, { ...base, chain: PAID })).result, "max");
  assert.equal((await metered({ actorId: "n", tier: "plus" }, "chat", async (t) => t, { ...base, chain: FREE })).result, "plus");
  assert.equal((await pg.query("select 1 from spend_ledger")).rows.length, 0);
});

test("metered: when the meter cannot be asked, nothing billed runs", async () => {
  const broken = { reserve: async () => Promise.reject(new Error("down")), settle: async () => undefined, state: async () => Promise.reject(new Error("down")) };
  const ran = await metered({ actorId: "u", tier: "max" }, "chat", async (tier) => tier, { capOf: tierCap, meter: broken as never, chain: PAID, env: ENV, database: true });
  assert.deepEqual(ran, { result: "free", meter: { state: "unavailable", resetsAt: null } });
});

test("metered: the work failing still settles what its calls cost", async () => {
  const { meter } = await database();
  await assert.rejects(
    metered({ actorId: "x", tier: "plus" }, "chat", async () => {
      recordCallForTest(call());
      throw new Error("the stream broke");
    }, { capOf: tierCap, meter, chain: PAID, env: ENV, now: NOW, database: true }),
  );
  assert.equal((await meter.state("x", NOW)).spent, 200_000);
});

test("voice and dictation are held on the same ledger once the owner has set what a unit costs, and not before", async () => {
  const { holdUnits, settleUnits, unitRateMicro } = await import("./units.ts");
  const { pg, meter } = await database();
  const who = { actorId: "v", tier: "plus" as const };
  // No rate set: counted by the unit caps only, nothing in francs.
  assert.equal(unitRateMicro("voice", {}), 0);
  assert.deepEqual(await holdUnits(who, "voice", 3, { capOf: tierCap, meter, env: {}, now: NOW }), { ok: true, id: null });
  assert.equal((await pg.query("select 1 from spend_ledger")).rows.length, 0);

  const env = { HEIDI_VOICE_CHF_PER_MINUTE: "0.50", HEIDI_DICTATION_CHF_PER_CLIP: "0.10" };
  const held = await holdUnits(who, "voice", 3, { capOf: tierCap, meter, env, now: NOW });
  assert.ok(held.ok && held.id);
  if (!held.ok) return;
  assert.equal((await meter.state("v", NOW)).spent, 1_500_000);
  // The clip came to half a minute: the hold becomes CHF 0.25.
  await settleUnits(held.id, "voice", 0.5, { meter, env, now: NOW });
  assert.equal((await meter.state("v", NOW)).spent, 250_000);
  const clip = await holdUnits(who, "dictation", 1, { capOf: tierCap, meter, env, now: NOW });
  assert.ok(clip.ok);
  if (clip.ok) await settleUnits(clip.id, "dictation", 1, { meter, env, now: NOW });
  assert.equal((await meter.state("v", NOW)).spent, 350_000);
  // The same cap as the chat's: three more minutes (1.50) do not fit under 1.80.
  assert.deepEqual(await holdUnits(who, "voice", 3, { capOf: tierCap, meter, env, now: NOW }), { ok: false });
  // Free is never held: it has no server voice and its dictation is counted by the day.
  assert.deepEqual(await holdUnits({ actorId: "f", tier: "free" }, "dictation", 1, { capOf: tierCap, meter, env, now: NOW }), { ok: true, id: null });
});
