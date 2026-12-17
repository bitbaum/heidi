import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { fallbackReport, funnelReport, windows } from "./product-metrics.ts";

const NOW = new Date("2026-12-17T15:00:00.000Z");

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await pg.exec(statement);
  }
  const run = async (text: string, params: readonly unknown[]) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
  return { pg, run };
}

test("windows: thirty days up to today, and the thirty before", () => {
  assert.deepEqual(windows(NOW), { from: "2026-11-18", to: "2026-12-17", prevFrom: "2026-10-19", prevTo: "2026-11-17" });
});

test("the funnel sums each step in its order, per 100 of the step before, with the window before beside it", async () => {
  const { pg, run } = await database();
  const add = (day: string, step: string, audience: string, count: number, course = "gsw-zh") =>
    pg.query(`insert into funnel_counts (day, step, course, audience, count) values ($1, $2, $3, $4, $5)`, [day, step, course, audience, count]);
  await add("2026-12-17", "warmup_start", "guest", 40);
  await add("2026-12-10", "warmup_start", "free", 10);
  await add("2026-12-17", "warmup_finish", "guest", 25);
  await add("2026-12-17", "signup_done", "guest", 5);
  await add("2026-12-16", "paid", "plus", 1);
  await add("2026-11-01", "warmup_start", "guest", 20); // the window before
  await add("2026-09-01", "warmup_start", "guest", 99); // older: not read
  await add("2026-12-17", "warmup_start", "guest", 7, "gsw-be");

  const all = await funnelReport(run, NOW);
  const row = (step: string) => all.rows.find((r) => r.step === step)!;
  assert.deepEqual(all.courses, ["gsw-be", "gsw-zh"]);
  assert.equal(all.rows.length, 8, "every step, even at zero");
  assert.equal(row("warmup_start").count, 57);
  assert.equal(row("warmup_start").before, 20);
  assert.deepEqual(row("warmup_start").byAudience, { guest: 47, free: 10 });
  assert.equal(row("warmup_start").per100, null);
  assert.equal(row("warmup_finish").per100, 44, "25 of 57");
  assert.equal(row("signup_view").count, 0);
  assert.equal(row("signup_done").per100, null, "the step before is zero: no ratio");
  assert.equal(row("paid").byAudience.plus, 1);

  const zh = await funnelReport(run, NOW, "gsw-zh");
  assert.equal(zh.rows[0]!.count, 50);
});

test("the fallback rate: calls the first model did not serve, by feature and tier and by model", async () => {
  const { pg, run } = await database();
  const add = (day: string, feature: string, tier: string, model: string, served: number, fell: number) =>
    pg.query(`insert into ai_model_days (day, feature, tier, model, calls, served_first, fell_back) values ($1, $2, $3, $4, $5, $6, $7)`, [day, feature, tier, model, served + fell, served, fell]);
  await add("2026-12-17", "chat", "free", "a", 90, 0);
  await add("2026-12-17", "chat", "free", "b", 0, 10);
  await add("2026-12-16", "dictation", "plus", "a", 5, 0);
  await add("2026-10-01", "chat", "free", "b", 0, 500); // outside the window

  const r = await fallbackReport(run, NOW);
  assert.equal(r.all.calls, 105);
  assert.equal(r.all.fellBack, 10);
  assert.ok(Math.abs(r.all.rate! - 10 / 105) < 1e-9);
  assert.deepEqual(
    r.lines.map((l) => [l.feature, l.tier, l.calls, l.rate]),
    [
      ["chat", "free", 100, 0.1],
      ["dictation", "plus", 5, 0],
    ],
  );
  assert.deepEqual(r.models.map((m) => [m.model, m.calls]), [["a", 95], ["b", 10]]);

  const empty = await fallbackReport((await database()).run, NOW);
  assert.equal(empty.all.rate, null, "no calls: no rate, never zero");
});
