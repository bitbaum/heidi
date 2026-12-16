import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { DEFAULT_COURSE } from "../course/registry.ts";

/**
 * The course migration, run over rows as they are on the live database.
 *
 * The deploy applies new migration files to a database that already holds
 * learners' synced progress, their certificates and their passes. So: build
 * the schema as it was the day before, write rows the way the code of that
 * day wrote them, apply everything since, and check that nothing was lost,
 * every old row belongs to the default course, and an insert that does not
 * name a course (a server still running the old code during the deploy)
 * still succeeds.
 */
const DIR = new URL("../../drizzle/", import.meta.url);
const FILES = readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort();
const COURSE = "0015_course.sql";
/** From here the course is in the primary key: no server runs the course-less upsert any more (A03). */
const CONTRACT = "0065_course_keys.sql";

async function apply(db: PGlite, file: string): Promise<void> {
  for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
    if (statement.trim()) await db.exec(statement);
  }
}

test("rows written before courses existed survive the migration as the default course", async () => {
  const at = FILES.indexOf(COURSE);
  assert.ok(at > 0, "the course migration is missing");
  const db = new PGlite();
  for (const file of FILES.slice(0, at)) await apply(db, file);

  const model = { topics: {}, scenes: { restaurant: { asked: 4, missed: 1 } }, groups: {}, words: {}, skills: {}, levels: {}, lines: {} };
  await db.query(`insert into progress_devices (actor_id, device_id, key, value) values ('alice', 'phone-aaaaaaaaaaaaaaaa', 'model', $1)`, [
    JSON.stringify(model),
  ]);
  await db.exec(`insert into certificates (actor_id, scene_id, askable, held, stuck) values ('alice', 'restaurant', 10, 9, 0)`);
  await db.exec(`insert into entitlements (actor_id, plan_id, expires_at) values ('alice', 'month', now() + interval '30 days')`);

  const contract = FILES.indexOf(CONTRACT);
  assert.ok(contract > at, "the contract step is missing");
  for (const file of FILES.slice(at, contract)) await apply(db, file);

  // The statement the previous release ran, unchanged, against every schema
  // up to the contract step (by which time no server runs it).
  await db.exec(
    `insert into progress_devices (actor_id, device_id, key, value) values ('alice', 'phone-aaaaaaaaaaaaaaaa', 'model', $$${JSON.stringify(model)}$$)
       on conflict (actor_id, device_id, key) do update set value = excluded.value`,
  );
  for (const file of FILES.slice(contract)) await apply(db, file);

  for (const table of ["progress_devices", "certificates", "entitlements"]) {
    const { rows } = await db.query<{ course: string }>(`select course from ${table}`);
    assert.deepEqual(rows, [{ course: DEFAULT_COURSE.id }], `${table}: the old row is not the default course's`);
  }
  const kept = await db.query<{ value: unknown }>(`select value from progress_devices`);
  assert.deepEqual(kept.rows[0]!.value, model, "the synced record changed");

  await db.exec(`insert into certificates (actor_id, scene_id, askable, held, stuck) values ('bob', 'doctor', 8, 8, 0)`);
  const after = await db.query<{ n: number }>(`select count(*)::int as n from certificates where course = $1`, [DEFAULT_COURSE.id]);
  assert.equal(after.rows[0]!.n, 2);
  await db.close();
});

test("the course migration only adds", () => {
  const sql = readFileSync(new URL(COURSE, DIR), "utf8");
  assert.doesNotMatch(sql, /DROP|TRUNCATE|DELETE\s+FROM|ALTER COLUMN|RENAME/i);
  assert.equal((sql.match(/ADD COLUMN "course" text DEFAULT 'gsw-zh' NOT NULL/g) ?? []).length, 3);
});
