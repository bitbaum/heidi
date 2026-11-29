import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { VARIETY } from "../../variety/active.ts";
import { benchCases, lastRunAt, recentRuns, runBench, saveRun, summarise, type BenchCase } from "./bench.ts";

const instant = { pauseMs: 0, sleep: async () => undefined };

test("the cases are fixed, follow the pack, and only texts to be said are compared", () => {
  const cases = benchCases(VARIETY);
  assert.ok(cases.length >= 6);
  assert.equal(new Set(cases.map((c) => c.id)).size, cases.length);
  const understand = cases.find((c) => c.id === "understand");
  assert.equal(understand?.input, VARIETY.showcase?.line);
  assert.equal(understand?.compare, false, "a line already in the variety has nothing to translate into it");
  assert.ok(cases.filter((c) => c.compare).every((c) => c.intent === "translate"));
});

test("a failed or thrown turn is counted as unanswered, never as a crash", async () => {
  const cases: BenchCase[] = [
    { id: "a", intent: "translate", input: "x", compare: true },
    { id: "b", intent: "talk", input: "y", compare: false },
  ];
  const results = await runBench(cases, {
    pack: VARIETY,
    ask: async (c) => {
      if (c.id === "b") throw new Error("busy");
      return { answered: false };
    },
    askRaw: async () => {
      throw new Error("busy");
    },
    ...instant,
  });
  assert.deepEqual(results.map((r) => [r.id, r.answered]), [["a", false], ["b", false]]);
  assert.deepEqual(results[0]!.raw, { answered: false });
});

test("both sides face the same check, and the summary counts clean lines on both", async () => {
  // A line the pack's own check flags (Standard German «Welches»), and one it passes.
  const flagged = "Welches Zimmer?";
  const clean = VARIETY.showcase!.line;
  const cases: BenchCase[] = [
    { id: "one", intent: "translate", input: "Which room?", compare: true },
    { id: "two", intent: "translate", input: "Which room?", compare: true },
  ];
  let t = 0;
  const results = await runBench(cases, {
    pack: VARIETY,
    ask: async () => ({ answered: true, model: "m", dialect: clean }),
    askRaw: async () => ({ answered: true, model: "m", text: flagged }),
    now: () => (t += 1500),
    ...instant,
  });
  assert.equal(results[0]!.heidiFindings, 0);
  assert.ok((results[0]!.raw?.findings ?? 0) > 0, "the unchecked line should carry a finding");
  const summary = summarise({ ranAt: "2026-11-29T03:00:00.000Z", results });
  assert.deepEqual(
    { answered: summary.answered, total: summary.total, compared: summary.compared, heidiClean: summary.heidiClean, rawClean: summary.rawClean },
    { answered: 2, total: 2, compared: 2, heidiClean: 2, rawClean: 0 },
  );
  assert.equal(summary.medianSeconds, 1.5);
});

test("nothing starts a benchmark on a timer", async () => {
  // Background AI spend is off across the fleet: no timed route may run the
  // benchmark or the understanding test. Every route under /api/cron is read.
  const { readFileSync, readdirSync } = await import("node:fs");
  const dir = new URL("../../../app/api/cron/", import.meta.url);
  const routes = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"));
  assert.ok(routes.length > 0);
  for (const file of routes) {
    assert.doesNotMatch(readFileSync(new URL(file, dir), "utf8"), /bench\/(?:live|understand-live)|benchNow\(|benchIfDue\(|understandNow\(/, file);
  }
});

describe("the runs", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);

  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());

  test("are kept, newest first", async () => {
    assert.equal(await lastRunAt(run), null);
    await saveRun(run, { ranAt: "2026-11-28T03:00:00.000Z", results: [{ id: "a", intent: "talk", answered: true, ms: 900 }] });
    await saveRun(run, { ranAt: "2026-11-29T03:00:00.000Z", results: [{ id: "a", intent: "talk", answered: false, ms: 25000 }] });
    const runs = await recentRuns(run);
    assert.deepEqual(runs.map((r) => r.ranAt), ["2026-11-29T03:00:00.000Z", "2026-11-28T03:00:00.000Z"]);
    assert.equal(runs[0]!.results[0]!.answered, false);
    assert.equal((await lastRunAt(run))?.toISOString(), "2026-11-29T03:00:00.000Z");
  });
});
