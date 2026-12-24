import { test } from "node:test";
import assert from "node:assert/strict";
import { courseData } from "../../course/data.ts";
import { COURSES, offered } from "../../course/registry.ts";
import { packOf } from "../../variety/active.ts";
import { fromDrillSet } from "./kinds/drill.ts";
import { KIND_META } from "./kinds/meta.ts";
import { remember, type History } from "./history.ts";
import { NO_MEMORY, scheduleAnswer, type Memory } from "./memory.ts";
import { EMPTY_MODEL, observe, patternHolds, type LearnerModel } from "./model.ts";
import { seeded } from "./random.ts";
import { ALL } from "./scope.ts";
import { planSession, requeue, type Plan } from "./session.ts";
import type { PracticeItem } from "./types.ts";

/**
 * GRAMMAR'S PLACE IN AN EVERYDAY SITTING (`GRAMMAR_TURN` in `session.ts`),
 * held for every course a learner can open that has grammar, so a course
 * added tomorrow is held to it by being in the register.
 */
const START = new Date("2026-11-01T08:00:00Z");
const SITTINGS = 5;
const WITH_GRAMMAR = COURSES.filter((course) => offered(course) && (packOf(course).grammar ?? []).some((topic) => (topic.drills ?? []).length > 0));

const isGrammar = (item: PracticeItem) => item.source.kind === "grammar";

/** Sittings one after another, each answer recorded as the session screen records it; three in four right. */
function sittings(items: readonly PracticeItem[], seed: number) {
  const answers = seeded(seed);
  let model: LearnerModel = EMPTY_MODEL;
  let memory: Memory = NO_MEMORY;
  let history: History = [];
  const plans: Plan[] = [];
  /** Sentences to build or write on a grammar pattern, and whether the pattern held when each was asked. */
  const produced: { id: string; held: boolean; couldChoose: boolean }[] = [];
  for (let round = 0; round < SITTINGS; round += 1) {
    const now = new Date(START.getTime() + round * 600_000);
    const plan = planSession({ items, saved: [], now, seen: history, model, memory, random: seeded(seed * 1000 + round) });
    plans.push(plan);
    let queue = plan.items;
    const asked: string[] = [];
    for (let at = 0; at < queue.length; at += 1) {
      const item = queue[at]!;
      const right = answers() < 0.75;
      history = remember(history, [item.id]);
      if (!asked.includes(item.id)) {
        if (item.source.kind === "grammar" && KIND_META[item.kind].rung === "produce" && plan.fresh.includes(item.id)) {
          const topic = item.source.topic;
          const couldChoose = items.some((other) => other.source.kind === "grammar" && other.source.topic === topic && KIND_META[other.kind].rung !== "produce" && !history.includes(other.id));
          produced.push({ id: item.id, held: patternHolds(model, topic), couldChoose });
        }
        model = observe(model, item, right ? "right" : "wrong");
        memory = scheduleAnswer(memory, { id: plan.reviewOf[item.id] ?? item.id, kind: item.kind }, right ? "right" : "wrong", now);
      }
      if (!right) queue = [...queue.slice(0, at + 1), ...requeue({ remaining: queue.slice(at + 1), item, asked })];
      asked.push(item.id);
    }
  }
  return { plans, produced };
}

test("there are courses with grammar to hold to this, the first one and one from zero", () => {
  assert.ok(WITH_GRAMMAR.length >= 3, WITH_GRAMMAR.map((course) => course.id).join(", "));
  assert.ok(WITH_GRAMMAR.some((course) => course.entry === "zero") && WITH_GRAMMAR.some((course) => course.entry !== "zero"));
});

test("every everyday sitting holds grammar, and never more than a quarter of it", () => {
  for (const course of WITH_GRAMMAR) {
    const items = courseData(course.id).pool.sittingPool(ALL);
    for (const seed of [1, 2]) {
      for (const [at, plan] of sittings(items, seed).plans.entries()) {
        const grammar = plan.items.filter(isGrammar).length;
        assert.ok(grammar >= 1, `${course.id}, learner ${seed}, sitting ${at + 1}: no grammar among ${plan.items.map((item) => item.kind).join(", ")}`);
        assert.ok(grammar <= plan.items.length / 4, `${course.id}, learner ${seed}, sitting ${at + 1}: ${grammar} of ${plan.items.length} are grammar`);
      }
    }
  }
});

test("no sentence is built or written on a pattern that does not hold yet, while the topic has a form left to choose", () => {
  for (const course of WITH_GRAMMAR) {
    const items = courseData(course.id).pool.sittingPool(ALL);
    for (const seed of [1, 2]) {
      const early = sittings(items, seed).produced.filter((one) => !one.held && one.couldChoose);
      assert.deepEqual(early.map((one) => one.id), [], `${course.id}, learner ${seed}`);
    }
  }
});

test("a drill is known by its id in every course, not only the first", () => {
  for (const course of WITH_GRAMMAR) {
    const items = courseData(course.id).pool.sittingPool(ALL);
    const drills = items.filter(fromDrillSet);
    assert.ok(drills.length >= 40, `${course.id}: ${drills.length} drills found by id`);
    assert.ok(drills.every(isGrammar), course.id);
  }
});
