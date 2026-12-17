import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { guessColumns } from "../../kits/crm/columns.ts";
import { planImport } from "../../kits/crm/importing.ts";
import { accountsIn, addContact, applyPlan, contactCounts, contactsOf, setStatus } from "./accounts.ts";

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await pg.exec(statement);
  }
  return async (text: string, params: readonly unknown[]) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
}

const HEADER = ["Trägerschaft", "Standort", "PLZ", "Ort", "Telefon", "Betten", "Kontaktperson", "Funktion"];
const rows = (beds: string) => [
  ["Senevita AG", "Senevita Obstgarten", "8910", "Affoltern am Albis", "043 322 69 69", beds, "Anna Muster", "Leitung Pflege"],
  ["Haus Sonne", "Haus Sonne", "8000", "Zürich", "", "40", "", ""],
];
const plan = (beds: string, existing = new Map()) => planImport(HEADER, rows(beds), guessColumns(HEADER), { segment: "care", source: "test list", seen: "2026-12-16" }, existing);

test("an import is stored, imported again without losing the work done, and kept per workspace", async () => {
  const run = await database();
  await applyPlan(run, plan("120"));
  let all = await accountsIn(run);
  assert.deepEqual(all.map((a) => [a.key, a.level, a.status, a.size?.value ?? null]).sort(), [
    ["g:senevita", "group", "listed", null],
    ["s:haus-sonne@8000", "site", "listed", 40],
    ["s:senevita-obstgarten@8910", "site", "listed", 120],
  ]);
  assert.ok(await setStatus(run, "g:senevita", "working"));
  assert.equal(await setStatus(run, "g:senevita", "nonsense" as never), false);
  await applyPlan(run, plan("130", new Map(all.map((a) => [a.key, a]))));
  all = await accountsIn(run);
  assert.equal(all.find((a) => a.key === "g:senevita")!.status, "working");
  assert.equal(all.find((a) => a.key === "s:senevita-obstgarten@8910")!.size!.value, 130);
  assert.equal(all.find((a) => a.key === "s:senevita-obstgarten@8910")!.provenance.length, 1, "the same source is kept once");
  const people = await contactsOf(run, "s:senevita-obstgarten@8910");
  assert.deepEqual(people.map((p) => [p.name, p.role, p.state]), [["Anna Muster", "Leitung Pflege", "unverified"]]);
  assert.equal((await contactCounts(run)).get("s:senevita-obstgarten@8910"), 1);
  await addContact(run, { accountKey: "g:senevita", role: "HR", email: "hr@senevita.example", provenance: [{ source: "their website", seen: "2026-12-16" }], state: "unverified" });
  await addContact(run, { accountKey: "g:senevita", role: "HR", email: "hr@senevita.example", provenance: [], state: "unverified" });
  assert.equal((await contactsOf(run, "g:senevita")).length, 1);
  assert.deepEqual(await accountsIn(run, "someone-else"), []);
});
