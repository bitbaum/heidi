import { test } from "node:test";
import assert from "node:assert/strict";
import { FIGURES, segmentDefaults } from "../../config/segments.ts";
import { unitFact } from "../../config/growth.ts";
import { market } from "../../kits/crm/market.ts";
import type { Account, Contact } from "../../kits/crm/model.ts";
import { stateOf } from "@bitbaum/adminkit/growth";
import { bestContact, briefOf, factsOf, keysOf, type Organisation, nextMove } from "./sales.ts";

/** Heidi's side of the workbench: what the writer is told about one organisation. Synthetic names only. */

const site = (over: Partial<Account>): Account => ({
  key: "s:testwiese@8610",
  name: "Alterszentrum Testwiese",
  level: "site",
  segment: "care",
  place: { town: "Uster", postcode: "8610" },
  size: { value: 312, unit: "beds" },
  tags: [],
  provenance: [{ source: "Pflegeheimliste Kanton Zürich", url: "https://list.example/heime.xlsx", seen: "2026-12-16" }],
  status: "listed",
  ...over,
});

const person = (over: Partial<Contact>): Contact => ({ id: "1", accountKey: "s:testwiese@8610", role: "Koch", provenance: [], state: "unverified", ...over });

function org(accounts: Account[], people: Contact[] = []): Organisation {
  const unit = market(accounts)[0]!;
  const profile = segmentDefaults("de").find((p) => p.id === "care")!;
  return { unit, segment: "care", profile, people, prospectId: "crm.s.testwiese", events: [], state: stateOf([]) };
}

test("unitFact says only what the list says: sites, size, town, and Zurich only for Zurich postcodes", () => {
  assert.equal(unitFact(market([site({})])[0]!), "Alterszentrum Testwiese in Uster hat 312 Betten.");
  const group: Account = { ...site({}), key: "g:gruppe", name: "Gruppe Test", level: "group", size: undefined };
  const two = market([group, site({ parentKey: "g:gruppe" }), site({ key: "s:b", name: "B", parentKey: "g:gruppe", place: { town: "Bern", postcode: "3000" }, size: { value: 40, unit: "beds" } })])[0]!;
  assert.equal(unitFact(two), "Gruppe Test führt 2 Standorte mit zusammen 352 Betten.");
});

test("factsOf leads with the list's sentence and its source, then what was learned, once each", () => {
  const learned = { text: "Das Zentrum bildet Lernende in der Pflege aus.", source: "testwiese.example", url: "https://testwiese.example/", seen: "2026-12-17" };
  const facts = factsOf(market([site({ facts: [learned, learned] })])[0]!);
  assert.deepEqual(facts, [
    { text: "Alterszentrum Testwiese in Uster hat 312 Betten.", source: "https://list.example/heime.xlsx" },
    { text: learned.text, source: learned.url },
  ]);
});

test("bestContact prefers an address, then a name, then the role the type asks for first; never a bounced one", () => {
  const roles = ["Leitung Bildung", "Pflegedienstleitung"];
  const people = [
    person({ id: "a", role: "Pflegedienstleitung", name: "Beat Beispiel" }),
    person({ id: "b", role: "Leitung Bildung", name: "Anna Muster", email: "a@x.example", state: "bounced" }),
    person({ id: "c", role: "Empfang", email: "info@x.example" }),
    person({ id: "d", role: "Leitung Bildung", name: "Carla Test", email: "c@x.example" }),
  ];
  assert.equal(bestContact(people, roles)?.id, "d");
  assert.equal(bestContact(people.filter((p) => p.id !== "d"), roles)?.id, "c");
  assert.equal(bestContact([], roles), null);
});

test("briefOf hands the writer the facts, the person, the type's words and one tracked link", () => {
  const o = org([site({})], [person({ role: "Leitung Bildung", name: "Anna Muster", email: "a@x.example" })]);
  const brief = briefOf(o, "Beat Beispiel, Heidi");
  assert.equal(brief.organisation, "Alterszentrum Testwiese");
  assert.deepEqual(brief.person, { name: "Anna Muster", role: "Leitung Bildung" });
  assert.equal(brief.facts[0]?.text, "Alterszentrum Testwiese in Uster hat 312 Betten.");
  assert.ok(brief.profile.pain && brief.profile.promise);
  const link = new URL(brief.link);
  assert.equal(link.searchParams.get("utm_campaign"), "outreach-care");
  assert.equal(link.searchParams.get("utm_content"), "crm.s.testwiese-0");
});

test("the next move: a call, then a list while nobody can be called, then a mail, then choosing", () => {
  assert.equal(nextMove({ reachable: 0, calls: 1, due: 3 }), "call");
  assert.equal(nextMove({ reachable: 0, calls: 0, due: 3 }), "numbers");
  assert.equal(nextMove({ reachable: 329, calls: 0, due: 3 }), "write");
  assert.equal(nextMove({ reachable: 329, calls: 0, due: 0 }), "quiet");
});

test("keysOf names the group and every site once", () => {
  const group: Account = { ...site({}), key: "g:gruppe", name: "Gruppe Test", level: "group" };
  assert.deepEqual(keysOf(market([group, site({ parentKey: "g:gruppe" })])[0]!), ["g:gruppe", "s:testwiese@8610"]);
});

test("every official figure can be opened and says when it was read", () => {
  const all = Object.entries(FIGURES).flatMap(([segment, list]) => (list ?? []).map((f) => ({ segment, ...f })));
  assert.ok(all.length > 0);
  const ids = new Set(segmentDefaults("de").map((p) => p.id));
  for (const f of all) {
    assert.ok(ids.has(f.segment), `${f.segment} is a customer type`);
    assert.match(f.url, /^https:\/\//, f.label);
    assert.match(f.seen, /^\d{4}-\d{2}-\d{2}$/, f.label);
    assert.ok(f.year >= 2020 && f.year <= Number(f.seen.slice(0, 4)), f.label);
    assert.ok(f.source && f.quote, `${f.label} names its source and the words it was read in`);
    assert.ok(Number.isFinite(f.value) && f.value > 0, f.label);
  }
});

test("every customer type has a name in both languages and words to write in", () => {
  const de = segmentDefaults("de");
  const en = segmentDefaults("en");
  assert.deepEqual(de.map((p) => p.id), en.map((p) => p.id));
  assert.equal(new Set(de.map((p) => p.id)).size, de.length);
  for (const p of de) assert.ok(p.name && p.pain && p.promise && p.roles?.length, p.id);
});
