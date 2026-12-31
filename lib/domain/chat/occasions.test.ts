import { test } from "node:test";
import assert from "node:assert/strict";
import { easterSunday, occasionOn } from "./occasions.ts";

test("Easter Sunday matches the known dates", () => {
  assert.deepEqual(easterSunday(2026), { month: 4, day: 5 });
  assert.deepEqual(easterSunday(2027), { month: 3, day: 28 });
  assert.deepEqual(easterSunday(2024), { month: 3, day: 31 });
});

test("New Year spans the turn of the year", () => {
  // The day it was asked for: a friend's long New Year's message, no offer to write back.
  assert.equal(occasionOn(2026, 12, 31), "newYear");
  assert.equal(occasionOn(2027, 1, 3), "newYear");
  assert.equal(occasionOn(2027, 1, 7), null);
});

test("Christmas, Valentine's, Mother's Day and the 1st of August open ahead of the day", () => {
  assert.equal(occasionOn(2026, 12, 20), "christmas");
  assert.equal(occasionOn(2027, 2, 12), "valentine");
  // Mother's Day 2027 is Sunday 9 May.
  assert.equal(occasionOn(2027, 5, 5), "mothersDay");
  assert.equal(occasionOn(2027, 5, 10), null);
  assert.equal(occasionOn(2027, 7, 30), "nationalDay");
});

test("Easter week is an occasion; an ordinary day is not", () => {
  assert.equal(occasionOn(2027, 3, 25), "easter");
  assert.equal(occasionOn(2027, 10, 14), null);
});
