import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { guessColumns, headerRow } from "./columns.ts";
import { planImport } from "./importing.ts";
import { market, marketTotals } from "./market.ts";
import { accountKey, emailOf, nameKey, phoneLabel, phoneOf, websiteOf, type Account } from "./model.ts";

const HEADER = ["Trägerschaft", "Standort", "Strasse", "PLZ", "Ort", "Telefon", "Betten-zahl", "Bezirk"];
const ROWS = [
  ["Senevita AG", "Pflegezentrum Senevita Obstgarten", "Obstgartenstrasse 9", "8910", "Affoltern am Albis", "043 322 69 69", "120", "Affoltern"],
  ["Senevita AG", "Senevita Erlenhof", "Erlenweg 2", "8000", "Zürich", "", "80", "Zürich"],
  ["Pflegezentrum Sonnenberg", "Pflegezentrum Sonnenberg", "Melchior Hirzel-Weg 42", "8910", "Affoltern am Albis", "044 714 27 25", "107", "Affoltern"],
  ["", "", "", "", "", "", "", ""],
  ["Senevita AG", "Senevita Erlenhof", "Erlenweg 2", "8000", "Zürich", "", "80", "Zürich"],
];
const OPTIONS = { segment: "care", kind: "home", source: "Pflegeheimliste Kanton Zürich", file: "Pflegeheimliste.xlsx", seen: "2026-12-16" };

test("columns are recognised from a German header, in other languages too", () => {
  assert.deepEqual(guessColumns(HEADER), ["parent", "name", "street", "postcode", "town", "phone", "size", "district"]);
  assert.deepEqual(guessColumns(["Nom", "NPA", "Localité", "Téléphone", "E-mail", "Site web"]), ["name", "postcode", "town", "phone", "email", "website"]);
  assert.deepEqual(guessColumns(["Company", "City", "Employees", "Contact person", "Job title"]), ["name", "town", "size", "contactName", "contactRole"]);
  assert.equal(headerRow([["Liste der Heime, Stand 2026"], [], HEADER, ROWS[0]!]), 2);
});

test("names, phones, addresses and sites become keys that find the same account again", () => {
  assert.equal(nameKey("Pflegezentrum Senevita Obstgarten AG"), "pflegezentrum senevita obstgarten");
  assert.equal(nameKey("Stiftung Zürcher Höhe GmbH"), "stiftung zuercher hoehe");
  assert.equal(accountKey("Senevita AG", {}, "group"), "g:senevita");
  assert.equal(accountKey("Haus Sonne", { postcode: "8910" }), "s:haus-sonne@8910");
  assert.equal(phoneOf("043 322 69 69"), "+41433226969");
  assert.equal(phoneOf("0041 44 714 27 25"), "+41447142725");
  assert.equal(phoneOf("+423 236 00 00"), "+4232360000");
  assert.equal(phoneLabel("+41433226969"), "+41 43 322 69 69");
  assert.equal(phoneLabel("+4232360000"), "+423 236 00 00");
  assert.equal(phoneLabel("+4930123456"), "+4930123456");
  assert.equal(phoneOf("714 27 25"), null);
  assert.equal(emailOf(" Info@Heim.CH "), "info@heim.ch");
  assert.equal(emailOf("info at heim"), null);
  assert.equal(websiteOf("www.senevita.ch"), "https://www.senevita.ch/");
  assert.equal(websiteOf("keine"), null);
});

test("an import plan: sites under their operator, duplicates and blank rows reported, nothing invented", () => {
  const plan = planImport(HEADER, ROWS, guessColumns(HEADER), OPTIONS, new Map());
  assert.deepEqual(plan.accounts.map((a) => [a.key, a.level, a.parentKey ?? null, a.size?.value ?? null, a.phone ?? null]), [
    ["g:senevita", "group", null, null, null],
    ["s:pflegezentrum-senevita-obstgarten@8910", "site", "g:senevita", 120, "+41433226969"],
    ["s:senevita-erlenhof@8000", "site", "g:senevita", 80, null],
    ["s:pflegezentrum-sonnenberg@8910", "site", null, 107, "+41447142725"],
  ]);
  assert.deepEqual(plan.skipped, [{ row: 6, why: "duplicate" }]);
  assert.equal(plan.added.length, 4);
  assert.deepEqual(plan.accounts[1]!.provenance, [{ source: "Pflegeheimliste Kanton Zürich", file: "Pflegeheimliste.xlsx", row: 2, seen: "2026-12-16" }]);
  assert.equal(plan.accounts[1]!.size!.unit, "beds");
});

test("importing again shows what changed and keeps the work done on an account", () => {
  const first = planImport(HEADER, ROWS, guessColumns(HEADER), OPTIONS, new Map());
  const existing = new Map(first.accounts.map((a) => [a.key, a.key === "g:senevita" ? { ...a, status: "working" as const } : a]));
  const rows = ROWS.map((r) => [...r]);
  rows[0]![6] = "130";
  const again = planImport(HEADER, rows, guessColumns(HEADER), OPTIONS, existing);
  assert.deepEqual(again.added, []);
  assert.deepEqual(again.changed, [{ key: "s:pflegezentrum-senevita-obstgarten@8910", name: "Pflegezentrum Senevita Obstgarten", fields: [{ field: "size", was: "120 beds", now: "130 beds" }] }]);
  assert.equal(again.same, 3);
  assert.equal(again.accounts.find((a) => a.key === "g:senevita")!.status, "working");
});

test("the market: one unit per group, focus first, then size", () => {
  const plan = planImport(HEADER, ROWS, guessColumns(HEADER), OPTIONS, new Map());
  const units = market(plan.accounts, (s) => s.place.town === "Zürich");
  assert.deepEqual(units.map((u) => [u.name, u.sites.length, u.size?.value ?? null, u.inFocus]), [
    ["Senevita AG", 2, 200, 1],
    ["Pflegezentrum Sonnenberg", 1, 107, 0],
  ]);
  assert.deepEqual(marketTotals(units), { units: 2, groups: 1, multi: 1, sites: 3, sizes: [{ unit: "beds", value: 307 }] });
  const parked = market(plan.accounts.map((a): Account => (a.key === "g:senevita" ? { ...a, status: "parked" } : a)));
  assert.equal(parked.at(-1)!.name, "Senevita AG");
});

test("the crm kit imports only itself", () => {
  const dir = new URL(".", import.meta.url).pathname;
  for (const f of readdirSync(dir).filter((x) => /\.tsx?$/.test(x))) {
    for (const [, spec] of readFileSync(join(dir, f), "utf8").matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) {
      assert.ok(spec.startsWith("./") || spec.startsWith("node:"), `${f} imports ${spec}`);
    }
  }
});
