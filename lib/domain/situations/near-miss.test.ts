import { test } from "node:test";
import assert from "node:assert/strict";
import { nearMisses } from "./near-miss.ts";

test("the line from the phone: the negation out, and the day moved", () => {
  const got = nearMisses("Am Sonntag wird nicht gewaschen.", "k", "de-CH");
  assert.equal(got[0], "Am Sonntag wird gewaschen.");
  assert.match(got[1]!, /^Am (Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag) wird nicht gewaschen\.$/);
});

test("kein- becomes ein-, in its own form and case", () => {
  assert.equal(nearMisses("Ich habe keine Zeit.", "k", "de")[0], "Ich habe eine Zeit.");
  assert.equal(nearMisses("Kein Problem, das machen wir heute.", "k", "de")[0], "Ein Problem, das machen wir heute.");
});

test("pairs swap either way and keep their capital; a number goes up by one", () => {
  assert.ok(nearMisses("Heute ist die Waschküche besetzt.", "k", "de").includes("Morgen ist die Waschküche besetzt."));
  assert.ok(nearMisses("Wir treffen uns um 6 Uhr.", "k", "de").includes("Wir treffen uns um 7 Uhr."));
  assert.ok(nearMisses("Die Praxis ist links.", "k", "de").includes("Die Praxis ist rechts."));
});

test("nothing to turn, nothing made; and only for a German bridge", () => {
  assert.deepEqual(nearMisses("Grüezi, Frau Meier.", "k", "de"), []);
  assert.deepEqual(nearMisses("Am Sonntag wird nicht gewaschen.", "k", "ru"), []);
  assert.deepEqual(nearMisses("Nicht.", "k", "de"), []);
});

test("the same sentence and key give the same options", () => {
  assert.deepEqual(nearMisses("Am Sonntag wird nicht gewaschen.", "a", "de"), nearMisses("Am Sonntag wird nicht gewaschen.", "a", "de"));
});
