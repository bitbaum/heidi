import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanLabel, countdown, daysTo, decodeGoal, decodeRole, goalAhead, isDay } from "./goal.ts";
import { decodeProfile, withGoal, withRole } from "./profile.ts";
import { recommendPath, type LearningPath } from "../paths/path.ts";
import { courseData } from "../../course/data.ts";
import { courseLean } from "../../course/lean.ts";
import { COURSES } from "../../course/registry.ts";
import { leanOf, leanScore, leanTags } from "../practice/lean.ts";
import { planSession } from "../practice/session.ts";
import { ALL } from "../practice/scope.ts";
import { seeded } from "../practice/random.ts";
import type { PracticeItem } from "../practice/types.ts";

const NOW = new Date(2026, 11, 16, 10, 0, 0);

test("a day must exist", () => {
  assert.equal(isDay("2027-03-01"), true);
  assert.equal(isDay("2027-02-30"), false);
  assert.equal(isDay("2027-3-1"), false);
  assert.equal(isDay(20270301), false);
});

test("a label is a few words, never markup, an address or a link", () => {
  assert.equal(cleanLabel("  fide   im März "), "fide im März");
  assert.equal(cleanLabel("<b>x</b>"), null);
  assert.equal(cleanLabel("me@example.org"), null);
  assert.equal(cleanLabel("https://example.org"), null);
  assert.equal(cleanLabel("x".repeat(41)), null);
});

test("decoding keeps only what a screen can read", () => {
  assert.deepEqual(decodeGoal({ kind: "exam", date: "2027-03-01", label: "fide" }), { kind: "exam", date: "2027-03-01", label: "fide" });
  assert.deepEqual(decodeGoal({ kind: "exam", date: "2027-03-01", label: "<x>" }), { kind: "exam", date: "2027-03-01" });
  assert.equal(decodeGoal({ kind: "holiday", date: "2027-03-01" }), undefined);
  assert.equal(decodeGoal({ kind: "exam", date: "soon" }), undefined);
  assert.deepEqual(decodeRole({ kind: "care", label: "nights" }), { kind: "care" }, "only «other» keeps words");
  assert.deepEqual(decodeRole({ kind: "other", label: "Logistik" }), { kind: "other", label: "Logistik" });
  assert.equal(decodeRole({ kind: "pilot" }), undefined);
});

test("the profile record carries the goal and the role, and sync reads them back", () => {
  const record = withRole(withGoal(null, { kind: "start", date: "2027-02-01", label: "Lausanne" }, NOW), { kind: "health" }, NOW);
  const back = decodeProfile(JSON.stringify(record))!;
  assert.deepEqual(back.goal, { kind: "start", date: "2027-02-01", label: "Lausanne" });
  assert.deepEqual(back.role, { kind: "health" });
  assert.equal(withGoal(record, null, NOW).goal, undefined);
  assert.equal(withGoal(record, { kind: "exam", date: "2027-02-30" }, NOW).goal, undefined, "an impossible day removes it");
  assert.equal(withRole(record, null, NOW).role, undefined);
});

test("the countdown: weeks while two or more, days in the last fortnight, nothing once past", () => {
  assert.equal(daysTo({ date: "2026-12-16" }, NOW), 0);
  assert.deepEqual(countdown({ date: "2027-03-01" }, NOW), { unit: "weeks", n: 10 });
  assert.deepEqual(countdown({ date: "2026-12-29" }, NOW), { unit: "days", n: 13 });
  assert.deepEqual(countdown({ date: "2026-12-30" }, NOW), { unit: "weeks", n: 2 });
  assert.deepEqual(countdown({ date: "2026-12-16" }, NOW), { unit: "days", n: 0 });
  assert.equal(countdown({ date: "2026-12-15" }, NOW), null);
  assert.equal(goalAhead({ date: "2026-12-15" }, NOW), false);
});

test("a goal ahead chooses the path marked for it, after this week's need and before the reasons", () => {
  const paths: LearningPath[] = [
    { id: "work", course: "c", reasons: ["work"], title: { de: "", en: "" }, lessons: [] },
    { id: "exam", course: "c", reasons: ["moving"], goals: ["exam"], title: { de: "", en: "" }, lessons: [] },
    { id: "call", course: "c", reasons: ["everyday"], immediate: ["call"], title: { de: "", en: "" }, lessons: [] },
  ];
  assert.equal(recommendPath(paths, "c", ["work"])?.id, "work");
  assert.equal(recommendPath(paths, "c", ["work"], [], null, "exam")?.id, "exam");
  assert.equal(recommendPath(paths, "c", ["work"], [], "call", "exam")?.id, "call");
  assert.equal(recommendPath(paths, "c", ["work"], [], null, "event")?.id, "work", "a goal no path prepares for changes nothing");
});

/**
 * MEASURED (house rule): in the course with an exam path, a learner with an
 * exam goal ahead and nothing else said. Share of a first round's questions
 * from that path's lessons, over 400 seeds: 20.2% before, 29.4% after.
 */
test("an exam goal leans a free round toward the course's exam path", () => {
  const course = COURSES.find((c) => courseData(c.id).guided.paths.some((p) => p.goals?.includes("exam")));
  if (!course) return;
  const data = courseData(course.id);
  const items = data.pool.sittingPool(ALL);
  const lean = leanOf(courseLean(data), { goal: { kind: "exam", date: "2027-03-01" } }, NOW);
  assert.ok(lean);
  const match = (item: PracticeItem) => leanTags(lean, item).length > 0;
  const share = (on: boolean) => {
    let seats = 0;
    let hits = 0;
    for (let seed = 1; seed <= 400; seed += 1) {
      const plan = planSession({ items, saved: [], now: NOW, random: seeded(seed), start: 2, ...(on ? { lean: leanScore(lean) } : {}) });
      seats += plan.items.length;
      hits += plan.items.filter(match).length;
    }
    return hits / seats;
  };
  // Somebody past the first words (`start: 2`): an exam starts at A2, and a beginner is asked nothing above their level.
  // Measured 2026-12-31: 1.6% before, 23.7% after in the Zurich German course (citizenship), 7.5% and 31.6% in Standard German.
  const before = share(false);
  const after = share(true);
  // Measured 2026-12-16 (de-ch, fide path): 15.0% before, 28.1% after. Measured 2026-12-17 after the
  // de-ch reading checks (verify, meaning, pick) joined the pool: 23.7% before, 34.4% after. The new
  // kinds carry exam tags and take seats of their own, so the unleaned share rose; the lean still adds
  // about a tenth of the round, and leans further than it did (34.4% against 28.1%).
  // Measured 2026-12-24, with a grammar seat in every round: 20.2% before, 29.4% after over 400 seeds. 20 seeds
  // were too few to judge by: the same planner read 22.5% and 28.7% there. The two bounds below are unchanged.
  assert.ok(after - before >= 0.08, `before ${before.toFixed(3)}, after ${after.toFixed(3)}`);
  assert.ok(after > before * 1.3, `before ${before.toFixed(3)}, after ${after.toFixed(3)}`);
});
