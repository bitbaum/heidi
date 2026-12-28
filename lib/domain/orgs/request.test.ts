import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { MAX_FIELD, ownerMail, readOrgRequest, recentOrgRequests, saveOrgRequest } from "./request.ts";

const SECTORS = ["care", "hospitals"];
const LOCALES = ["de", "en"];
const ok = { sector: "care", locale: "de", name: " Anna  Muster ", organisation: "Heim am See", email: "Anna@Example.org" };

test("a request needs a known sector, a name, an organisation and an address", () => {
  assert.deepEqual(readOrgRequest(ok, SECTORS, LOCALES), { sector: "care", locale: "de", name: "Anna Muster", organisation: "Heim am See", email: "anna@example.org" });
  for (const bad of [null, "x", { ...ok, sector: "bakeries" }, { ...ok, name: "  " }, { ...ok, organisation: "" }, { ...ok, email: "anna" }, { ...ok, email: "a@b" }]) {
    assert.equal(readOrgRequest(bad, SECTORS, LOCALES), null, JSON.stringify(bad));
  }
});

test("what is optional stays optional, everything is cut to size, an unknown language falls back", () => {
  const read = readOrgRequest({ ...ok, locale: "xx", role: "Pflegedienstleitung", people: "12", message: "Zeile eins\r\nZeile zwei", name: "n".repeat(500) }, SECTORS, LOCALES)!;
  assert.equal(read.locale, "de");
  assert.equal(read.name.length, MAX_FIELD);
  assert.equal(read.message, "Zeile eins\nZeile zwei");
  assert.equal(read.role, "Pflegedienstleitung");
});

test("the campaign a request came with is kept only as the slug the site's links carry", () => {
  assert.equal(readOrgRequest({ ...ok, campaign: "linkedin/social/care-scenes/abend" }, SECTORS, LOCALES)!.campaign, "linkedin/social/care-scenes/abend");
  for (const bad of ["<script>", "x".repeat(300), 42, "a b"]) assert.equal(readOrgRequest({ ...ok, campaign: bad }, SECTORS, LOCALES)!.campaign, undefined, String(bad));
  assert.match(ownerMail(readOrgRequest({ ...ok, campaign: "mail/email/outreach-care/puk-0" }, SECTORS, LOCALES)!, "Heime").text, /Campaign: mail\/email\/outreach-care\/puk-0/);
});

test("the owner's mail names the sector and every field given", () => {
  const mail = ownerMail(readOrgRequest({ ...ok, people: "12", message: "Hallo" }, SECTORS, LOCALES)!, "Alters- und Pflegeheime");
  assert.match(mail.subject, /Heim am See/);
  assert.match(mail.text, /Sector: Alters- und Pflegeheime/);
  assert.match(mail.text, /People: 12/);
  assert.match(mail.text, /\nHallo\n\nThis one waits for you/);
  assert.match(ownerMail(readOrgRequest(ok, SECTORS, LOCALES)!, "Heime", true).text, /opens the pilot themselves/);
});

describe("the requests", () => {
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

  test("are kept and read back newest first", async () => {
    await saveOrgRequest(run, readOrgRequest(ok, SECTORS, LOCALES)!);
    await saveOrgRequest(run, readOrgRequest({ ...ok, sector: "hospitals", organisation: "Spital" }, SECTORS, LOCALES)!);
    const all = await recentOrgRequests(run);
    assert.equal(all.length, 2);
    assert.deepEqual(new Set(all.map((r) => r.sector)), new Set(["care", "hospitals"]));
    assert.equal(all[0]!.email, "anna@example.org");
  });

  test("keep their campaign", async () => {
    await saveOrgRequest(run, readOrgRequest({ ...ok, organisation: "Über LinkedIn", campaign: "linkedin/social/care-scenes" }, SECTORS, LOCALES)!);
    const found = (await recentOrgRequests(run)).find((r) => r.organisation === "Über LinkedIn");
    assert.equal(found?.campaign, "linkedin/social/care-scenes");
  });
});
