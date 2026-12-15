import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { addPlanLine, planLines, removePlanLine } from "./plan.ts";

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await pg.exec(statement);
  }
  return async (text: string, params: readonly unknown[]) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
}

test("plan lines are kept in the order entered, and only sensible ones", async () => {
  const run = await database();
  assert.equal(await addPlanLine(run, { figure: "profit", amount: 100, from: "2027-01" }, "owner"), null);
  assert.equal(await addPlanLine(run, { figure: "revenue", amount: -100, from: "2027-01" }, "owner"), null);
  assert.equal(await addPlanLine(run, { figure: "revenue", amount: 100, from: "2027-13" }, "owner"), null);
  assert.equal(await addPlanLine(run, { figure: "revenue", amount: 100, from: "2027-03", until: "2027-01" }, "owner"), null);
  const a = await addPlanLine(run, { figure: "revenue", amount: 150_000, from: "2027-01", until: "2027-06" }, "owner");
  const b = await addPlanLine(run, { figure: "netResult", amount: -50_000, from: "2027-01" }, "owner");
  assert.ok(a && b);
  const lines = await planLines(run);
  assert.deepEqual(lines.map((l) => [l.figure, l.amount, l.from, l.until]), [["revenue", 150_000, "2027-01", "2027-06"], ["netResult", -50_000, "2027-01", null]]);
  await removePlanLine(run, a!);
  assert.equal((await planLines(run)).length, 1);
});
