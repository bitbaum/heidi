import { test, before, mock } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "./schema.ts";
import { DEFAULT_COURSE, type Course } from "../course/registry.ts";

/**
 * A03: progress records keyed by course, in the two steps the deploy needs
 * (`docs/plumbing-architecture.md` §3, "Progress keyed by course").
 *
 * The box applies migrations while the PREVIOUS release still serves, so each
 * step is checked against the statement the release before it runs, and the
 * real `putRecords` / `otherDevices` are run against the schema of each step.
 */
const DIR = new URL("../../drizzle/", import.meta.url);
const FILES = readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort();
const EXPAND = "0059_course.sql";
const CONTRACT = "0065_course_keys.sql";

async function apply(pg: PGlite, sql: string): Promise<void> {
  for (const statement of sql.split("--> statement-breakpoint")) if (statement.trim()) await pg.exec(statement);
}
const file = (name: string) => readFileSync(new URL(name, DIR), "utf8");

/** The upsert the release before the expand step runs, verbatim in shape. */
const OLD_UPSERT = `insert into progress_devices (actor_id, device_id, key, value, course) values ($1, $2, $3, $4, 'gsw-zh')
  on conflict (actor_id, device_id, key) do update set value = excluded.value, course = 'gsw-zh'`;

// A second course for the test. Only its id is stored, so it need not be shipped.
const OTHER: Course = { id: "de-ch-test", pack: "de-CH", entry: "zero", bridge: "en", names: { en: { name: "x", in: "in x" } } };
const PHONE = "phone-aaaaaaaaaaaaaaaa";
const LAPTOP = "laptop-bbbbbbbbbbbbbbbb";

let current: unknown = null;
let store: typeof import("../domain/progress/store.ts");

before(async () => {
  mock.module(new URL("./index.ts", import.meta.url).href, {
    namedExports: {
      db: new Proxy({}, { get: (_, prop) => Reflect.get(current as object, prop) }),
      dbConfigured: () => true,
    },
  });
  store = await import("../domain/progress/store.ts");
});

async function upTo(name: string | null): Promise<PGlite> {
  const pg = new PGlite();
  const at = name === null ? FILES.length : FILES.indexOf(name);
  assert.ok(at >= 0, `${name} is missing`);
  for (const f of FILES.slice(0, at)) await apply(pg, file(f));
  current = drizzle(pg, { schema });
  return pg;
}

const rows = async (pg: PGlite) =>
  (await pg.query<{ course: string; key: string; value: unknown }>(`select course, key, value from progress_devices where device_id = $1 order by course, key`, [PHONE])).rows;

test("expand: the previous release's upsert still works, and the new code upserts on the course key", async () => {
  const pg = await upTo(EXPAND);
  // Written by the previous release before the deploy.
  await pg.query(OLD_UPSERT, ["alice", PHONE, "model", JSON.stringify({ old: 1 })]);
  await apply(pg, file(EXPAND));
  // The previous release, still serving during the build, against the new schema.
  await pg.query(OLD_UPSERT, ["alice", PHONE, "model", JSON.stringify({ old: 2 })]);
  // The new release.
  await store.putRecords("alice", PHONE, DEFAULT_COURSE, { model: { new: 3 }, streak: { days: 2 } });
  assert.deepEqual(await rows(pg), [
    { course: DEFAULT_COURSE.id, key: "model", value: { new: 3 } },
    { course: DEFAULT_COURSE.id, key: "streak", value: { days: 2 } },
  ]);
  await pg.close();
});

test("contract: two courses keep the same kind of record on one device independently; the streak stays one row", async () => {
  const pg = await upTo(CONTRACT);
  await pg.query(OLD_UPSERT, ["alice", PHONE, "model", JSON.stringify({ zurich: "before" })]);
  await apply(pg, file(CONTRACT));

  await store.putRecords("alice", PHONE, DEFAULT_COURSE, { model: { zurich: 1 }, streak: { days: 1 } });
  await store.putRecords("alice", PHONE, OTHER, { model: { standard: 1 }, streak: { days: 2 } });
  await store.putRecords("alice", PHONE, DEFAULT_COURSE, { model: { zurich: 2 } });
  assert.deepEqual(await rows(pg), [
    { course: OTHER.id, key: "model", value: { standard: 1 } },
    { course: DEFAULT_COURSE.id, key: "model", value: { zurich: 2 } },
    { course: DEFAULT_COURSE.id, key: "streak", value: { days: 2 } },
  ]);

  // Read from another device: each course sees its own record, and both see the one streak.
  current = drizzle(pg, { schema });
  const zurich = await store.otherDevices("alice", LAPTOP, DEFAULT_COURSE);
  const standard = await store.otherDevices("alice", LAPTOP, OTHER);
  assert.deepEqual(zurich[0]!.values, { model: { zurich: 2 }, streak: { days: 2 } });
  assert.deepEqual(standard[0]!.values, { model: { standard: 1 }, streak: { days: 2 } });
  assert.equal((await store.deviceModels("alice", OTHER)).length, 1);
  await pg.close();
});

test("old to new: rows from before either step are the default course's and are updated in place", async () => {
  const pg = await upTo(EXPAND);
  await pg.query(OLD_UPSERT, ["bob", PHONE, "model", JSON.stringify({ a: 1 })]);
  await pg.query(OLD_UPSERT, ["bob", PHONE, "streak", JSON.stringify({ days: 9 })]);
  await apply(pg, file(EXPAND));
  for (const f of FILES.slice(FILES.indexOf(EXPAND) + 1)) await apply(pg, file(f));
  await store.putRecords("bob", PHONE, OTHER, { streak: { days: 10 } });
  const { rows: all } = await pg.query<{ course: string; key: string }>(`select course, key from progress_devices where actor_id = 'bob' order by key`);
  assert.deepEqual(all, [
    { course: DEFAULT_COURSE.id, key: "model" },
    { course: DEFAULT_COURSE.id, key: "streak" },
  ], "the streak written from another course is the same row");
  await pg.close();
});

test("contract, statement by statement: the serving release's upsert works after every one of them", async () => {
  // The box applies a migration while the release before it serves, and
  // psql runs each statement on its own: at no point between two of them may
  // the course-scoped ON CONFLICT lose its constraint.
  const pg = await upTo(CONTRACT);
  let n = 0;
  for (const statement of file(CONTRACT).split("--> statement-breakpoint")) {
    if (!statement.trim()) continue;
    await pg.exec(statement);
    n += 1;
    await store.putRecords("carol", PHONE, DEFAULT_COURSE, { model: { step: n } });
  }
  assert.ok(n >= 3);
  const { rows: all } = await pg.query<{ value: unknown }>(`select value from progress_devices where actor_id = 'carol'`);
  assert.deepEqual(all, [{ value: { step: n } }]);
  await pg.close();
});

test("the expand step only adds; the contract comes after it and touches keys, never data", () => {
  assert.doesNotMatch(file(EXPAND), /DROP|TRUNCATE|DELETE\s+FROM|ALTER COLUMN|RENAME/i);
  assert.ok(FILES.indexOf(CONTRACT) > FILES.indexOf(EXPAND), "the contract ships after the expand");
  assert.doesNotMatch(file(CONTRACT), /DROP\s+(TABLE|COLUMN|SCHEMA)|TRUNCATE|DELETE\s+FROM|ALTER COLUMN/i);
});
