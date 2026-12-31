import { test } from "node:test";
import assert from "node:assert/strict";
import { FORBIDDEN_CLAIMS, SECTORS, SECTOR_PAGE, HOW_IT_STARTS, DATA_BOUNDARY, DECISION_FAQ, sectorLocale } from "./sectors.ts";

/**
 * Sales copy is where "claim nothing untrue" is hardest to hold, so it is the
 * one place worth enforcing with a test rather than with good intentions.
 */

test("every sector is written in every language, with nothing left blank", () => {
  for (const s of SECTORS) {
    for (const [field, copy] of Object.entries({
      name: s.name,
      moment: s.moment,
      stake: s.stake,
      offer: s.offer,
      unknown: s.unknown,
    })) {
      assert.ok(copy.de.trim().length > 0, `${s.id}.${field} has no German`);
      assert.ok(copy.en.trim().length > 0, `${s.id}.${field} has no English`);
      for (const lang of ["fr", "it", "rm", "ru"] as const) assert.ok(copy[lang].trim().length > 0, `${s.id}.${field} has no ${lang}`);
      assert.notEqual(copy.de, copy.en, `${s.id}.${field} is the same string twice — one is untranslated`);
    }
  }
});

/**
 * THE RULE. No customers, no pilots, no case studies — because there are none.
 */
test("NO SECTOR CLAIMS A CUSTOMER THIS PRODUCT DOES NOT HAVE", () => {
  const everything = JSON.stringify(SECTORS).toLowerCase();
  for (const claim of FORBIDDEN_CLAIMS) {
    assert.ok(
      !everything.includes(claim.toLowerCase()),
      `the sector copy says "${claim}" — there are no customers, and a page that says otherwise is the fastest way to lose the first one`,
    );
  }
});

/**
 * `unknown` is the field that turns a page into a meeting. A sector without a
 * real question has quietly become a claim.
 */
test("every sector names something we would have to learn from them", () => {
  for (const s of SECTORS) {
    assert.ok(s.unknown.de.length > 30, `${s.id} has no real open question`);
    // A question, not a hedge: it has to be about THEM, not about us being humble.
    assert.ok(
      /\b(ob|was|wie|wer)\b/i.test(s.unknown.de),
      `${s.id}.unknown reads as modesty rather than as a question`,
    );
  }
});

test("the moment is a scene, not a benefit", () => {
  // The field that decides whether the rest gets read. Vendor abstractions are
  // what it exists instead of.
  const vendorSpeak = /\b(solution|synergy|empower|leverage|seamless|Lösung für alle|ganzheitlich)\b/i;
  for (const s of SECTORS) {
    assert.ok(s.moment.de.length > 80, `${s.id}.moment is too short to be a scene`);
    assert.ok(!vendorSpeak.test(s.moment.de + s.moment.en), `${s.id}.moment slipped into vendor language`);
  }
});

test("a sector that states a fact cites where to check it", () => {
  for (const s of SECTORS) {
    if (!s.fact) continue;
    assert.ok(s.fact.source.startsWith("https://"), `${s.id} states a fact with no source`);
    assert.ok(s.fact.text.de.length > 40 && s.fact.text.en.length > 40, `${s.id} fact is not stated in both`);
  }
  // The strongest one is load-bearing for the schools argument and must stay.
  const schools = SECTORS.find((s) => s.id === "schools");
  assert.ok(schools?.fact, "the kindergarten dialect ruling is the whole schools case");
  assert.match(schools.fact.source, /zh\.ch/, "and it is cited to the canton, not to a newspaper");
});

test("the reader gets German in the German-speaking locales and English otherwise", () => {
  assert.equal(sectorLocale("de"), "de");
  assert.equal(sectorLocale("gsw"), "de", "a Züridütsch reader is a German-speaking reader");
  assert.equal(sectorLocale("fr"), "en");
  assert.equal(sectorLocale("ru"), "en");
  assert.equal(sectorLocale("it"), "en");
  assert.equal(sectorLocale("rm"), "en");
});

test("the sectors are the ones with somebody else's problem to solve", () => {
  const ids = SECTORS.map((s) => s.id);
  for (const expected of ["care", "hospitals", "schools", "relocation"]) {
    assert.ok(ids.includes(expected as never), `${expected} is missing`);
  }
  assert.equal(new Set(ids).size, ids.length, "duplicate sector id");
});

test("every sector names situations that exist, and a pilot in both languages", async () => {
  const { sceneById } = await import("../situations/display.ts");
  const { sceneIdsOf } = await import("../domain/orgs/sector-courses.ts");
  const { ACTIVE_COURSE } = await import("../course/registry.ts");
  for (const sector of SECTORS) {
    const scenes = sceneIdsOf(sector, ACTIVE_COURSE.id);
    assert.ok(scenes.length >= 3, `${sector.id} lists fewer than three situations`);
    for (const id of scenes) assert.ok(sceneById(id), `${sector.id} names a situation that does not exist: ${id}`);
    assert.ok(sector.pilot.de.trim() && sector.pilot.en.trim(), `${sector.id} has no pilot`);
    for (const claim of FORBIDDEN_CLAIMS) {
      assert.ok(!`${sector.pilot.de} ${sector.pilot.en}`.toLowerCase().includes(claim.toLowerCase()), `${sector.id}.pilot says "${claim}"`);
    }
  }
});

test("the care page lists every care scene the pack has, so new ones appear by themselves", async () => {
  const { SITUATIONS } = await import("../situations/active.ts");
  const care = SITUATIONS.find((pack) => pack.id === "care")?.situations.map((scene) => scene.id) ?? [];
  assert.deepEqual(SECTORS.find((sector) => sector.id === "care")?.scenes, care);
});

test("the German sector pages say «Sie» to a decision-maker, never «du»", () => {
  // The organisation pages are the one place on the site that says «Sie»
  // (lib/i18n/address.test.ts names why). A «du» here is a missed string.
  const german: string[] = [];
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object")
      for (const [k, x] of Object.entries(v)) {
        if (k === "de" && typeof x === "string") german.push(x);
        else walk(x);
      }
  };
  walk([SECTORS, SECTOR_PAGE, HOW_IT_STARTS, DATA_BOUNDARY, DECISION_FAQ]);
  const informal = /\b(du|dein\w*|dich|dir|euch|euer\w*)\b/i;
  assert.deepEqual(german.filter((t) => informal.test(t.replace(/«[^»]*»/g, ""))), []);
});

test("a manager's answers say what the code says: the server's city and country, the vendors' country", async () => {
  const { HOSTING, VENDOR_PLACES } = await import("./privacy.ts");
  const data = DECISION_FAQ.map((e) => e.a.en).join(" ");
  assert.ok(data.includes(HOSTING.provider) && data.includes(HOSTING.city), "the hosting answer names another place than HOSTING");
  assert.equal(HOSTING.country, "DE", "the answer says Germany; HOSTING moved");
  assert.ok(Object.values(VENDOR_PLACES).every((v) => v.country === "US"), "the answer says the US; a vendor moved");
  // No price on the page until one is set and paid (FORBIDDEN numbers otherwise).
  assert.doesNotMatch(data, /CHF|Fr\.|\d+\s*(francs|Franken)/);
});

test("every sector video and its poster are files in public/, small enough for a phone", async () => {
  const { statSync } = await import("node:fs");
  for (const s of SECTORS) {
    if (!s.video) continue;
    for (const path of [s.video.src, s.video.poster]) {
      const size = statSync(new URL(`../../public${path}`, import.meta.url)).size;
      assert.ok(size > 0 && size < 2_000_000, `${path}: ${size} bytes`);
    }
  }
});
