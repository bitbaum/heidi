import { test } from "node:test";
import assert from "node:assert/strict";
import { EMPTY_MODEL, frontierOf, type LearnerModel } from "../domain/practice/model.ts";
import { belowStart, targetLevel, withoutBasics } from "../domain/practice/difficulty.ts";
import { planSession } from "../domain/practice/session.ts";
import { drawLesson, LESSON } from "../domain/lessons/lesson.ts";
import { seeded } from "../domain/practice/random.ts";
import { nextSituation } from "../domain/situations/next.ts";
import { progressAcross } from "../domain/situations/progress.ts";
import { NO_MEMORY } from "../domain/practice/memory.ts";
import { startLevelOf, withHears } from "../domain/profile/profile.ts";
import { courseData } from "./data.ts";
import { COURSES, offered } from "./registry.ts";

/**
 * «If someone knows English, they should not be shown what «to be» is»
 * (owner, 2026-12-31). In every open course, whatever the language: what a
 * learner says they follow decides what they are asked, everywhere it is
 * chosen.
 */
const NOW = new Date(2026, 11, 31, 12);
const OPEN = COURSES.filter(offered).map((course) => course.id);

test("where a learner starts is what they said, and the beginning until they said it", () => {
  assert.equal(startLevelOf(null), 1);
  assert.equal(startLevelOf(withHears(null, "little")), 1);
  assert.equal(startLevelOf(withHears(null, "some")), 2);
  assert.equal(startLevelOf(withHears(null, "most")), 3);
});

test("what they said is a starting point: answers that clearly do not hold step it down, and it is found again", () => {
  const at = (levels: LearnerModel["levels"]) => ({ ...EMPTY_MODEL, levels });
  assert.equal(frontierOf(EMPTY_MODEL, 3), 3);
  assert.equal(frontierOf(at({ "3": { asked: 12, missed: 7 } }), 3), 2);
  assert.equal(frontierOf(at({ "3": { asked: 12, missed: 7 }, "2": { asked: 12, missed: 6 } }), 3), 1);
  assert.equal(frontierOf(at({ "3": { asked: 11, missed: 11 } }), 3), 3, "too few answers to say");
  // Not up again into the level that just slipped, however well the one below holds.
  assert.equal(frontierOf(at({ "3": { asked: 12, missed: 7 }, "2": { asked: 12, missed: 0 } }), 3), 2);
  // Unsaid, exactly as before.
  assert.equal(frontierOf(at({ "1": { asked: 12, missed: 2 } })), 2);
  assert.equal(targetLevel(EMPTY_MODEL, "easier", 3), 2);
});

for (const id of OPEN) {
  test(`${id}: ten rounds and every lesson for somebody who follows most of it hold no beginner's question`, () => {
    const data = courseData(id);
    const seen: string[] = [];
    for (let round = 0; round < 10; round += 1) {
      const { items } = planSession({ items: data.bank.asked, saved: [], now: NOW, seen, start: 3, random: seeded(round + 1) });
      assert.ok(items.length > 0, `round ${round + 1} is empty`);
      const easy = items.filter((item) => belowStart(item, 3));
      assert.deepEqual(easy.map((item) => item.id), [], `round ${round + 1}`);
      seen.push(...items.map((item) => item.id));
    }
    // A lesson is one situation: its easy questions only where it has too few others.
    for (const lesson of new Set(data.guided.paths.flatMap((path) => path.lessons))) {
      const pool = data.pool.sittingPool({ kind: "scene", id: lesson }).filter((item) => item.kind !== "card");
      const draw = drawLesson(pool, seeded(7), [], 3);
      const asked = [...draw.test, ...draw.warmup];
      const others = pool.filter((item) => !belowStart(item, 3)).length;
      if (others >= 4 * (LESSON.test + LESSON.warmup)) assert.ok(asked.filter((item) => belowStart(item, 3)).length <= 2, `${lesson}: ${asked.filter((i) => belowStart(i, 3)).map((i) => i.id)}`);
    }
  });

  test(`${id}: a beginner still begins at the beginning`, () => {
    const data = courseData(id);
    const plan = (start?: 1) => planSession({ items: data.bank.asked, saved: [], now: NOW, random: seeded(3), ...(start ? { start } : {}) }).items.map((item) => item.id);
    assert.deepEqual(plan(1), plan());
    assert.equal(withoutBasics(data.bank.asked, 1, 30).length, data.bank.asked.length);
  });

  test(`${id}: a new situation under their level is offered after the others`, () => {
    const data = courseData(id);
    const progress = progressAcross(data.outlines, { model: EMPTY_MODEL, memory: NO_MEMORY }, NOW);
    const levels = progress.map((p) => p.level ?? 3);
    const next = nextSituation({ reasons: [], situations: [], start: 2 }, progress, null)!;
    const level = progress.find((p) => p.scene === next.scene)!.level ?? 3;
    if (levels.some((l) => l >= 2)) assert.ok(level >= 2, `${next.scene} is level ${level}`);
  });
}
