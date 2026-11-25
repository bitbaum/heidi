import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { slidingWindow } from "@bitbaum/limitkit";
import { KEEP_MS, bucketOf, carry, fits, hit, opensAt, resultOf, sweep, sweepDue, used } from "./limit-counter.ts";
import type { Run } from "../db/run.ts";

/**
 * The counter behind a signed-in learner's allowance, against a real Postgres
 * (in process), with the schema built from the migration files the deploy
 * applies. No clock is read: every call is given its `now`.
 */
const DIR = new URL("../../drizzle/", import.meta.url);
const FILES = readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort();
const MIGRATION = "0017_rate_limits.sql";

const RULE = { limit: 5, windowMs: 60_000 };
/** The start of a bucket, so the arithmetic below reads plainly. */
const T0 = bucketOf(RULE, 1_800_000_000_000);

describe("the arithmetic", () => {
  test("the previous bucket counts in full at a bucket's start and not at all at its end", () => {
    assert.equal(carry(RULE, T0), 1);
    assert.equal(carry(RULE, T0 + 30_000), 0.5);
    assert.ok(carry(RULE, T0 + 59_999) < 0.001);
    assert.equal(used(RULE, { current: 2, previous: 4 }, T0 + 30_000), 4);
  });

  test("a refusal says when the window opens, from the counters and not from a guess", () => {
    // Full bucket: nothing opens before the bucket ends.
    const full = opensAt(RULE, { current: 5, previous: 0 }, T0 + 10_000);
    assert.ok(full > T0 + 60_000 && full <= T0 + 72_001, String(full - T0));
    assert.ok(fits(RULE, { current: 0, previous: 5 }, full), "a whole place is free at the time it names");
    assert.ok(!fits(RULE, { current: 0, previous: 5 }, full - 1_000));
    // Carried over: 5 in the last bucket, refused at its very start, opens when one of the five has faded.
    const carried = opensAt(RULE, { current: 0, previous: 5 }, T0);
    assert.ok(carried > T0 && carried <= T0 + 60_000);
    assert.ok(fits(RULE, { current: 0, previous: 5 }, carried), "it is open at the time it names");
    assert.ok(!fits(RULE, { current: 0, previous: 5 }, carried - 1_000), "and not a second sooner");
    const refused = resultOf(RULE, { current: 5, previous: 0 }, false, T0 + 10_000);
    assert.equal(refused.allowed, false);
    assert.equal(refused.remaining, 0);
    assert.equal(refused.retryAfterSeconds, Math.ceil((refused.resetAt - (T0 + 10_000)) / 1000));
  });

  test("an allowed hit reports what is left after it", () => {
    assert.deepEqual(resultOf(RULE, { current: 0, previous: 0 }, true, T0), { allowed: true, limit: 5, remaining: 4, resetAt: T0, retryAfterSeconds: 0 });
  });

  test("the sweep is due once per interval, not once per request", () => {
    const state = { last: 0 };
    assert.equal(sweepDue(state, T0), true);
    assert.equal(sweepDue(state, T0 + 1), false);
    assert.equal(sweepDue(state, T0 + 60 * 60_000), true);
  });
});

describe("the counter in Postgres", () => {
  let db: PGlite;
  let statements = 0;
  const run: Run = async (text, params) => {
    statements += 1;
    return (await db.query<Record<string, unknown>>(text, [...params])).rows;
  };

  before(async () => {
    db = new PGlite();
    for (const file of FILES) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());

  test("the migration only adds: one new table and its index, nothing altered or dropped", () => {
    assert.ok(FILES.includes(MIGRATION));
    const sql = readFileSync(new URL(MIGRATION, DIR), "utf8");
    assert.match(sql, /CREATE TABLE "rate_limits"/);
    assert.match(sql, /CREATE INDEX "rate_limits_bucket_idx"/);
    assert.doesNotMatch(sql, /\b(DROP|ALTER|DELETE|UPDATE|TRUNCATE)\b/i);
  });

  test("the limit holds, a refusal counts nothing, and each request is one statement", async () => {
    statements = 0;
    const key = "chat:gsw-zh:alice";
    for (let i = 0; i < RULE.limit; i++) {
      const r = await hit(run, RULE, key, T0 + i);
      assert.equal(r.allowed, true, `hit ${i + 1}`);
      assert.equal(r.remaining, RULE.limit - i - 1);
    }
    for (let i = 0; i < 3; i++) assert.equal((await hit(run, RULE, key, T0 + 100 + i)).allowed, false);
    assert.equal(statements, RULE.limit + 3, "one round trip per request, allowed or refused");
    const { rows } = await db.query<{ count: number }>(`select count from rate_limits where key = $1`, [key]);
    assert.deepEqual(rows, [{ count: RULE.limit }], "refused requests were not counted");
  });

  test("one learner's use does not spend another's, nor another purpose's, nor another course's", async () => {
    for (let i = 0; i < RULE.limit + 1; i++) await hit(run, RULE, "speak:gsw-zh:bob", T0 + i);
    assert.equal((await hit(run, RULE, "speak:gsw-zh:carol", T0 + 10)).allowed, true);
    assert.equal((await hit(run, RULE, "chat:gsw-zh:bob", T0 + 10)).allowed, true);
    assert.equal((await hit(run, RULE, "speak:fr-ch:bob", T0 + 10)).allowed, true);
  });

  test("there is no second allowance at a bucket's edge, and it comes back as the window slides", async () => {
    const key = "edge:gsw-zh:dave";
    // Five at the very end of one bucket …
    for (let i = 0; i < RULE.limit; i++) assert.equal((await hit(run, RULE, key, T0 + 59_000 + i)).allowed, true);
    // … and the next bucket does not start with five more (a plain fixed window would).
    const next = T0 + 60_000;
    assert.equal((await hit(run, RULE, key, next)).allowed, false);
    assert.equal((await hit(run, RULE, key, next + 5_000)).allowed, false);
    // A fifth of the window later one place has come back, and only one.
    assert.equal((await hit(run, RULE, key, next + 12_100)).allowed, true);
    assert.equal((await hit(run, RULE, key, next + 12_200)).allowed, false);
    // A whole window after the last hit, the allowance is whole again.
    const later = T0 + 180_000;
    for (let i = 0; i < RULE.limit; i++) assert.equal((await hit(run, RULE, key, later + i)).allowed, true);
  });

  test("it never allows more than the in-memory sliding window it stands in for, over the same traffic", async () => {
    const memory = slidingWindow(RULE);
    let durable = 0;
    let inMemory = 0;
    // A hit every 7 seconds for six minutes: steady pressure above the limit.
    for (let t = 0; t < 360_000; t += 7_000) {
      if ((await hit(run, RULE, "compare:gsw-zh:erin", T0 + t)).allowed) durable += 1;
      if (memory.check("erin", T0 + t).allowed) inMemory += 1;
    }
    assert.ok(durable <= inMemory, `durable ${durable}, in memory ${inMemory}`);
    assert.ok(durable >= inMemory - 6, `a learner is not starved either: durable ${durable}, in memory ${inMemory}`);
  });

  test("simultaneous requests cannot share the last place", async () => {
    const key = "race:gsw-zh:frank";
    for (let i = 0; i < RULE.limit - 1; i++) await hit(run, RULE, key, T0 + i);
    const both = await Promise.all([hit(run, RULE, key, T0 + 50), hit(run, RULE, key, T0 + 50)]);
    assert.equal(both.filter((r) => r.allowed).length, 1);
  });

  test("a deploy does not reset it: a second process reads the same counters", async () => {
    const key = "deploy:gsw-zh:gina";
    for (let i = 0; i < RULE.limit; i++) await hit(run, RULE, key, T0 + i);
    // A new process has no memory of its own; it has `run` and nothing else.
    const fresh: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
    assert.equal((await hit(fresh, RULE, key, T0 + 1_000)).allowed, false);
  });

  test("the sweep removes only counters no decision can read any more, by the bucket index", async () => {
    const now = T0 + 10 * KEEP_MS;
    await hit(run, RULE, "sweep:gsw-zh:old", now - KEEP_MS - RULE.windowMs * 2);
    await hit(run, RULE, "sweep:gsw-zh:new", now - 1_000);
    await sweep(run, now);
    const { rows } = await db.query<{ key: string }>(`select key from rate_limits where key like 'sweep:%' order by key`);
    assert.deepEqual(rows, [{ key: "sweep:gsw-zh:new" }]);
    const plan = await db.query<{ "QUERY PLAN": string }>(`explain delete from rate_limits where bucket < 1`);
    assert.ok(plan.rows.length > 0);
    const index = await db.query<{ indexdef: string }>(`select indexdef from pg_indexes where tablename = 'rate_limits' order by indexname`);
    assert.equal(index.rows.length, 2, "the primary key for the decision, the bucket index for the sweep");
  });
});
