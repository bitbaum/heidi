import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { NOT_MEASURABLE, WEEKS, numbers } from "./numbers.ts";

/**
 * The numbers, over a database built from the migration files and filled the
 * way the product fills it. `now` is fixed: a Wednesday.
 */
const DIR = new URL("../../../drizzle/", import.meta.url);
const NOW = new Date("2026-11-25T12:00:00.000Z");
const THIS_WEEK = "2026-11-23";
const LAST_WEEK = "2026-11-16";

describe("the owner's numbers", () => {
  let db: PGlite;
  const statements: string[] = [];
  const run: Run = async (text, params) => {
    statements.push(text);
    return (await db.query<Record<string, unknown>>(text, [...params])).rows;
  };

  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
    const user = (id: string, at: string) =>
      db.query(`insert into users (id, name, email, email_verified, created_at, updated_at) values ($1, $1, $2, true, $3, $3)`, [id, `${id}@example.org`, at]);
    await user("u1", "2026-11-24T08:00:00Z");
    await user("u2", "2026-11-24T09:00:00Z");
    await user("u3", "2026-11-17T09:00:00Z");
    await user("old", "2025-01-01T00:00:00Z");
    const session = (id: string, who: string, at: string) =>
      db.query(`insert into sessions (id, expires_at, token, user_id, created_at, updated_at) values ($1, now() + interval '1 day', $1, $2, $3, $3)`, [id, who, at]);
    await session("s1", "u1", "2026-11-25T08:00:00Z");
    await session("s2", "u1", "2026-11-24T08:00:00Z");
    await session("s3", "u3", "2026-11-18T08:00:00Z");
    const sync = (who: string, device: string, key: string, at: string) =>
      db.query(`insert into progress_devices (actor_id, device_id, key, value, updated_at) values ($1, $2, $3, '{}', $4)`, [who, device, key, at]);
    await sync("u1", "phone-aaaaaaaaaaaaaaaa", "model", "2026-11-25T08:00:00Z");
    await sync("u1", "phone-aaaaaaaaaaaaaaaa", "memory", "2026-11-25T08:00:00Z");
    await sync("u2", "phone-bbbbbbbbbbbbbbbb", "model", "2026-11-23T08:00:00Z");
    await db.exec(`insert into certificates (actor_id, scene_id, askable, held, stuck, issued_at) values ('u1', 'tram', 10, 9, 0, '2026-11-24T08:00:00Z')`);
    await db.exec(`insert into language_interest (email, language, region, locale, confirmed_at) values
      ('a@example.org', 'fr', 'Waadt', 'de', now()), ('b@example.org', 'fr', ' waadt ', 'en', now()), ('c@example.org', 'fr', null, 'de', now()), ('d@example.org', 'it', 'Tessin', 'it', now()),
      ('e@example.org', 'fr', 'Waadt', 'de', null), ('f@example.org', 'rm', null, 'de', null)`);
  });
  after(async () => db.close());

  test("accounts by the week they were created, and nothing older than the window", async () => {
    const n = await numbers(run, NOW);
    assert.deepEqual(n.accountsCreated, [
      { week: LAST_WEEK, count: 1 },
      { week: THIS_WEEK, count: 2 },
    ]);
    assert.equal(n.weeks, WEEKS);
  });

  test("a learner is counted once a week however many sessions, devices or records they have", async () => {
    const n = await numbers(run, NOW);
    assert.deepEqual(n.learnersActive.signedIn, [
      { week: LAST_WEEK, count: 1 },
      { week: THIS_WEEK, count: 1 },
    ]);
    assert.deepEqual(n.learnersActive.synced, [{ week: THIS_WEEK, count: 2 }]);
    assert.deepEqual(n.certificatesIssued, [{ week: THIS_WEEK, count: 1 }]);
  });

  test("language sign-ups by language and region, the region read as typed but for case and spaces", async () => {
    const n = await numbers(run, NOW);
    assert.deepEqual(n.languageInterest, [
      { language: "fr", region: "waadt", count: 2 },
      { language: "fr", region: null, count: 1 },
      { language: "it", region: "tessin", count: 1 },
    ]);
    // Typed and never confirmed: counted apart, in no language's row.
    assert.equal(n.languageInterestUnconfirmed, 2);
  });

  test("what the server does not hold is said, not estimated", async () => {
    const n = await numbers(run, NOW);
    assert.deepEqual(n.notMeasurable, NOT_MEASURABLE);
    for (const what of ["sittings", "takes", "listening lessons"]) assert.ok(NOT_MEASURABLE.some((m) => m.what.includes(what)), what);
  });

  test("retention: who wrote again one and four weeks after their first week", async () => {
    const conv = (id: string, who: string) =>
      db.query(`insert into conversations (id, actor_id, title, locale, created_at, updated_at) values ($1, $2, 't', 'de', '2026-10-01T00:00:00Z', '2026-10-01T00:00:00Z')`, [id, who]);
    const said = (c: string, who: string, at: string) =>
      db.query(`insert into conversation_messages (conversation_id, author_id, body, created_at) values ($1, $2, 'x', $3)`, [c, who, at]);
    const A = "00000000-0000-4000-8000-00000000000a";
    const B = "00000000-0000-4000-8000-00000000000b";
    await conv(A, "u1");
    await conv(B, "u2");
    // u1: first week 19 Oct, back a week later and four weeks later. u2: first week 19 Oct, never again.
    await said(A, "u1", "2026-10-20T08:00:00Z");
    await said(A, "heidi", "2026-10-20T08:00:05Z");
    await said(A, "u1", "2026-10-27T08:00:00Z");
    await said(A, "u1", "2026-11-17T08:00:00Z");
    await said(B, "u2", "2026-10-21T08:00:00Z");
    // u3 starts this week: too young for either figure.
    const C = "00000000-0000-4000-8000-00000000000c";
    await conv(C, "u3");
    await said(C, "u3", "2026-11-24T08:00:00Z");
    const n = await numbers(run, NOW);
    assert.deepEqual(n.retention.find((r) => r.week === "2026-10-19"), { week: "2026-10-19", size: 2, week1: 1, week4: 1 });
    assert.deepEqual(n.retention.find((r) => r.week === THIS_WEEK), { week: THIS_WEEK, size: 1, week1: null, week4: null });
    // The assistant's rows are nobody's activity.
    assert.equal(n.chatters.find((w) => w.week === "2026-10-19")?.count, 2);
  });

  test("passes: settled checkouts by week, and accounts holding one now", async () => {
    await db.exec(`insert into pay_checkouts (id, actor_id, provider, plan_id, amount, currency, created_at, settled_at) values
      ('c1', 'u1', 'stripe', 'pass-30', 900, 'CHF', '2026-11-24T08:00:00Z', '2026-11-24T08:05:00Z'),
      ('c2', 'u2', 'stripe', 'pass-30', 900, 'CHF', '2026-11-24T08:00:00Z', null)`);
    await db.exec(`insert into entitlements (actor_id, plan_id, expires_at) values ('u1', 'pass-30', '2026-12-24T00:00:00Z'), ('u3', 'pass-30', '2026-11-01T00:00:00Z')`);
    const n = await numbers(run, NOW);
    assert.deepEqual(n.passes, { sold: [{ week: THIS_WEEK, count: 1 }], activeNow: 1 });
  });

  test("no row, id or address leaves: counts, weeks, languages and regions only", async () => {
    const text = JSON.stringify(await numbers(run, NOW));
    for (const secret of ["example.org", "u1", "phone-", "s1"]) assert.ok(!text.includes(secret), `${secret} is in the answer`);
  });

  test("every statement only reads, and nothing new is written to count", async () => {
    statements.length = 0;
    await numbers(run, NOW);
    assert.equal(statements.length, 13);
    for (const sql of statements) assert.match(sql.trim(), /^select/i);
    for (const sql of statements) assert.doesNotMatch(sql, /\b(insert|update|delete)\b/i);
  });
});
