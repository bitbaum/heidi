import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { computeReport } from "../../kits/metrics/compute.ts";
import { heidiFacts } from "./metrics-source.ts";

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

test("Heidi's tables become the kit's facts: invoices are MRR, model calls are cost, Heidi's own lines are not activity", async () => {
  const { pg, run } = await database();
  await pg.query(`insert into pay_subscriptions (actor_id, provider, subscription_id, status, plan_id) values ('plus-person', 'stripe', 'sub_p', 'active', 'plus-month')`);
  await pg.query(`insert into revenue_ledger (id, subscription_id, source, amount, currency, covers_from, covers_until) values ('stripe:in_p', 'sub_p', 'stripe-invoice', 1500, 'CHF', '2026-12-01T00:00:00Z', '2027-01-01T00:00:00Z')`);
  // Not francs: left out, the kit works in one currency.
  await pg.query(`insert into revenue_ledger (id, actor_id, source, amount, currency, covers_from, covers_until) values ('x', 'eur-person', 'stripe-invoice', 1500, 'EUR', '2026-12-01T00:00:00Z', '2027-01-01T00:00:00Z')`);
  const spend = (micro: number, opts: { payer?: string; state?: string } = {}) =>
    pg.query(`insert into spend_ledger (actor_id, kind, micro, state, payer, tier, created_at) values ('plus-person', 'chat', $1, $2, $3, 'plus', $4)`, [micro, opts.state ?? "committed", opts.payer ?? "heidi", "2026-11-10T09:00:00Z"]);
  await spend(400_000);
  await spend(100_000);
  await spend(999_999, { state: "released" });
  await spend(5_000_000, { payer: "own-key" });
  const conv = (await pg.query(`insert into conversations (actor_id, title, locale) values ('plus-person', '', 'en') returning id`)).rows[0] as { id: string };
  const say = (author: string, when: string) => pg.query(`insert into conversation_messages (conversation_id, author_id, body, created_at) values ($1, $2, 'x', $3)`, [conv.id, author, when]);
  await say("plus-person", ago(40));
  await say("plus-person", ago(1));
  await say("plus-person", ago(1));
  await say("heidi", ago(1));

  const facts = await heidiFacts(run, NOW, 3, {});
  assert.deepEqual(
    facts.payments.map((p) => [p.customer, p.amount, p.kind]),
    [["plus-person", 1500, "recurring"]],
  );
  assert.equal(facts.costs.length, 1, "one day of calls");
  assert.equal(facts.costs[0]!.amount, 50, "CHF 0.50 of model calls is 50 rappen; released holds and own keys are not Heidi's cost");
  assert.equal(facts.activity.length, 2, "one row per person per day; Heidi's lines are not a person");
  assert.deepEqual(facts.signups.map((s) => s.actor), ["plus-person"]);

  const report = computeReport(facts, NOW, 3);
  assert.equal(report.metrics.mrr.value, 1500);
  assert.equal(report.metrics.cogs.value, 50);
  assert.equal(report.metrics.mau.value, 1);
});

test("sign-ups are accounts made, under the id Heidi's rows use; an account that never chatted still counts", async () => {
  const { pg, run } = await database();
  const user = (id: string, when: string) => pg.query(`insert into users (id, email, created_at, updated_at) values ($1, $2, $3, $3)`, [id, `${id}@example.invalid`, when]);
  const way = (user: string, provider: string, account: string, when: string) =>
    pg.query(`insert into accounts (id, account_id, provider_id, user_id, created_at, updated_at) values ($1, $2, $3, $4, $5, $5)`, [`${user}-${provider}`, account, provider, user, when]);
  await user("u-practice", ago(5));
  await way("u-practice", "credential", "u-practice", ago(5));
  await user("u-legacy", ago(3));
  await way("u-legacy", "orangecat", "oc-sub-1", ago(3));
  await way("u-legacy", "credential", "u-legacy", ago(2));
  await user("u-old", ago(400));
  // Wrote before the account existed: counts from the first message.
  const conv = (await pg.query(`insert into conversations (actor_id, title, locale) values ('early-writer', '', 'en') returning id`)).rows[0] as { id: string };
  await pg.query(`insert into conversation_messages (conversation_id, author_id, body, created_at) values ($1, 'early-writer', 'x', $2)`, [conv.id, ago(10)]);
  await user("early-writer", ago(1));

  const facts = await heidiFacts(run, NOW, 3, {});
  const got = Object.fromEntries(facts.signups.map((s) => [s.actor, s.at.toISOString()]));
  assert.deepEqual(Object.keys(got).sort(), ["early-writer", "oc-sub-1", "u-practice"]);
  assert.equal(got["early-writer"], ago(10));
  assert.equal(got["oc-sub-1"], ago(3));
});

test("activity is a saved message or a day on activity_days, one per person per day, never twice", async () => {
  const { pg, run } = await database();
  const conv = (await pg.query(`insert into conversations (actor_id, title, locale) values ('writer', '', 'en') returning id`)).rows[0] as { id: string };
  await pg.query(`insert into conversation_messages (conversation_id, author_id, body, created_at) values ($1, 'writer', 'x', $2)`, [conv.id, "2026-12-13T08:00:00Z"]);
  const used = (day: string, actor: string, surface: string) => pg.query(`insert into activity_days (day, actor_id, surface) values ($1, $2, $3)`, [day, actor, surface]);
  await used("2026-12-13", "writer", "chat"); // the same day as the message: one row
  await used("2026-12-13", "practiser", "practice");
  await used("2026-12-13", "practiser", "reading"); // two surfaces, one day: one row
  await used("2026-12-12", "practiser", "speaking");
  await used("2026-08-01", "old", "practice"); // outside the window

  const facts = await heidiFacts(run, NOW, 3, {});
  const rows = facts.activity.map((a) => `${a.actor} ${a.at.toISOString().slice(0, 10)}`).sort();
  assert.deepEqual(rows, ["practiser 2026-12-12", "practiser 2026-12-13", "writer 2026-12-13"]);
  assert.equal(computeReport(facts, NOW, 3).metrics.mau.value, 2, "someone who only practises is active");
});

test("costs and cash the owner enters reach the board: entered once, counted every month, stopped and removed", async () => {
  const { run } = await database();
  const { addEntry, entries, removeEntry, stopEntry } = await import("./costs.ts");
  const at = (s: string) => new Date(`${s}T00:00:00.000Z`);
  const server = await addEntry(run, { kind: "recurring", preset: "hosting", note: "Server", amount: 2000, everyMonths: 1, since: at("2026-09-01") }, "owner", NOW);
  const ad = await addEntry(run, { kind: "once", preset: "marketing", note: "Ad", amount: 50000, on: at("2026-11-05") }, "owner", NOW);
  await addEntry(run, { kind: "cash", amount: 4_000_000, on: at("2026-10-01") }, "owner", NOW);
  await addEntry(run, { kind: "cash", amount: 3_000_000, on: at("2026-12-01") }, "owner", NOW);
  assert.ok(server && ad);
  // Refused: an unknown preset, nothing, a date in the future.
  assert.equal(await addEntry(run, { kind: "once", preset: "yacht", note: "", amount: 1, on: at("2026-11-01") }, "owner", NOW), null);
  assert.equal(await addEntry(run, { kind: "cash", amount: 0, on: at("2026-11-01") }, "owner", NOW), null);
  assert.equal(await addEntry(run, { kind: "once", preset: "tools", note: "", amount: 100, on: at("2027-03-01") }, "owner", NOW), null);

  let facts = await heidiFacts(run, NOW, 4, {});
  assert.deepEqual(facts.cash, { balance: 3_000_000, at: at("2026-12-01") }, "the latest balance");
  assert.equal(facts.costs.filter((c) => c.category === "cogs.hosting").length, 4, "September to December");
  let report = computeReport(facts, NOW, 4);
  assert.equal(report.metrics.cogs.value, 2000, "November's server");
  assert.equal(report.metrics.opex.value, 50000, "November's ad");
  assert.ok(report.metrics.runway.value! > 0);

  await stopEntry(run, server!, at("2026-11-01"));
  await removeEntry(run, ad!);
  facts = await heidiFacts(run, NOW, 4, {});
  report = computeReport(facts, NOW, 4);
  assert.equal(report.metrics.cogs.value, 0, "stopped before November");
  assert.equal(report.metrics.opex.value, 0, "removed");
  assert.equal((await entries(run)).length, 3);
});

test("explain this month: free links only, even with paid models switched on; a different model on each try; at most three calls", async () => {
  const { run } = await database();
  const { explainHeidiMonth, ATTEMPTS } = await import("./explain.ts");
  const { chainFor } = await import("../model/chain.ts");
  // Paid models named and allowed: the owner's button must still never reach them.
  const env = { GROQ_API_KEY: "g", OPENROUTER_API_KEY: "o", HEIDI_PASS_MODELS: "vendor/paid-one", AI_PAID_DISABLED: "0", HEIDI_AI_PAID_OK: "1" };
  const free = chainFor("free", env);
  assert.ok(free.length >= 2);
  const offered: unknown[][] = [];
  const result = await explainHeidiMonth(run, { writeIn: "English", numbers: "en" }, {
    now: NOW,
    env,
    complete: (async (args: { chain: unknown[] }) => {
      offered.push(args.chain);
      return { text: "Revenue rose 400% in a month.", id: `m/${offered.length}`, link: args.chain[0], toolCalls: [], raw: null };
    }) as never,
  });
  assert.equal(offered.length, Math.min(ATTEMPTS, free.length));
  const key = (link: unknown) => { const l = link as { provider: { id: string }; model: string }; return `${l.provider.id}/${l.model}`; };
  const freeKeys = new Set(free.map(key));
  for (const chain of offered) for (const link of chain) assert.ok(freeKeys.has(key(link)), `only links of the free chain, not ${key(link)}`);
  assert.equal(offered[1]!.length, offered[0]!.length - 1, "the model that answered is not asked again");
  assert.equal(result.status, "facts-only", "400% is in no figure: thrown away");
});
