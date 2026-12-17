import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { fill } from "../../kits/forms/fill.ts";
import { FORMS } from "../owner/forms.ts";
import { accountsIn, contactsOf } from "./accounts.ts";
import { quickAdd } from "./quick-add.ts";

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await pg.exec(statement);
  }
  return async (text: string, params: readonly unknown[]) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
}

/** A model that answers with what it is given, through the real checks of the forms kit. */
const model = (answer: Record<string, { value: string; quote: string } | null>) => (text: string) => fill(FORMS.lead, text, async () => ({ text: JSON.stringify(answer), model: "fake-free" }));
const now = new Date("2026-12-16T12:00:00Z");

test("a name alone is a lead, in today's work, with no model asked", async () => {
  const run = await database();
  const r = await quickAdd(run, "Senevita AG", "care", { fillLead: () => assert.fail("no model for a name"), now });
  assert.deepEqual(r, { status: "added", key: "s:senevita", name: "Senevita AG", existed: false, facts: [{ field: "name", value: "Senevita AG" }], model: null });
  const [a] = await accountsIn(run);
  assert.equal(a!.status, "working");
  assert.deepEqual(a!.provenance, [{ source: "entered by hand", seen: "2026-12-16" }]);
  assert.equal((await quickAdd(run, "Senevita AG", "care", { now })).status === "added" && (await accountsIn(run)).length, 1, "the same name twice is one account");
});

test("a website: the page's own name, its numbers and addresses, and the person a model found word for word", async () => {
  const run = await database();
  const html = `<title>Kontakt | Haus Sonne</title><p>Haus Sonne, Seestrasse 1, 8000 Zürich</p><p>Leitung Pflege: Anna Muster, anna.muster@haus-sonne.ch</p><p>Telefon 044 123 45 67</p><a href="mailto:info@haus-sonne.ch">Mail</a>`;
  const r = await quickAdd(run, "haus-sonne.ch/kontakt", "care", {
    fetchPage: async (url) => ({ ok: true, url, html }),
    fillLead: model({ organisation: { value: "Haus Sonne", quote: "Haus Sonne, Seestrasse 1" }, town: { value: "Zürich", quote: "8000 Zürich" }, personName: { value: "Anna Muster", quote: "Leitung Pflege: Anna Muster" }, personRole: { value: "Leitung Pflege", quote: "Leitung Pflege: Anna Muster" } }),
    now,
  });
  assert.equal(r.status, "added");
  if (r.status !== "added") return;
  assert.equal(r.name, "Haus Sonne");
  assert.deepEqual(r.facts.map((f) => [f.field, f.value]), [
    ["name", "Haus Sonne"],
    ["town", "Zürich"],
    ["website", "https://haus-sonne.ch/"],
    ["phone", "+41441234567"],
    ["email", "info@haus-sonne.ch"],
    ["person", "Anna Muster"],
    ["role", "Leitung Pflege"],
    ["email", "anna.muster@haus-sonne.ch"],
  ]);
  const [person] = await contactsOf(run, r.key);
  assert.deepEqual([person!.name, person!.role, person!.email, person!.provenance[0]!.url], ["Anna Muster", "Leitung Pflege", "anna.muster@haus-sonne.ch", "https://haus-sonne.ch/kontakt"]);
});

test("an invented person is left out; a signature without a name falls back to its domain; rows go to the import", async () => {
  const run = await database();
  const r = await quickAdd(run, "Freundliche Grüsse\nT 044 555 66 77\nbildung@pflegeheim-linde.ch", "care", { fillLead: model({ organisation: null, town: null, personName: { value: "Peter Erfunden", quote: "Peter Erfunden" }, personRole: null }), now });
  assert.equal(r.status === "added" && r.name, "pflegeheim-linde.ch");
  assert.equal(r.status === "added" && r.facts.some((f) => f.field === "person"), false);
  assert.deepEqual(await quickAdd(run, "Name\tOrt\nHaus A\tZürich\nHaus B\tBern", "care", { now }), { status: "rows", rows: [["Name", "Ort"], ["Haus A", "Zürich"], ["Haus B", "Bern"]] });
  assert.deepEqual(await quickAdd(run, "https://down.example", "care", { fetchPage: async () => ({ ok: false, why: "status" }), now }), { status: "nothing", why: "page" });
  assert.deepEqual(await quickAdd(run, "Wir freuen uns auf Ihre Bewerbung und eine gute Zusammenarbeit.", "care", { fillLead: model({ organisation: null, town: null, personName: null, personRole: null }), now }), { status: "nothing", why: "no-name" });
});
