import { test } from "node:test";
import assert from "node:assert/strict";
import { mondayOf, teamWeek } from "./team-week.ts";

const days = (...n: number[]) => n.map((d, i) => ({ actorId: `a${i}`, days: d }));

test("the week starts on Monday, on every day of it", () => {
  for (const day of ["2026-12-28", "2026-12-30", "2027-01-03"]) assert.equal(mondayOf(new Date(`${day}T12:00:00Z`)), "2026-12-28");
  assert.equal(mondayOf(new Date("2027-01-04T00:00:00Z")), "2027-01-04");
});

test("the sum shows from three people who practised, never for fewer", () => {
  assert.equal(teamWeek(2, days(3, 3)), null);
  assert.deepEqual(teamWeek(6, []), { goal: 12, days: null });
  assert.deepEqual(teamWeek(6, days(5, 2, 0)), { goal: 12, days: null });
  assert.deepEqual(teamWeek(6, days(5, 2, 1)), { goal: 12, days: 8 });
});

test("nothing about one person leaves it", () => {
  assert.deepEqual(Object.keys(teamWeek(4, days(1, 2, 3))!).sort(), ["days", "goal"]);
});
