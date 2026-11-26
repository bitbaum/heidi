import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { GOAL_WEEKS, HABIT_ANSWERS, PAUSE_DAYS, PILE, PRIORITY, SETTLED_ANSWERS, SPEAK_AFTER_ANSWERS, observe, type Usage } from "./usage.ts";
import { EMPTY_STREAK, rhythm, touch, withWeekGoal, type WeekMark } from "../progress/streak.ts";
import { SHIPPED_PACKS } from "../../variety/active.ts";
import { frontDoor } from "../../variety/pack.ts";

const week = (days: number, goal: number, current = false): WeekMark => ({ week: "2026-W01", days, goal, reached: days >= goal, current });
/** Four finished weeks at their goal, and this one under way. */
const STEADY = [week(3, 3), week(3, 3), week(3, 3), week(3, 3), week(1, 3, true)];

/** Somebody for whom nothing needs attention: every rule below changes one thing from here. */
const fine: Usage = {
  daysSinceLast: 1,
  due: 4,
  weeks: STEADY,
  weekGoal: 3,
  answers: { situations: 60, words: 40, grammar: 20 },
  listened: 3,
  spoken: 2,
  firstSkill: "listening",
  nextScene: "doctor",
};

describe("«Nutze ich Heidi gut?»: one observation, most useful first", () => {
  test("everything in order says so, and suggests the next new thing", () => {
    assert.deepEqual(observe(fine), { id: "fine", action: { kind: "scene", id: "doctor" } });
    assert.deepEqual(observe({ ...fine, nextScene: null }), { id: "fine", action: { kind: "round" } });
  });

  test("a brand-new learner is told nothing, and given nothing to feel behind on", () => {
    const fresh: Usage = { ...fine, daysSinceLast: null, due: 0, weeks: rhythm(EMPTY_STREAK, "2026-11-25"), answers: { situations: 0, words: 0, grammar: 0 }, listened: 0, spoken: 0 };
    assert.deepEqual(observe(fresh), { id: "new" });
  });

  test("a long pause with reviews waiting comes before everything else", () => {
    const paused: Usage = { ...fine, daysSinceLast: PAUSE_DAYS, due: 29, answers: { situations: 0, words: 80, grammar: 0 }, listened: 0, spoken: 0 };
    assert.deepEqual(observe(paused), { id: "pause", days: PAUSE_DAYS, due: 29, action: { kind: "review" } });
    // One day short of a pause, the same pile is a pile.
    assert.equal(observe({ ...paused, daysSinceLast: PAUSE_DAYS - 1 }).id, "piling");
    // A pause with nothing waiting is nobody's business: the next rule that applies speaks.
    assert.notEqual(observe({ ...fine, daysSinceLast: 30, due: 0 }).id, "pause");
  });

  test("reviews piling up, without a pause", () => {
    assert.deepEqual(observe({ ...fine, due: PILE }), { id: "piling", due: PILE, action: { kind: "review" } });
    assert.equal(observe({ ...fine, due: PILE - 1 }).id, "fine");
  });

  test("a goal missed three weeks running: offer the number they did manage", () => {
    const weeks = [week(4, 4), week(2, 4), week(1, 4), week(2, 4), week(0, 4, true)];
    assert.deepEqual(observe({ ...fine, weekGoal: 4, weeks }), { id: "goalHigh", goal: 4, action: { kind: "goal", to: 2 } });
  });

  test("the goal is not called too high after two weeks, in a week still running, or at one day", () => {
    assert.equal(observe({ ...fine, weekGoal: 4, weeks: [week(4, 4), week(4, 4), week(1, 4), week(2, 4), week(0, 4, true)] }).id, "fine");
    assert.equal(observe({ ...fine, weeks: [week(3, 3), week(3, 3), week(3, 3), week(3, 3), week(0, 3, true)] }).id, "fine");
    assert.equal(observe({ ...fine, weekGoal: 1, weeks: [week(0, 1), week(0, 1), week(1, 1), week(0, 1), week(0, 1, true)] }).id, "fine");
  });

  test("three weeks with no practice at all are a pause, not a goal that is too high", () => {
    const weeks = [week(3, 3), week(0, 3), week(0, 3), week(0, 3), week(0, 3, true)];
    assert.notEqual(observe({ ...fine, daysSinceLast: 2, weeks }).id, "goalHigh");
  });

  test("never listened, where the pack says listening comes first", () => {
    assert.deepEqual(observe({ ...fine, listened: 0 }), { id: "listenFirst", action: { kind: "listen" } });
    assert.notEqual(observe({ ...fine, listened: 0, answers: { situations: SETTLED_ANSWERS - 1, words: 0, grammar: 0 }, spoken: 1 }).id, "listenFirst");
  });

  test("the first skill is read from the pack, never assumed", () => {
    // A course that opens on writing does not tell its learners they have not listened.
    assert.notEqual(observe({ ...fine, listened: 0, firstSkill: "texting" }).id, "listenFirst");
    for (const pack of SHIPPED_PACKS) {
      const expected = frontDoor(pack) === "listening" ? "listenFirst" : "fine";
      assert.equal(observe({ ...fine, listened: 0, firstSkill: frontDoor(pack) }).id, expected, pack.tag);
    }
  });

  test("only single words so far: a situation is suggested", () => {
    const words: Usage = { ...fine, answers: { situations: 0, words: HABIT_ANSWERS, grammar: 0 } };
    assert.deepEqual(observe(words), { id: "wordsOnly", action: { kind: "scene", id: "doctor" } });
    assert.deepEqual(observe({ ...words, nextScene: null }), { id: "wordsOnly", action: { kind: "situations" } });
    assert.notEqual(observe({ ...words, answers: { situations: 0, words: HABIT_ANSWERS - 1, grammar: 0 } }).id, "wordsOnly");
  });

  test("only situations so far, in a course that does not open on listening: a listening lesson", () => {
    const one: Usage = { ...fine, firstSkill: "texting", listened: 0, answers: { situations: HABIT_ANSWERS, words: 0, grammar: 0 } };
    assert.deepEqual(observe(one), { id: "situationsOnly", action: { kind: "listen" } });
  });

  test("speaking never tried, once there is something to say", () => {
    assert.deepEqual(observe({ ...fine, spoken: 0 }), { id: "speakNever", action: { kind: "speak" } });
    assert.equal(observe({ ...fine, spoken: 0, answers: { situations: SPEAK_AFTER_ANSWERS - 1, words: 0, grammar: 0 } }).id, "fine");
  });

  test("a goal passed three weeks running: offer the least of those weeks", () => {
    const weeks = [week(3, 3), week(5, 3), week(4, 3), week(6, 3), week(1, 3, true)];
    assert.deepEqual(observe({ ...fine, weeks }), { id: "goalLow", goal: 3, action: { kind: "goal", to: 4 } });
    // Meeting a goal exactly is the goal working.
    assert.equal(observe({ ...fine, weeks: STEADY }).id, "fine");
    assert.equal(observe({ ...fine, weekGoal: 7, weeks: [week(7, 7), week(7, 7), week(7, 7), week(7, 7), week(1, 7, true)] }).id, "fine");
  });

  test("the rules are tried in the documented order", () => {
    // Everything wrong at once: each time the first rule is put right, the next one speaks.
    const high = [week(4, 4), week(1, 4), week(1, 4), week(2, 4), week(0, 4, true)];
    let u: Usage = { ...fine, daysSinceLast: 9, due: 40, weekGoal: 4, weeks: high, answers: { situations: 0, words: 50, grammar: 0 }, listened: 0, spoken: 0 };
    const seen: string[] = [];
    const next = (change: Partial<Usage>) => {
      seen.push(observe(u).id);
      u = { ...u, ...change };
    };
    next({ daysSinceLast: 1 });
    next({ due: 0 });
    next({ weekGoal: 2, weeks: STEADY });
    next({ listened: 1 });
    next({ answers: { situations: 30, words: 50, grammar: 0 } });
    next({ spoken: 1 });
    seen.push(observe(u).id);
    assert.deepEqual(seen, ["pause", "piling", "goalHigh", "listenFirst", "wordsOnly", "speakNever", "fine"]);
    // And that order is the published one.
    assert.deepEqual(seen, PRIORITY.filter((id) => seen.includes(id)));
  });

  test("there is always exactly one observation, and at most one action", () => {
    for (const u of [fine, { ...fine, due: 99, listened: 0, spoken: 0 }]) {
      const o = observe(u);
      assert.ok(PRIORITY.includes(o.id));
    }
    assert.equal(GOAL_WEEKS, 3);
  });
});

describe("the three learners the page is checked against", () => {
  test("active and balanced: «das läuft gut», with the next situation", () => {
    let s = withWeekGoal(EMPTY_STREAK, 3);
    for (const day of ["2026-10-27", "2026-10-29", "2026-10-31", "2026-11-03", "2026-11-05", "2026-11-07", "2026-11-10", "2026-11-12", "2026-11-14", "2026-11-17", "2026-11-19", "2026-11-21", "2026-11-23", "2026-11-24"]) {
      s = touch(s, day);
    }
    const weeks = rhythm(s, "2026-11-25");
    assert.deepEqual(weeks.map((w) => w.days), [3, 3, 3, 3, 2]);
    assert.equal(observe({ ...fine, weeks, daysSinceLast: 1 }).id, "fine");
  });

  test("words only, a five-day pause, 29 reviews waiting: the pause is what is said", () => {
    const o = observe({ ...fine, daysSinceLast: 5, due: 29, answers: { situations: 0, words: 120, grammar: 0 }, listened: 0, spoken: 0 });
    assert.equal(o.id, "pause");
  });
});
