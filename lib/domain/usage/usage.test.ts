import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { countUsage, usageTotals, MIN_ANSWERS } from "./count.ts";
import { MAX_KEY, usageKey, type Known } from "./keys.ts";

const KNOWN: Known = { scenes: new Map([["buenzli", 2]]), items: new Set(["verify:buenzli:2", "meaning:nöd"]), sectors: new Set(["care"]) };

test("only a key from the closed vocabulary is counted", () => {
  for (const ok of ["go:home:view", "go:home:answer", "go:org:care", "go:org:pilot", "run:start:buenzli:0", "run:end:buenzli:1", "sit:start:all", "sit:end:scene", "step:verify:buenzli:2:wrong", "step:meaning:nöd:right", "own:open", "own:right", "effort:write"]) {
    assert.equal(usageKey(ok, KNOWN), ok, ok);
  }
  for (const bad of [
    "run:start:buenzli:2", // no such part
    "run:start:elsewhere:0", // no such scene
    "run:start:buenzli:00",
    "sit:start:buenzli", // a scope word, never a scene
    "step:verify:buenzli:9:right", // no such question
    "step:verify:buenzli:2:maybe",
    "step:someone@example.org:right",
    "anything else",
    "go:org:bakeries", // no such sector
    "go:home:someone@example.org",
    "go:",
    "",
    "x".repeat(MAX_KEY + 1),
    42,
    null,
    { key: "own:open" },
  ]) {
    assert.equal(usageKey(bad, KNOWN), null, String(bad));
  }
});

describe("the totals", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  const NOW = new Date("2026-11-28T12:00:00.000Z");

  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());

  test("a count is a day, a key and a number, and adds up", async () => {
    for (let i = 0; i < 3; i++) await countUsage(run, "run:start:buenzli:0", NOW);
    await countUsage(run, "run:end:buenzli:0", NOW);
    for (let i = 0; i < MIN_ANSWERS; i++) await countUsage(run, "step:verify:buenzli:2:wrong", NOW);
    await countUsage(run, "step:verify:buenzli:2:right", NOW);
    await countUsage(run, "step:meaning:nöd:right", NOW);
    await countUsage(run, "own:open", NOW);
    await countUsage(run, "own:right", NOW);
    await countUsage(run, "go:home:view", NOW);
    await countUsage(run, "go:home:view", NOW);
    await countUsage(run, "go:org:care", NOW);
    // Older than the window: not in the totals.
    await countUsage(run, "run:start:buenzli:0", new Date("2026-09-01T12:00:00Z"));

    const rows = await run("select * from usage_counts order by key", []);
    assert.deepEqual(Object.keys(rows[0]!).sort(), ["count", "day", "key"], "nothing but a day, a key and a count is stored");

    const totals = await usageTotals(run, NOW);
    assert.deepEqual(totals.runs, [{ scene: "buenzli", started: 3, finished: 1 }]);
    assert.deepEqual(totals.ownSentence, { opened: 1, right: 1, wrong: 0 });
    assert.deepEqual(totals.path, { "home:view": 2, "org:care": 1 });
    // Only a question answered often enough is ranked: one answer says nothing.
    assert.deepEqual(totals.hardest, [{ id: "verify:buenzli:2", right: 1, wrong: MIN_ANSWERS, skipped: 0 }]);
  });
});
