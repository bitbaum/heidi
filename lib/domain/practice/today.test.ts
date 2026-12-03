import { test } from "node:test";
import assert from "node:assert/strict";
import { NO_STATS, tally } from "./stats.ts";
import { knownToday, rightToday } from "./today.ts";

const MORNING = new Date(2026, 11, 3, 9, 0);
const NOON = new Date(2026, 11, 3, 12, 0);
const YESTERDAY = new Date(2026, 11, 2, 18, 0);

test("right today and not wrong today is known today", () => {
  const s = tally(NO_STATS, "line:apero:3", { outcome: "right", mode: "choose" }, MORNING);
  assert.equal(rightToday(s["line:apero:3"], NOON), true);
  assert.deepEqual([...knownToday(s, NOON)], ["line:apero:3"]);
});

test("a mistake today lifts it, even when a later answer was right", () => {
  let s = tally(NO_STATS, "word:öppis", { outcome: "wrong", mode: "choose" }, MORNING);
  s = tally(s, "word:öppis", { outcome: "right", mode: "choose" }, NOON);
  assert.equal(rightToday(s["word:öppis"], NOON), false);
});

test("yesterday's right answer says nothing about today", () => {
  const s = tally(NO_STATS, "word:gah", { outcome: "right", mode: "choose" }, YESTERDAY);
  assert.equal(knownToday(s, NOON).size, 0);
});

test("a wrong answer yesterday does not hold back a right one today", () => {
  let s = tally(NO_STATS, "word:gah", { outcome: "wrong", mode: "choose" }, YESTERDAY);
  s = tally(s, "word:gah", { outcome: "right", mode: "choose" }, MORNING);
  assert.equal(rightToday(s["word:gah"], NOON), true);
});
