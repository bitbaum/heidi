import { test } from "node:test";
import assert from "node:assert/strict";
import { CHECK_ANYWAY_DAYS, CHECK_GAP_DAYS, GOAL_SCENES, PILOT_DAYS, coursePath, leadStage, seatEnd, type CourseScene } from "./journey.ts";

const NOW = new Date("2026-12-28T09:00:00.000Z");
const DAY = 86_400_000;
const ago = (days: number) => new Date(NOW.getTime() - days * DAY).toISOString();
const scenes = (sure: number, met: number, fresh: number): CourseScene[] =>
  [...Array(sure).fill("steady"), ...Array(met).fill("met"), ...Array(fresh).fill("new")].map((standing, i) => ({ id: `s${i}`, standing, held: 0, askable: 9 }));

test("a course has one next step from joining to done", () => {
  const at = (input: Partial<Parameters<typeof coursePath>[0]>) => coursePath({ check: true, scenes: scenes(0, 0, 14), before: null, after: null, ...input }, NOW);
  assert.equal(at({}).step, "first-check");
  assert.deepEqual([at({ before: ago(1) }).step, at({ before: ago(1) }).goal], ["practise", GOAL_SCENES]);
  assert.equal(at({ before: ago(3), scenes: scenes(9, 0, 5) }).step, "wait", "all practised, but too early to measure again");
  assert.equal(at({ before: ago(CHECK_GAP_DAYS), scenes: scenes(9, 0, 5) }).step, "second-check");
  assert.equal(at({ before: ago(CHECK_GAP_DAYS), scenes: scenes(6, 0, 8) }).step, "practise");
  assert.equal(at({ before: ago(CHECK_ANYWAY_DAYS), scenes: scenes(6, 0, 8) }).step, "second-check", "the check does not wait for the eighth situation for ever");
  assert.equal(at({ before: ago(30), after: ago(1), scenes: scenes(7, 0, 7) }).step, "practise", "the second check does not replace the practice");
  const done = at({ before: ago(30), after: ago(1), scenes: scenes(9, 0, 5) });
  assert.deepEqual([done.step, done.reached, done.opensAt], ["done", GOAL_SCENES, null], "never «9 of 8»");
});

test("a short course asks for what it has, and one without a check is finished by practising", () => {
  assert.equal(coursePath({ check: true, scenes: scenes(0, 0, 4), before: ago(1), after: null }, NOW).goal, 4);
  assert.equal(coursePath({ check: false, scenes: scenes(1, 0, 6), before: null, after: null }, NOW).step, "practise");
  assert.equal(coursePath({ check: false, scenes: scenes(7, 0, 0), before: null, after: null }, NOW).step, "done");
});

test("a situation begun comes before a new one", () => {
  assert.equal(coursePath({ check: false, scenes: [...scenes(1, 0, 2), { id: "begun", standing: "met", held: 1, askable: 9 }], before: null, after: null }, NOW).next, "begun");
});

test("the lead is told the one thing the pilot needs now", () => {
  const at = (joined: number[], first: number, second: number, check = true) => leadStage({ joined: joined.map(ago), first, second, check }, NOW).stage;
  assert.equal(at([], 0, 0), "invite");
  assert.equal(at([3, 2, 1], 1, 0), "first-check");
  assert.equal(at([3, 2, 1], 3, 0), "practise");
  assert.equal(at([PILOT_DAYS, 2, 1], 3, 1), "second-check");
  assert.equal(at([PILOT_DAYS, 2, 1], 3, 3), "result");
  assert.equal(at([3], 0, 0, false), "practise");
  assert.equal(at([PILOT_DAYS], 0, 0, false), "result");
});

test("a seat's days add up, and days given after the end begin on their own day", () => {
  assert.equal(seatEnd([]), null);
  const given = (days: number, at: number) => ({ days, createdAt: new Date(ago(at)) });
  assert.equal(seatEnd([given(30, 0), given(42, 10)])!.toISOString(), new Date(NOW.getTime() + (42 - 10 + 30) * DAY).toISOString());
  assert.equal(seatEnd([given(42, 100), given(30, 0)])!.toISOString(), new Date(NOW.getTime() + 30 * DAY).toISOString());
});

test("the lead reminds from the first second check on, and gets a result even if one person never sits it", () => {
  const joined = ["2026-12-01T08:00:00.000Z", "2026-12-01T08:00:00.000Z", "2026-12-01T08:00:00.000Z"];
  const at = (days: number) => new Date(Date.parse(joined[0]!) + days * 86_400_000);
  const stage = (second: number, days: number) => leadStage({ joined, first: 3, second, check: true }, at(days)).stage;
  assert.equal(stage(0, 20), "practise");
  assert.equal(stage(1, 20), "second-check");
  assert.equal(stage(2, 41), "second-check");
  assert.equal(stage(2, 42), "result");
});
