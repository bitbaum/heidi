import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { readout } from "../../kits/metrics/readout.ts";
import { toFeed, FEED_SCHEMA } from "../../kits/metrics/feed.ts";
import { addEntry, costFacts, entries } from "./costs.ts";
import { hashKey, listShares, makeShare, revokeShare, readWithKey } from "./shares.ts";

const NOW = new Date("2026-12-14T12:00:00.000Z");
const later = (s: number) => new Date(NOW.getTime() + s * 1000);

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await pg.exec(statement);
  }
  const run = async (text: string, params: readonly unknown[]) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
  return { pg, run };
}

test("a key: shown once, stored as a hash, one read per ten seconds, revoked at once, expired on its date", async () => {
  const { pg, run } = await database();
  assert.equal(await makeShare(run, { label: " ", lens: "lender", days: null }, "owner", NOW), null, "a reader's name is needed");
  assert.equal(await makeShare(run, { label: "Bank", lens: "nonsense", days: null }, "owner", NOW), null, "an unknown lens is refused");
  const made = (await makeShare(run, { label: "Bank", lens: "lender", days: 30 }, "owner", NOW))!;
  assert.match(made.key, /^mk_[A-Za-z0-9_-]{43}$/);
  const stored = (await pg.query(`select token_hash from metric_shares`)).rows as { token_hash: string }[];
  assert.equal(stored[0]!.token_hash, hashKey(made.key));
  assert.ok(!JSON.stringify(stored).includes(made.key.slice(3)), "the key itself is not stored");

  const first = await readWithKey(run, made.key, NOW);
  assert.deepEqual(first, { ok: true, share: { id: made.id, label: "Bank", lens: "lender" } });
  assert.deepEqual(await readWithKey(run, made.key, later(5)), { ok: false, reason: "wait" });
  assert.equal((await readWithKey(run, made.key, later(10))).ok, true);
  assert.deepEqual(await readWithKey(run, "mk_wrong", later(30)), { ok: false, reason: "denied" });
  assert.deepEqual(await readWithKey(run, made.key, later(31 * 86_400)), { ok: false, reason: "denied" }, "expired");

  await revokeShare(run, made.id, later(20));
  assert.deepEqual(await readWithKey(run, made.key, later(40)), { ok: false, reason: "denied" }, "revoked");
  const [listed] = await listShares(run);
  assert.equal(listed!.uses, 2);
  assert.ok(listed!.revokedAt);
});

test("team and loans entered by the owner reach the lender's figures", async () => {
  const { run } = await database();
  assert.equal(await addEntry(run, { kind: "loan", lender: "", balance: 100, on: NOW, detail: {} }, "owner", NOW), null);
  assert.equal(await addEntry(run, { kind: "loan", lender: "Bank", balance: 100, on: NOW, detail: { rate: 140 } }, "owner", NOW), null, "a rate over 100% is a typo");
  await addEntry(run, { kind: "team", fte: 1.5, on: new Date("2026-01-01") }, "owner", NOW);
  await addEntry(run, { kind: "cash", amount: 600_000, on: new Date("2026-12-01") }, "owner", NOW);
  await addEntry(run, { kind: "loan", lender: "Bank", balance: 300_000, on: new Date("2026-06-01"), detail: { service: 9_000, minCash: 400_000 } }, "owner", NOW);
  await addEntry(run, { kind: "loan", lender: "Bank", balance: 250_000, on: new Date("2026-12-01"), detail: { service: 9_000, minCash: 400_000 } }, "owner", NOW);
  const facts = costFacts(await entries(run), NOW);
  assert.deepEqual(facts.headcount, [{ at: new Date("2026-01-01"), fte: 1.5 }]);
  const r = readout({ currency: "CHF", payments: [], costs: facts.costs, signups: [], activity: [], cash: facts.cash, headcount: facts.headcount, loans: facts.loans }, NOW);
  assert.equal(r.readings.debt!.metric.value, 250_000, "the latest balance of the one lender, not both entries");
  assert.equal(r.readings.debtService!.metric.value, 9_000);
  assert.equal(r.readings.covenantHeadroom!.metric.value, 50, "cash 600 000 over a 400 000 minimum");
  assert.equal(r.readings.headcount!.metric.value, 1.5);
  const feed = toFeed(r, { company: "Test", lens: "lender", generatedAt: NOW });
  assert.equal(feed.schema, FEED_SCHEMA);
  assert.ok(feed.metrics.every((m) => ["capital", "growth", "retention", "efficiency", "unit"].includes(m.domain)), "a lender's key shows the lender's domains");
  assert.ok(feed.metrics.find((m) => m.id === "covenantHeadroom")!.formula.includes("Bank"));
});
