import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { guessColumns } from "../../kits/crm/columns.ts";
import { planImport } from "../../kits/crm/importing.ts";
import { addContact, applyPlan, setStatus } from "../growth/accounts.ts";
import { heidiGrowthToday, heidiProspects } from "./growth.ts";

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await pg.exec(statement);
  }
  return async (text: string, params: readonly unknown[]) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
}

test("a market unit chosen to work on becomes a prospect with a checked draft made only of the list's facts", async () => {
  const run = await database();
  const header = ["Trägerschaft", "Standort", "PLZ", "Ort", "Betten-zahl"];
  const rows = [
    ["Senevita AG", "Senevita Obstgarten", "8910", "Affoltern am Albis", "120"],
    ["Senevita AG", "Senevita Erlenhof", "8001", "Zürich", "80"],
    ["Haus Sonne", "Haus Sonne", "8000", "Zürich", "40"],
  ];
  await applyPlan(run, planImport(header, rows, guessColumns(header), { segment: "care", source: "test", seen: "2026-12-16" }, new Map()));
  const before = (await heidiProspects(run)).length;
  await setStatus(run, "g:senevita", "working");
  await addContact(run, { accountKey: "s:senevita-erlenhof@8001", role: "Leitung Bildung", name: "Eva Beispiel", email: "eva@example.org", provenance: [{ source: "their website", url: "https://example.org/team", seen: "2026-12-16" }], state: "unverified" });
  const prospects = await heidiProspects(run);
  assert.equal(prospects.length, before + 1, "only the chosen unit joins");
  const p = prospects.find((x) => x.id === "crm.g:senevita")!;
  assert.deepEqual(p.contact, { role: "Leitung Bildung", name: "Eva Beispiel", source: "https://example.org/team", email: "eva@example.org" });
  assert.equal(p.why, "2 Standorte · 200 Betten · 1 in der Stadt Zürich");
  assert.equal(p.signals.length, 0, "no signal is invented");
  const today = await heidiGrowthToday(run, new Date("2026-12-16T10:00:00Z"), "Heidi");
  const view = today.due.find((v) => v.prospect.id === "crm.g:senevita")!;
  assert.deepEqual(view.problems, []);
  assert.match(view.draft!.body, /^Guten Tag Eva Beispiel\n\nSenevita AG führt im Kanton Zürich 2 Standorte mit zusammen 200 Betten\. /);
});
