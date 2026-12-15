import { test } from "node:test";
import assert from "node:assert/strict";
import { getTableConfig, PgTable } from "drizzle-orm/pg-core";
import * as schema from "../../db/schema.ts";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { eraseExchange } from "../exchange/erase.ts";
import { ERASED } from "./erase.ts";

// Columns that mean "this row is about a person".
// `email`: `language_interest` holds a person by address, because its form works signed out.
// `actor`, `target`: the access history (`admin_events`) names who did it and to whom by `users.id`.
// `started_by`, `tutor_id`, `learner_id`, `reviewer_id`: language exchange and the tutors name a person by these too.
// `caller_id`, `callee_id`, `from_id`: a partner call and its signals (`exchange/call.ts`).
const PERSON = new Set(["actor_id", "author_id", "created_by", "proposed_by", "invited_by", "email", "actor", "target", "started_by", "tutor_id", "learner_id", "reviewer_id", "inviter_id", "invitee_id", "buyer_id", "caller_id", "callee_id", "from_id"]);
// Tables whose person column is the account service's own, or that hold a person only by design elsewhere.
const NOT_OURS = new Set(["users", "accounts", "sessions", "verifications", "passkeys", "two_factors"]);

test("every table that holds a person is erased, or says what happens to it", () => {
  const holders: string[] = [];
  for (const value of Object.values(schema)) {
    if (!(value instanceof PgTable)) continue;
    const { name, columns } = getTableConfig(value);
    if (NOT_OURS.has(name)) continue;
    if (columns.some((c) => PERSON.has(c.name))) holders.push(name);
  }
  assert.ok(holders.length >= 10, `found only ${holders.join(", ")}`);
  const missing = holders.filter((t) => !(t in ERASED));
  assert.deepEqual(missing, [], `a table with a person column is not handled by eraseActorData: ${missing.join(", ")}`);
  // …and nothing in ERASED names a table that no longer exists.
  const real = new Set(holders);
  const stale = Object.keys(ERASED).filter((t) => !real.has(t));
  assert.deepEqual(stale, [], `ERASED names tables with no person column: ${stale.join(", ")}`);
});

test("deleting an account takes every exchange_* and tutor_* row that names the person, and leaves the others'", async () => {
  const db = new PGlite();
  const DIR = new URL("../../../drizzle/", import.meta.url);
  for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
    for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await db.exec(statement);
    }
  }
  const count = async (sql: string) => Number((await db.query<{ c: number }>(`SELECT count(*)::int AS c FROM ${sql}`)).rows[0]!.c);
  // `gone` is deleted; `stay` and `other` are two people who have nothing to do with it beyond talking to `gone`.
  await db.exec(`
    INSERT INTO exchange_profiles (actor_id, public_id, handle, avatar, city, born, adult_at) VALUES
      ('gone', 'GONEGONEGONE', 'Gone', '🦉', 'Zürich', '1990-01-01', now()),
      ('stay', 'STAYSTAYSTAY', 'Stay', '🦊', NULL, '1991-01-01', now()),
      ('other', 'OTHEROTHER01', 'Other', '🐻', NULL, '1992-01-01', now());
    INSERT INTO exchange_conversations (id, a, b, started_by, last_seq) VALUES
      ('CONVGONESTAY0001', 'gone', 'stay', 'stay', 2),
      ('CONVOTHERSTAY001', 'other', 'stay', 'other', 1);
    INSERT INTO exchange_messages (conversation_id, seq, author_id, body) VALUES
      ('CONVGONESTAY0001', 1, 'gone', 'a line of theirs'),
      ('CONVGONESTAY0001', 2, 'stay', 'an answer to them'),
      ('CONVOTHERSTAY001', 1, 'other', 'nothing to do with them');
    INSERT INTO exchange_reads (conversation_id, actor_id, read_seq) VALUES
      ('CONVGONESTAY0001', 'gone', 1), ('CONVGONESTAY0001', 'stay', 1), ('CONVOTHERSTAY001', 'stay', 1);
    INSERT INTO exchange_hides (actor_id, hidden_id) VALUES ('gone', 'stay'), ('other', 'gone'), ('other', 'stay');
    INSERT INTO exchange_starts (actor_id, slot) VALUES ('gone', 1), ('gone', 2), ('stay', 1);
    INSERT INTO exchange_bans (actor_id) VALUES ('gone'), ('other');
    INSERT INTO exchange_moderation_log (action, actor_id, target_id, detail) VALUES
      ('report', 'gone', 'stay', 'insult'), ('report', 'stay', 'gone', 'insult'), ('block', 'stay', 'other', NULL), ('profile_hidden', 'gone', NULL, NULL);
    INSERT INTO tutor_profiles (actor_id, conduct_at) VALUES ('gone', now()), ('stay', now());
    INSERT INTO tutor_tables (id, tutor_id, title, lang, starts_at, seats) VALUES
      ('TABLEOFGONE1', 'gone', 'Theirs', 'de', now(), 2), ('TABLEOFSTAY1', 'stay', 'Not theirs', 'de', now(), 2);
    INSERT INTO tutor_seats (table_id, learner_id, status) VALUES
      ('TABLEOFGONE1', 'stay', 'accepted'), ('TABLEOFSTAY1', 'gone', 'accepted'), ('TABLEOFSTAY1', 'other', 'requested');
    INSERT INTO tutor_reviews (tutor_id, reviewer_id, stars) VALUES ('gone', 'stay', 5), ('stay', 'gone', 4), ('stay', 'other', 3);
  `);

  await eraseExchange(drizzle(db) as never, "gone");

  for (const [sql, label] of [
    ["exchange_profiles WHERE actor_id = 'gone'", "the profile (handle, city, date of birth)"],
    ["exchange_conversations WHERE a = 'gone' OR b = 'gone' OR started_by = 'gone'", "their conversations"],
    ["exchange_messages WHERE author_id = 'gone' OR conversation_id = 'CONVGONESTAY0001'", "every line of their conversations, both sides"],
    ["exchange_reads WHERE actor_id = 'gone' OR conversation_id = 'CONVGONESTAY0001'", "read marks, pins and hidden lines of their conversations, both sides"],
    ["exchange_hides WHERE actor_id = 'gone' OR hidden_id = 'gone'", "hides, both ways"],
    ["exchange_starts WHERE actor_id = 'gone'", "the day's count"],
    ["exchange_bans WHERE actor_id = 'gone'", "a removal"],
    ["exchange_moderation_log WHERE actor_id = 'gone' OR target_id = 'gone'", "moderation-log rows, as actor and as target"],
    ["tutor_profiles WHERE actor_id = 'gone'", "the tutor profile"],
    ["tutor_tables WHERE tutor_id = 'gone'", "their tables"],
    ["tutor_seats WHERE learner_id = 'gone' OR table_id = 'TABLEOFGONE1'", "their seats, and the seats at their tables"],
    ["tutor_reviews WHERE tutor_id = 'gone' OR reviewer_id = 'gone'", "reviews by and about them"],
  ] as const) assert.equal(await count(sql), 0, label);

  // Nobody else lost anything.
  assert.equal(await count("exchange_profiles"), 2);
  assert.equal(await count("exchange_conversations"), 1);
  assert.equal(await count("exchange_messages"), 1);
  assert.equal(await count("exchange_reads"), 1);
  assert.equal(await count("exchange_hides"), 1);
  assert.equal(await count("exchange_starts"), 1);
  assert.equal(await count("exchange_bans"), 1);
  assert.equal(await count("exchange_moderation_log"), 1);
  assert.equal(await count("tutor_profiles"), 1);
  assert.equal(await count("tutor_tables"), 1);
  assert.equal(await count("tutor_seats"), 1);
  assert.equal(await count("tutor_reviews"), 1);
  await db.close();
});

test("the account's erasure runs the exchange's, inside its own transaction", () => {
  const source = readFileSync(new URL("./erase.ts", import.meta.url), "utf8");
  const transaction = source.slice(source.indexOf("db.transaction("));
  assert.match(transaction, /await eraseExchange\(tx, actorId\)/);
});

test("where the exchange's tables do not exist yet, erasing an account does nothing and does not fail", async () => {
  // A database from before migration 0041: the deploy and the migration are two steps.
  const db = new PGlite();
  await eraseExchange(drizzle(db) as never, "anybody");
  await db.close();
});
