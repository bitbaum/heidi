import { test } from "node:test";
import assert from "node:assert/strict";
import { analyse, percent } from "./analysis.ts";
import { confirms, distinctiveWords, guessDomains, hostCarries, peoplePages } from "./confirm.ts";
import { market } from "./market.ts";
import type { Account, Contact } from "./model.ts";
import { checkPeople, findPeople, looksLikeName, rankPeople } from "./people.ts";
import { pageLinks, phoneMentions } from "./quick.ts";
import { headline, mergeProfiles, segmentId, type Profile } from "./segments.ts";

/** The sales workbench's kits: the market in numbers, a website confirmed, people read off a page, types as data. Synthetic names only. */

const site = (name: string, over: Partial<Account> = {}): Account => ({
  key: `s:${name.toLowerCase().replace(/\W+/g, "-")}`,
  name,
  level: "site",
  segment: "care",
  place: { town: "Zürich", postcode: "8000" },
  tags: [],
  provenance: [{ source: "Liste", seen: "2026-12-17" }],
  status: "listed",
  ...over,
});

// ---------------------------------------------------------------- analysis

const ACCOUNTS: Account[] = [
  { ...site("Gruppe Nord"), key: "g:nord", level: "group" },
  site("Nord A", { parentKey: "g:nord", size: { value: 120, unit: "beds" }, place: { town: "Uster", district: "Uster", postcode: "8610" }, phone: "+41440000001" }),
  site("Nord B", { parentKey: "g:nord", size: { value: 80, unit: "beds" }, place: { town: "Uster", district: "Uster", postcode: "8610" } }),
  site("Heim Ost", { size: { value: 150, unit: "beds" }, place: { town: "Winterthur", district: "Winterthur", postcode: "8400" }, website: "https://ost.example/", status: "working" }),
  site("Heim Süd", { key: "s:heim-sud", size: { value: 40, unit: "beds" }, place: { town: "Horgen", district: "Horgen", postcode: "8810" }, status: "parked" }),
  site("Heim West", { place: { town: "Dietikon", district: "Dietikon", postcode: "8953" } }),
];

test("analyse counts what a list holds the way a seller asks: organisations, sites, size, reach", () => {
  const units = market(ACCOUNTS);
  const people = new Map<string, Contact[]>([["s:heim-sud", [{ id: "1", accountKey: "s:heim-sud", role: "Leitung", name: "Anna Muster", email: "a@sud.example", provenance: [], state: "unverified" }]]]);
  const a = analyse(units, people);
  assert.equal(a.units, 4, "the group's two sites are one decision");
  assert.equal(a.sites, 5);
  assert.deepEqual(a.sizes, [{ unit: "beds", value: 390 }]);
  assert.deepEqual(a.reach, { phone: 1, website: 1, email: 1, person: 1 });
  assert.deepEqual(a.status, { listed: 2, working: 1, parked: 1 });
});

test("concentration names the fewest organisations that hold half the size, largest first", () => {
  const a = analyse(market(ACCOUNTS));
  assert.equal(a.concentration?.total, 390);
  assert.equal(a.concentration?.half, 1, "the group alone holds 200 of 390 beds");
  assert.deepEqual(
    a.concentration?.top.map((u) => [u.name, u.value]),
    [
      ["Gruppe Nord", 200],
      ["Heim Ost", 150],
      ["Heim Süd", 40],
    ],
  );
});

test("size bands count sites, and a site without size is in none of them", () => {
  const a = analyse(market(ACCOUNTS));
  assert.deepEqual(
    a.bands?.map((b) => [b.label, b.sites]),
    [
      ["<50", 1],
      ["50–99", 1],
      ["100–199", 2],
      ["200+", 0],
    ],
  );
});

test("regions go by district when most sites name one, else by town", () => {
  assert.equal(analyse(market(ACCOUNTS)).regions?.by, "district");
  assert.equal(analyse(market(ACCOUNTS)).regions?.rows[0]?.name, "Uster");
  const towns = ACCOUNTS.map((x) => ({ ...x, place: { ...x.place, district: undefined } }));
  assert.equal(analyse(market(towns)).regions?.by, "town");
});

test("an empty list analyses to zeros, not to errors", () => {
  const a = analyse([]);
  assert.equal(a.units, 0);
  assert.equal(a.concentration, null);
  assert.equal(a.regions, null);
});

test("percent never shows 0 % for something that is there", () => {
  assert.equal(percent(1, 1000), "<1 %");
  assert.equal(percent(1, 3), "33 %");
  assert.equal(percent(0, 0), "–");
});

// ---------------------------------------------------------------- confirming a website

test("a page confirms a website by the list's phone number, written any common way", () => {
  const account = { name: "Alterszentrum Testwiese", phone: "+41447142725", place: { postcode: "8000", town: "Zürich" } };
  assert.equal(confirms(account, "Telefon 044 714 27 25 · Empfang")?.kind, "phone");
  assert.equal(confirms(account, "Tel. +41 (0)44 714 27 25")?.kind, "phone");
  assert.equal(confirms(account, "Telefon 044 714 27 26"), null, "one digit off is someone else");
});

test("without the phone, the postcode and a distinctive word of the name confirm; the market's common words do not", () => {
  const account = { name: "Alterszentrum Testwiese", place: { postcode: "8000", town: "Zürich" } };
  const common = new Set(["alterszentrum"]);
  assert.deepEqual(distinctiveWords(account.name, common), ["testwiese"]);
  assert.deepEqual(distinctiveWords(account.name), ["alterszentrum", "testwiese"], "the kit knows no market's words");
  assert.equal(confirms(account, "Willkommen im Testwiese, Wiesenweg 1, 8000 Zürich", common)?.kind, "address");
  assert.equal(confirms(account, "Alterszentrum am See, 8000 Zürich", common), null, "the common word and the town are everyone's");
  assert.equal(confirms(account, "Testwiese, 18000 Bern", common), null, "the postcode must stand alone");
});

test("an address match needs a name word that is not the town, and on someone else's host it proves nothing", () => {
  const account = { name: "Regionales Zentrum Testtal", place: { postcode: "8999", town: "Testtal" } };
  const common = new Set(["regionales", "zentrum"]);
  assert.equal(confirms(account, "Laden am Platz, 8999 Testtal", common), null, "the town's own name is everyone's in that town");
  const home = { name: "Haus Wiesengrund", place: { postcode: "8999", town: "Testdorf" } };
  const page = "Haus Wiesengrund, Dorfweg 2, 8999 Testdorf";
  assert.equal(confirms(home, page, new Set(["haus"]), "www.wiesengrund-testdorf.ch")?.kind, "address");
  assert.equal(confirms(home, page, new Set(["haus"]), "www.agentur.example"), null, "a postcode and a word on another site");
  assert.ok(hostCarries("www.wiesen-grund.ch", ["wiesengrund"]));
});

test("guessDomains tries the name joined, its distinctive words, and the word with the town", () => {
  const guesses = guessDomains("Alters- und Pflegeheim Wiesengrund", "Testdorf", "ch", new Set(["alters", "pflegeheim"]));
  assert.equal(guesses[0], "alters-pflegeheim-wiesengrund.ch");
  assert.ok(guesses.includes("wiesengrund.ch"));
  assert.ok(guesses.includes("wiesengrund-testdorf.ch"));
  assert.ok(guesses.every((g) => !g.split(/[-.]/).includes("und")), "short words are left out");
  assert.ok(guesses.length <= 8);
});

test("peoplePages reads team pages first, then contact, about and imprint; never files", () => {
  const html = `<a href="/impressum">Impressum</a><a href="/kontakt">Kontakt</a><a href="/ueber-uns/team/">Unser Team</a><a href="/jahresbericht.pdf">Leitung (PDF)</a><a href="https://elsewhere.example/team">Team</a><a href="/angebot">Angebot</a>`;
  const links = pageLinks(html, "https://heim.example/");
  assert.deepEqual(peoplePages(links), ["https://heim.example/ueber-uns/team/", "https://heim.example/kontakt", "https://heim.example/impressum"]);
});

test("phoneMentions keeps the words a number was written in", () => {
  assert.deepEqual(phoneMentions("Rufen Sie an: 044 714 27 25.").map((m) => m.phone), ["+41447142725"]);
});

// ---------------------------------------------------------------- people on a page

const PAGE = "Unser Team. Anna Muster, Leiterin Bildung, anna.muster@heim.example, Tel. 044 111 22 33. Beat Beispiel, Geschäftsführer. Info: info@heim.example";

test("checkPeople keeps a person only when the page says their name and role together", () => {
  const answer = {
    people: [
      { name: "Anna Muster", role: "Leiterin Bildung", email: "anna.muster@heim.example", phone: "044 111 22 33", quote: "Anna Muster, Leiterin Bildung" },
      { name: "Beat Beispiel", role: "Geschäftsführer", email: "beat@heim.example", quote: "Beat Beispiel, Geschäftsführer" },
      { name: "Carla Erfunden", role: "Pflegedienstleitung", quote: "Carla Erfunden, Pflegedienstleitung" },
      { name: "Anna Muster", role: "Pflegedienstleitung", quote: "Anna Muster, Pflegedienstleitung" },
      { name: "Unser Team", role: "Team", quote: "Unser Team" },
      { name: "info@heim.example", role: "Info", quote: "Info: info@heim.example" },
    ],
  };
  const { people, dropped } = checkPeople(answer, PAGE, "Heim Example");
  assert.deepEqual(
    people.map((p) => [p.name, p.role, p.email ?? null, p.phone ?? null]),
    [
      ["Anna Muster", "Leiterin Bildung", "anna.muster@heim.example", "+41441112233"],
      ["Beat Beispiel", "Geschäftsführer", null, null],
    ],
    "an address or number the page does not show is dropped, the person kept",
  );
  assert.deepEqual(
    dropped.map((d) => d.why),
    ["the name is not on the page", "the passage is not on the page", "the role is not in the passage", "not a person's name"],
  );
});

test("findPeople says so when no model answered at all, rather than reporting nobody", async () => {
  await assert.rejects(findPeople("Anna Muster, Leiterin", "Heim Example", async () => {
    throw new Error("429 daily");
  }), /429 daily/);
});

test("looksLikeName accepts names with particles and titles, refuses the organisation and things that are not names", () => {
  assert.ok(looksLikeName("Dr. med. Anna von Muster"));
  assert.ok(looksLikeName("Beat van der Beispiel"));
  assert.ok(looksLikeName("Carla de la Test"));
  assert.ok(!looksLikeName("Leiterin der Pflege"), "a lowercase word not after a particle is not part of a name");
  assert.ok(!looksLikeName("Anna"));
  assert.ok(!looksLikeName("Heim Example", "Heim Example AG"));
  assert.ok(!looksLikeName("info@heim.example"));
  assert.ok(!looksLikeName("anna muster"));
});

test("rankPeople puts the roles the product asks for first, then leadership", () => {
  const ranked = rankPeople(
    [
      { name: "A B", role: "Koch", quote: "" },
      { name: "C D", role: "Geschäftsleiterin", quote: "" },
      { name: "E F", role: "Leiterin Bildung", quote: "" },
    ],
    ["Leitung Bildung", "Bildung"],
  );
  assert.deepEqual(ranked.map((p) => p.role), ["Leiterin Bildung", "Geschäftsleiterin", "Koch"]);
});

test("findPeople asks again after a messy answer and keeps the better one", async () => {
  const answers = [
    JSON.stringify({ people: [{ name: "Carla Erfunden", role: "Leitung", quote: "Carla Erfunden, Leitung" }] }),
    JSON.stringify({ people: [{ name: "Anna Muster", role: "Leiterin Bildung", quote: "Anna Muster, Leiterin Bildung" }] }),
  ];
  const found = await findPeople(PAGE, "Heim Example", async (_m, attempt) => ({ text: answers[attempt]!, model: `m${attempt}` }));
  assert.deepEqual(found.people.map((p) => p.name), ["Anna Muster"]);
  assert.equal(found.model, "m1");
});

// ---------------------------------------------------------------- types as data

const DEFAULTS: Profile[] = [
  { id: "care", name: "Pflege", pain: "Mundart im Rapport.", roles: ["Leitung Bildung"] },
  { id: "schools", name: "Schulen", pain: "Eltern sprechen Mundart." },
];

test("mergeProfiles lays a workspace's changes over the defaults, field by field, then adds its own types", () => {
  const merged = mergeProfiles(DEFAULTS, [
    { id: "care", pain: "Neu geschrieben.", roles: [] },
    { id: "hotels", name: "Hotels", pain: "Gäste sprechen Mundart." },
    { id: "nameless", pain: "ohne Namen" },
    { id: "schools", hidden: true },
  ]);
  assert.deepEqual(
    merged.map((p) => [p.id, p.pain, p.custom ?? false, p.hidden ?? false]),
    [
      ["care", "Neu geschrieben.", false, false],
      ["schools", "Eltern sprechen Mundart.", false, true],
      ["hotels", "Gäste sprechen Mundart.", true, false],
    ],
  );
  assert.deepEqual(merged[0]!.roles, ["Leitung Bildung"], "an empty stored list does not erase the default");
});

test("segmentId makes a stable id from a name", () => {
  assert.equal(segmentId("Hotels & Gastro Zürich"), "hotels-gastro-zuerich");
  assert.equal(segmentId("  Écoles  "), "ecoles");
});

test("headline leads with the workspace's area, then the first figure", () => {
  const f = (area: string, value: number) => ({ label: "Heime", value, unit: "Betriebe", area, year: 2025, source: "x", url: "https://x.example", seen: "2026-12-17" });
  assert.equal(headline({ id: "a", name: "A", figures: [f("CH", 1465), f("ZH", 212)] }, "ZH")?.value, 212);
  assert.equal(headline({ id: "a", name: "A", figures: [f("CH", 1465)] }, "ZH")?.value, 1465);
  assert.equal(headline({ id: "a", name: "A" }), null);
});
