import { test } from "node:test";
import assert from "node:assert/strict";
import { readInterest } from "./interest.ts";
import { PLANNED_LANGUAGES, REGION_MAX, SWISS_LANGUAGES } from "../../config/languages.ts";
import { DISPLAY } from "../../variety/display.ts";

const good = { email: " Anna@Example.ch ", language: "gsw", consent: true, locale: "ru" };

test("an address, a planned language and consent are kept, tidied", () => {
  const r = readInterest({ ...good, region: "  Kanton   Waadt " });
  assert.deepEqual(r, { ok: true, value: { email: "anna@example.ch", language: "gsw", region: "Kanton Waadt", locale: "ru" } });
});

test("no consent, no row", () => {
  for (const consent of [undefined, false, "true", 1]) {
    assert.deepEqual(readInterest({ ...good, consent }), { ok: false, problem: "consent" });
  }
});

test("only a language that is planned can be asked for", () => {
  for (const language of ["gsw-zh", "es", "", undefined]) {
    assert.deepEqual(readInterest({ ...good, language }), { ok: false, problem: "language" });
  }
  for (const l of PLANNED_LANGUAGES) assert.equal(readInterest({ ...good, language: l.id }).ok, true);
});

test("something that is not an address is refused", () => {
  for (const email of ["", "anna", "anna@", "a b@c.ch", "anna@example", `${"a".repeat(260)}@example.ch`, 7]) {
    assert.deepEqual(readInterest({ ...good, email }), { ok: false, problem: "email" });
  }
});

test("the region is optional, short, and an unknown interface language falls back", () => {
  const r = readInterest({ ...good, region: "x".repeat(500), locale: "xx" });
  assert.ok(r.ok);
  assert.equal(r.value.region?.length, REGION_MAX);
  assert.equal(r.value.locale, "de");
  const blank = readInterest({ ...good, region: "   " });
  assert.ok(blank.ok);
  assert.equal(blank.value.region, null);
});

test("the first available language is the one a deployment teaches by default, and no available one takes a wish", () => {
  const available = SWISS_LANGUAGES.filter((l) => l.status === "available");
  assert.ok(available.length >= 1);
  assert.equal(available[0].endonym, DISPLAY.endonym);
  assert.equal(PLANNED_LANGUAGES.length, SWISS_LANGUAGES.length - available.length);
});
