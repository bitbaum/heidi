import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { NO_SUGGESTIONS, NOT_SHARED, shareOf, suggestionsFor, type Candidate } from "./match.ts";
import * as store from "./store.ts";
import { eraseStammtisch } from "./erase.ts";

const person = (actorId: string, over: Partial<Candidate> = {}): Candidate => ({ actorId, meet: true, interests: ["sport", "nature"], level: 2, handle: actorId, tableId: null, ...over });

describe("suggestions by shared interests: the rules", () => {
  const me = shareOf(true, { interests: ["nature", "food"], level: 2, handle: "Sam" });

  test("somebody with the switch off sees nobody", () => {
    assert.deepEqual(suggestionsFor(NOT_SHARED, [person("a"), person("b")]), NO_SUGGESTIONS);
    assert.deepEqual(suggestionsFor(shareOf(false, { interests: ["nature"] }), [person("a")]), NO_SUGGESTIONS);
  });

  test("nobody is shown without their own switch on, even with a row that still holds interests", () => {
    const got = suggestionsFor(me, [person("on"), person("off", { meet: false })]);
    assert.deepEqual(
      got.people.map((p) => p.handle),
      ["on"],
    );
  });

  test("only people who share an interest, more shared first, nearer level next", () => {
    const got = suggestionsFor(me, [
      person("one", { interests: ["nature"], level: 3 }),
      person("none", { interests: ["politics"] }),
      person("two", { interests: ["nature", "food"], level: 1 }),
      person("near", { interests: ["nature"], level: 2 }),
    ]);
    assert.deepEqual(
      got.people.map((p) => p.handle),
      ["two", "near", "one"],
    );
    assert.deepEqual(got.people[0]!.shared, ["food", "nature"]);
  });

  test("shows a handle and the shared interests, never an id; no handle is «someone»", () => {
    const got = suggestionsFor(me, [person("acct-123", { handle: null, tableId: "T1" })]);
    assert.deepEqual(got.people, [{ handle: null, shared: ["nature"], level: 2, atTable: true }]);
    assert.doesNotMatch(JSON.stringify(got), /acct-123/);
  });

  test("tables where people with the same interests sit, and the counts per interest", () => {
    const got = suggestionsFor(me, [person("a", { tableId: "T1" }), person("b", { tableId: "T1", interests: ["food"] }), person("c")]);
    assert.deepEqual(got.tables, [{ id: "T1", shared: ["food", "nature"], people: 2 }]);
    assert.deepEqual(got.counts, [
      { interest: "food", people: 1, atTables: 1 },
      { interest: "nature", people: 2, atTables: 1 },
    ]);
  });

  test("what is shared: everything while on, nothing while off, and a handle is a name, not an address", () => {
    assert.deepEqual(shareOf(false, { interests: ["sport"], level: 2, handle: "Sam" }), NOT_SHARED);
    assert.equal(shareOf(true, { handle: "sam@example.com" }).handle, null);
    assert.equal(shareOf(true, { level: 9 }).level, null);
    assert.deepEqual(shareOf(true, { interests: ["sport", "nope"] }).interests, ["sport"]);
  });
});

describe("suggestions by shared interests: in the database", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  const NOW = Date.parse("2026-12-06T08:00:00Z");
  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
    for (const id of ["me", "ann", "bea", "cem", "dan", "eve"]) await store.confirmAdult(run, id, "1990-01-01", NOW);
    const on = (interests: string[], handle: string | null) => shareOf(true, { interests, level: 2, handle });
    await store.setShare(run, "me", on(["nature"], "Me"), NOW);
    await store.setShare(run, "ann", on(["nature"], "Ann"), NOW);
    await store.setShare(run, "bea", on(["nature"], "Bea"), NOW);
    await store.setShare(run, "cem", NOT_SHARED, NOW);
    await store.setShare(run, "dan", on(["nature"], "Dan"), NOW);
    await store.setShare(run, "eve", on(["nature"], "Eve"), NOW);
    await store.block(run, "bea", "me", NOW);
    await store.suspend(run, "dan", NOW + 86_400_000, NOW);
  });
  after(async () => db.close());

  const candidates = (actorId: string) => store.meetPeople(run, { actorId, course: "gsw-zh", now: NOW, awayMs: 30_000 });

  test("blocked either way, suspended, opted out and oneself are never candidates", async () => {
    assert.deepEqual((await candidates("me")).map((c) => c.handle).sort(), ["Ann", "Eve"]);
    assert.ok(!(await candidates("bea")).some((c) => c.actorId === "me"), "a block keeps them apart both ways");
  });

  test("somebody without the adult confirmation is not suggested", async () => {
    await store.setShare(run, "kid", shareOf(true, { interests: ["nature"], handle: "Kid" }), NOW);
    assert.ok(!(await candidates("me")).some((c) => c.actorId === "kid"));
  });

  test("switching off empties what was shared, and the person disappears for everyone", async () => {
    await store.setShare(run, "eve", NOT_SHARED, NOW);
    const [row] = await run(`SELECT meet, interests, level, handle FROM stammtisch_people WHERE actor_id = 'eve'`, []);
    assert.deepEqual({ ...row, interests: row!.interests }, { meet: false, interests: [], level: null, handle: null });
    assert.deepEqual((await candidates("me")).map((c) => c.handle), ["Ann"]);
    assert.deepEqual(await store.shareOfPerson(run, "eve"), NOT_SHARED);
  });

  test("deleting an account deletes what it shared", async () => {
    const { drizzle } = await import("drizzle-orm/pglite");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- erase takes the app's transaction; a test database differs only in its schema type
    await eraseStammtisch(drizzle(db) as any, "ann");
    assert.deepEqual(await candidates("me"), []);
  });
});
