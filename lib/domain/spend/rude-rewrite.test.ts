import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../../db/schema.ts";
import type { Run } from "../../db/run.ts";
import { spendCapMicro } from "../../config/spend.ts";
import { VARIETY } from "../../variety/active.ts";
import { writingCap } from "../exchange/assist.ts";
import { rewriter, type ToneDeps } from "../exchange/tone.ts";
import type { Complete } from "../stammtisch/mediate.ts";
import { dayOf } from "../stammtisch/unlock.ts";
import { add } from "../usage-meter.ts";
import { meteredOn, servedTier } from "./gate.ts";
import { spendMeterOn } from "./meter.ts";

/**
 * THE RUDE-LINE REWRITE STAYS FREE (decided with the meter): making a rude
 * line kind is never held back by the writing-help countdown and never by the
 * franc meter, and it debits neither.
 */
const NOW = Date.UTC(2026, 11, 7, 12);

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  const run: Run = async (text, params) => (await pg.query<Record<string, unknown>>(text, [...params])).rows;
  return { pg, run, meter: spendMeterOn(drizzle(pg, { schema }) as never) };
}

const KIND = JSON.stringify({ rude: true, playful: "You are a puzzle I have not solved yet 😄", calm: "I see it differently, shall we try again?" });
const complete: Complete = async (args) => {
  const prompt = String(args.messages[0]?.content ?? "");
  // The second pass affirms both versions (the shape `tone.test.ts` uses).
  if (/^VERSION \d+:$/m.test(prompt)) return { text: JSON.stringify({ lang: "xx", ok: [true, true] }) };
  return { text: KIND };
};
const link = (model: string, provider: object) => ({ provider, model });
const gateOn = (chain: unknown[]) =>
  rewriter({ pack: VARIETY, chain: { chain: chain as ToneDeps["chain"]["chain"], env: {}, own: false }, cap: 30, checkCap: 300, secret: "s", complete });

test("a rude line is still made kind with no writing help left and the franc meter spent, and neither is debited", async () => {
  const { pg, run, meter } = await database();
  const actor = "plus-holder";
  // Today's writing help is used up, to the last tap of Plus.
  await add(run, actor, "writing-assists", dayOf(NOW), writingCap({}, "plus"));
  // And the franc meter is at its cap.
  const full = await meter.reserve(actor, "chat", spendCapMicro("plus"), spendCapMicro("plus"), new Date(NOW));
  assert.ok(full.ok);
  assert.equal(await servedTier({ actorId: actor, tier: "plus" }, { meter, now: new Date(NOW), database: true }), "free");

  const ledger = async () => (await pg.query<{ n: number; micro: string }>("select count(*)::int as n, coalesce(sum(micro), 0) as micro from spend_ledger where actor_id = $1", [actor])).rows[0]!;
  const writing = async () => Number((await run("select amount from usage_meter where actor_id = $1 and kind = 'writing-assists'", [actor]))[0]?.amount);
  const before = { ledger: await ledger(), writing: await writing() };

  // The gate's own chain: free links only, as wired.
  const free = [link("small", { id: "groq", paid: false })];
  const verdict = await meteredOn(actor, "tone", free, () => gateOn(free)(run, actor, "You are useless, just give up.", NOW, { conversation: "c1" }), { meter, database: true, tierOf: async () => "plus" });
  assert.equal(verdict.status, "nicer");
  if (verdict.status === "nicer") assert.equal(verdict.options.length, 2);

  // Even if a billed link were ever put on that chain, a spent meter does not hold the line back.
  const billed = [link("vendor/paid-model", { id: "openrouter", paid: true })];
  const again = await meteredOn(actor, "tone", billed, () => gateOn(billed)(run, actor, "Nobody wants you here, go away.", NOW, { conversation: "c1" }), {
    meter,
    database: true,
    now: new Date(NOW),
    tierOf: async () => "plus",
  });
  assert.equal(again.status, "nicer");

  assert.deepEqual(await ledger(), before.ledger, "the franc ledger has no new row and no new amount");
  assert.equal(await writing(), before.writing, "the writing-help count did not move");
});
