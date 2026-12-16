import { test } from "node:test";
import assert from "node:assert/strict";
import { ROLES } from "../profile/goal.ts";
import { REASONS } from "../profile/reasons.ts";
import { INTERESTS } from "../../listening/interests.ts";
import { ROLE_LEAN, leanOf, leanScore, leanTags, tagsWithin, type LeanTable } from "./lean.ts";
import { sittingPool } from "./pool.ts";
import { ALL } from "./scope.ts";
import { planSession } from "./session.ts";
import { seeded } from "./random.ts";
import { scheduleAnswer, type Memory } from "./memory.ts";
import type { PracticeItem } from "./types.ts";
import { courseLean } from "../../course/lean.ts";
import { courseData } from "../../course/data.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";

const NOW = new Date("2026-12-16T09:00:00Z");
const DAY = 86_400_000;

const TABLE: LeanTable = {
  interests: { sport: { scenes: ["badi"], words: ["Ball"] }, food: { scenes: ["bakery"], words: [] }, kids: { scenes: ["playground"], words: [] } },
  reasons: { work: ["office"], care: ["ward"] },
  goals: { exam: ["counter"] },
};

test("the role table: every role, each brings work, and names only closed-list ids", () => {
  assert.deepEqual(Object.keys(ROLE_LEAN).sort(), [...ROLES].sort());
  for (const role of ROLES) {
    assert.ok(ROLE_LEAN[role].reasons.includes("work"), role);
    for (const r of ROLE_LEAN[role].reasons) assert.ok((REASONS as readonly string[]).includes(r), `${role}: ${r}`);
    for (const i of ROLE_LEAN[role].interests) assert.ok((INTERESTS as readonly string[]).includes(i), `${role}: ${i}`);
  }
  assert.deepEqual(ROLE_LEAN.care.reasons, ["care", "work"]);
  assert.deepEqual(ROLE_LEAN.hospitality.interests, ["food"]);
});

test("nothing chosen: no lean, so the round is the old round", () => {
  assert.equal(leanOf(TABLE, {}, NOW), null);
  assert.equal(leanOf(TABLE, { interests: ["games"] }, NOW), null, "an interest the course has nothing for leans nowhere");
  assert.equal(leanScore(null), undefined);
});

test("interests, reasons, a role and a goal ahead each choose their scenes; a goal that passed does not", () => {
  const lean = leanOf(TABLE, { interests: ["sport"], reasons: ["work"], role: { kind: "school" }, goal: { kind: "exam", date: "2027-03-01" } }, NOW)!;
  assert.deepEqual(lean.tags, ["goal:exam", "role:school", "reason:work", "interest:sport"]);
  assert.deepEqual(lean.scenes.get("office"), ["role:school", "reason:work"]);
  assert.deepEqual(lean.scenes.get("playground"), ["role:school"]);
  assert.deepEqual(lean.words.get("Ball"), ["interest:sport"]);
  const past = leanOf(TABLE, { goal: { kind: "exam", date: "2026-12-01" } }, NOW);
  assert.equal(past, null);
});

test("an item matches by its scene or its word, nothing else", () => {
  const lean = leanOf(TABLE, { interests: ["sport"] }, NOW);
  const line = { id: "a", kind: "cloze", source: { kind: "situation", scene: "badi", line: 1 } } as unknown as PracticeItem;
  const word = { id: "b", kind: "card", source: { kind: "word", word: "Ball", group: "g" } } as unknown as PracticeItem;
  const rule = { id: "c", kind: "pair", source: { kind: "rule", rule: "r" } } as unknown as PracticeItem;
  assert.deepEqual(leanTags(lean, line), ["interest:sport"]);
  assert.deepEqual(leanTags(lean, word), ["interest:sport"]);
  assert.deepEqual(leanTags(lean, rule), []);
});

test("a start line names a tag only where the scope's scenes have something for it", () => {
  const lean = leanOf(TABLE, { interests: ["sport"], reasons: ["work"] }, NOW);
  assert.deepEqual(tagsWithin(lean, null), ["reason:work", "interest:sport"]);
  assert.deepEqual(tagsWithin(lean, ["office", "ward"]), ["reason:work"]);
  assert.deepEqual(tagsWithin(lean, ["ward"]), []);
});

/**
 * THE MEASUREMENT (house rule: before and after). A scripted learner who
 * said sport and work, practising everything, daily, answering right: the
 * share of seated questions whose situation or word matches. Measured on
 * 2026-12-16 with 10 seeds × 10 days: 7.1% before, 21.6% after; first
 * sittings 5.0% before, 38.8% after. Here with fewer seeds to stay quick.
 */
test("a learner who said sport and work gets more of both, and the reviews are untouched", () => {
  const table = courseLean(courseData(ACTIVE_COURSE.id));
  const items = sittingPool(ALL);
  const lean = leanOf(table, { interests: ["sport"], reasons: ["work"] }, NOW);
  assert.ok(lean, "the course has sport and work to lean toward");
  const match = (item: PracticeItem) => leanTags(lean, item).length > 0;
  const share = (on: boolean) => {
    let seats = 0;
    let hits = 0;
    for (let seed = 1; seed <= 3; seed += 1) {
      let memory: Memory = {};
      const seen: string[] = [];
      for (let day = 0; day < 5; day += 1) {
        const now = new Date(NOW.getTime() + day * DAY);
        const plan = planSession({ items, saved: [], now, memory, seen, random: seeded(seed * 100 + day), ...(on ? { lean: leanScore(lean) } : {}) });
        // The same state, with and without the lean: the same reviews, in the same seats, and a full round.
        const other = planSession({ items, saved: [], now, memory, seen, random: seeded(seed * 100 + day), ...(on ? {} : { lean: leanScore(lean) }) });
        assert.deepEqual(plan.due, other.due, "a lean never moves a review");
        assert.equal(plan.items.length, other.items.length, "a lean never empties a seat");
        seats += plan.items.length;
        hits += plan.items.filter(match).length;
        for (const item of plan.items) {
          memory = scheduleAnswer(memory, item, "right", now);
          seen.push(item.id);
        }
      }
    }
    return hits / seats;
  };
  const before = share(false);
  const after = share(true);
  assert.ok(after >= before * 2, `before ${before.toFixed(3)}, after ${after.toFixed(3)}`);
});

/**
 * MEASURED (house rule): a learner who said only «I work in care», first
 * rounds on everything over 20 seeds: share of questions from the care and
 * work situations: 20.0% before, 26.3% after (Zurich German, 2026-12-16).
 */
test("a care worker's free round leans toward care and work", () => {
  const table = courseLean(courseData(ACTIVE_COURSE.id));
  const items = sittingPool(ALL);
  const lean = leanOf(table, { role: { kind: "care" } }, NOW);
  assert.ok(lean);
  assert.deepEqual(lean.tags, ["role:care"]);
  const match = (item: PracticeItem) => leanTags(lean, item).length > 0;
  const share = (on: boolean) => {
    let seats = 0;
    let hits = 0;
    for (let seed = 1; seed <= 20; seed += 1) {
      const plan = planSession({ items, saved: [], now: NOW, random: seeded(seed), ...(on ? { lean: leanScore(lean) } : {}) });
      seats += plan.items.length;
      hits += plan.items.filter(match).length;
    }
    return hits / seats;
  };
  const before = share(false);
  const after = share(true);
  // Measured 2026-12-16: 20.0% before, 26.3% after. Smaller than for sport
  // and work because much of the care material is above a beginner's level,
  // and a lean never seats a question off the level aimed at.
  assert.ok(after > before * 1.2, `before ${before.toFixed(3)}, after ${after.toFixed(3)}`);
});
