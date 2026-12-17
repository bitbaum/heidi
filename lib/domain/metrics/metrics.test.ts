import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { ACTIVITY_KEEP_DAYS, answeredToday, recordActivity } from "./activity.ts";
import { audienceOf, browserStep, countFunnel, FUNNEL_STEPS, BROWSER_STEPS } from "./funnel.ts";
import { FRESH_WALK, recordModelDays, walkStep, type ModelTally } from "./model-days.ts";
import { countSignUp, isFirstSignUp } from "./sign-up.ts";
import { reportLinkForTest, recordingUsage } from "../spend/usage.ts";

const NOW = new Date("2026-12-17T10:00:00.000Z");

/** The real migrations, in order, into an in-process Postgres: the statements tested are the ones that ship. */
async function migrated(): Promise<{ run: Run }> {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  return { run: async (text, params) => (await pg.query(text, [...params])).rows as Record<string, unknown>[] };
}

test("a synced answer record says practice only when it holds an answer from today", () => {
  const today = NOW.getTime() - 60_000;
  const yesterday = NOW.getTime() - 24 * 3600_000;
  assert.equal(answeredToday({ "word:nöd": { seen: 1, at: today } }, NOW), true);
  assert.equal(answeredToday({ "word:nöd": { seen: 1, at: yesterday } }, NOW), false, "a page load re-sends old answers; that is no day of practice");
  assert.equal(answeredToday({}, NOW), false);
  assert.equal(answeredToday(null, NOW), false);
  assert.equal(answeredToday({ "word:x": { at: "today" } }, NOW), false);
});

test("activity: one row per person, day and surface however often they come back, none for nobody, and old days are swept", async () => {
  const { run } = await migrated();
  await recordActivity("a-1", "practice", "gsw-zh", { run, now: NOW });
  await recordActivity("a-1", "practice", "gsw-zh", { run, now: NOW });
  await recordActivity("a-1", "chat", "fr-ch", { run, now: NOW });
  await recordActivity(null, "chat", "gsw-zh", { run, now: NOW });
  const rows = await run(`select day::text as day, actor_id, surface, course from activity_days order by surface`, []);
  assert.deepEqual(rows, [
    { day: "2026-12-17", actor_id: "a-1", surface: "chat", course: "fr-ch" },
    { day: "2026-12-17", actor_id: "a-1", surface: "practice", course: "gsw-zh" },
  ]);
  // A day past keeping is gone once a later day is written.
  await run(`insert into activity_days (day, actor_id, surface, course) values ('2025-01-01', 'a-2', 'chat', 'gsw-zh')`, []);
  const later = new Date(NOW.getTime() + 24 * 3600_000);
  await recordActivity("a-1", "practice", "gsw-zh", { run, now: later });
  const [{ old }] = (await run(`select count(*)::int as old from activity_days where day < ($1::date - $2::int)`, [later.toISOString().slice(0, 10), ACTIVITY_KEEP_DAYS])) as { old: number }[];
  assert.equal(old, 0);
});

test("activity never throws: a broken database is a lost row, not a failed request", async () => {
  const broken: Run = async () => {
    throw new Error("down");
  };
  const errors = console.error;
  console.error = () => {};
  try {
    await recordActivity("a-1", "chat", "gsw-zh", { run: broken, now: NOW });
  } finally {
    console.error = errors;
  }
});

test("funnel: a browser may report only its own steps from the closed list", () => {
  assert.equal(browserStep("plans_view"), "plans_view");
  assert.equal(browserStep("paid"), null, "a payment is the server's to count");
  assert.equal(browserStep("signup_done"), null);
  assert.equal(browserStep("home:view"), null);
  assert.equal(browserStep({ step: "plans_view" }), null);
  for (const step of BROWSER_STEPS) assert.ok(FUNNEL_STEPS.includes(step));
  assert.equal(audienceOf(null, "free"), "guest");
  assert.equal(audienceOf("a-1", "plus"), "plus");
});

test("funnel: counts add up per day, step, course and audience, with nobody in them", async () => {
  const { run } = await migrated();
  await countFunnel("plans_view", "gsw-zh", "guest", { run, now: NOW });
  await countFunnel("plans_view", "gsw-zh", "guest", { run, now: NOW });
  await countFunnel("plans_view", "fr-ch", "free", { run, now: NOW });
  const rows = await run(`select day::text as day, step, course, audience, count from funnel_counts order by course`, []);
  assert.deepEqual(rows, [
    { day: "2026-12-17", step: "plans_view", course: "fr-ch", audience: "free", count: 1 },
    { day: "2026-12-17", step: "plans_view", course: "gsw-zh", audience: "guest", count: 2 },
  ]);
  const columns = (await run(`select column_name from information_schema.columns where table_name = 'funnel_counts'`, [])).map((r) => r.column_name);
  assert.deepEqual([...columns].sort(), ["audience", "count", "course", "day", "step"], "no column that could name a person");
});

test("a sign-up is counted once: the person's first way in, in the request that made them, never one added later", () => {
  const created = new Date("2026-12-17T10:00:00.000Z");
  const now = new Date(created.getTime() + 40);
  assert.equal(isFirstSignUp({ userCreatedAt: created, storedMethods: 0, now }), true, "a password sign-up, or an email link to a new address");
  assert.equal(isFirstSignUp({ userCreatedAt: created, storedMethods: 1, now }), false, "a second way in");
  assert.equal(isFirstSignUp({ userCreatedAt: created, storedMethods: 0, now: new Date(created.getTime() + 10 * 60_000) }), false, "a password added after an email-link sign-up");
  assert.equal(isFirstSignUp({ userCreatedAt: null, storedMethods: 0, now }), false, "nobody found");
});

test("signup_done is counted from the real account tables, once per person", async () => {
  const { run } = await migrated();
  await run(`insert into users (id, email, created_at) values ('u-1', 'a@example.org', $1)`, [NOW]);
  // accountkit asks just before the first method is stored: none is there yet.
  await countSignUp({ userId: "u-1" }, "it-ch", { run, now: NOW });
  await run(`insert into accounts (id, account_id, provider_id, user_id) values ('x-1', 'u-1', 'credential', 'u-1')`, []);
  // A provider added later is asked about with the first method stored: not a second sign-up.
  await countSignUp({ userId: "u-1" }, "it-ch", { run, now: NOW });
  const rows = await run(`select step, course, audience, count from funnel_counts`, []);
  assert.deepEqual(rows, [{ step: "signup_done", course: "it-ch", audience: "guest", count: 1 }]);
});

test("a walk: served first, served after a failure or a refusal, and calls = served_first + fell_back", () => {
  const tally: ModelTally = new Map();
  const events = [
    { outcome: "served", model: "m-1" },
    { outcome: "failed", model: "m-1" },
    { outcome: "refused", model: "m-2" },
    { outcome: "served", model: "m-3" },
    { outcome: "served", model: "m-1" },
  ] as const;
  events.reduce((walk, event) => walkStep(walk, tally, event), FRESH_WALK);
  assert.deepEqual(Object.fromEntries(tally), {
    "m-1": { calls: 2, servedFirst: 2, fellBack: 0 },
    "m-3": { calls: 1, servedFirst: 0, fellBack: 1 },
  });
  for (const c of tally.values()) assert.equal(c.calls, c.servedFirst + c.fellBack);
});

test("every recorded use writes which models served it, under its feature and tier, actor or not", async () => {
  const { run } = await migrated();
  const call = { provider: "groq", paid: false, byok: false };
  await recordingUsage({ kind: "account", id: "a-1", tier: "free" }, "chat", async () => {
    reportLinkForTest({ ...call, outcome: "failed", model: "first" });
    reportLinkForTest({ ...call, outcome: "served", model: "second" });
    reportLinkForTest({ ...call, outcome: "served", model: "first" });
  }, { now: NOW, modelRun: run, store: { add: async () => {}, usesOf: async () => 0, teaserSpent: async () => 0 } });
  // No actor, nested in nothing: still counted, tier unknown.
  await recordingUsage(null, "coach", async () => reportLinkForTest({ ...call, outcome: "served", model: "first" }), { now: NOW, modelRun: run });
  const rows = await run(`select day::text as day, feature, tier, model, calls, served_first, fell_back from ai_model_days order by feature, model`, []);
  assert.deepEqual(rows, [
    { day: "2026-12-17", feature: "chat", tier: "free", model: "first", calls: 1, served_first: 1, fell_back: 0 },
    { day: "2026-12-17", feature: "chat", tier: "free", model: "second", calls: 1, served_first: 0, fell_back: 1 },
    { day: "2026-12-17", feature: "coach", tier: "unknown", model: "first", calls: 1, served_first: 1, fell_back: 0 },
  ]);
  for (const r of rows) assert.equal(r.calls, Number(r.served_first) + Number(r.fell_back));
  // The same day again adds to the row rather than writing another.
  await recordModelDays("2026-12-17", "coach", "unknown", new Map([["first", { calls: 2, servedFirst: 1, fellBack: 1 }]]), { run });
  const [coach] = await run(`select calls, served_first, fell_back from ai_model_days where feature = 'coach'`, []);
  assert.deepEqual(coach, { calls: 3, served_first: 2, fell_back: 1 });
});
