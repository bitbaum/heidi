import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_DIFFICULTY, fadedOut, targetLevel } from "./difficulty.ts";
import { planSession } from "./session.ts";
import { NO_MEMORY, REVIEWS_PER_DAY, dueCount, scheduleAnswer, todayCount, type Memory } from "./memory.ts";
import { PACK_ITEMS } from "./published.ts";
import { EMPTY_MODEL, observe, type LearnerModel } from "./model.ts";
import { remember, type History } from "./history.ts";
import { seeded } from "./random.ts";

/**
 * TWELVE WEEKS OF A SIMULATED LEARNER (practice plan step 4: «the due pile
 * stays bounded over twelve simulated weeks»).
 *
 * The learner: every question in the packs, four in five answered right
 * (seeded, so the run is the same every time), one sitting every morning and
 * up to two more that day while anything is still due. The pile is counted
 * each morning.
 *
 * Measured on 2026-12-01. On the old fixed ladder (1, 3, 7, 16, 35 days, a
 * new question in half of every sitting) the pile at the end of weeks 1–12
 * was 35, 102, 185, 262, 344, 424, 503, 578, 655, 739, 820, 917: about 80 more
 * every week, never coming down. With FSRS and new questions paused while
 * the pile is large it was 20, 49, 52, 49, 56, 52, 45, 56, 56, 62, 53, 56,
 * at most 69, with 438 questions learned (1,007 on the ladder: the ladder
 * kept adding questions it never got back to).
 *
 * WHAT COUNTS AS THE PILE: the cards that are due and that a sitting will
 * still ask. A «like German» question never missed stops being reviewed once
 * the learner is past level 1 (`fadedOut`), but its card keeps its date, so
 * `dueCount` goes on counting it. Found on 2026-12-06 when 151 grammar drills
 * changed which questions this learner met: they spent three weeks on level 1
 * and then rose, and `dueCount` read 137 while the planner owed 52. The same
 * run on the code before the drills does it too (answers seeded 6, level 1
 * until week 12: 51, then 93, 113, 123, 127, 150, 172 in weeks 13–18). So the
 * pile here leaves the faded cards out, which is what the scheduler promises;
 * the count a learner is shown (`todayCount`) still includes them, and that
 * is a defect of its own, not this test's subject.
 *
 * The bound asserted is the shape, not the decimals: the pile in the last
 * four weeks is never more than four days' cap and not higher than in weeks
 * 3–4 by more than one day's cap, so it does not grow.
 */
test("the due pile stays bounded over twelve simulated weeks", () => {
  const DAY = 86_400_000;
  const BY_ID = new Map(PACK_ITEMS.map((item) => [item.id, item]));
  const start = new Date("2026-11-02T07:00:00Z");
  const answers = seeded(7);
  let memory: Memory = NO_MEMORY;
  let model: LearnerModel = EMPTY_MODEL;
  let history: History = [];
  const piles: number[] = [];
  for (let day = 0; day < 84; day++) {
    const morning = new Date(start.getTime() + day * DAY);
    const target = targetLevel(model, DEFAULT_DIFFICULTY);
    const asked = Object.keys(memory).filter((id) => !fadedOut(BY_ID.get(id)!, memory[id], target));
    piles.push(dueCount(memory, morning, asked));
    assert.ok(todayCount(memory, morning) <= REVIEWS_PER_DAY);
    for (let sitting = 0; sitting < 3; sitting++) {
      const now = new Date(morning.getTime() + sitting * 3_600_000);
      if (sitting > 0 && dueCount(memory, now) === 0) break;
      const plan = planSession({ items: PACK_ITEMS, saved: [], now, seen: history, model, memory, random: seeded(day * 10 + sitting) });
      for (const item of plan.items) {
        const right = answers() < 0.8;
        history = remember(history, [item.id]);
        model = observe(model, item, right ? "right" : "wrong");
        memory = scheduleAnswer(memory, { id: plan.reviewOf[item.id] ?? item.id, kind: item.kind }, right ? "right" : "wrong", now);
      }
    }
  }
  const weekly = piles.filter((_, i) => i % 7 === 6);
  const late = Math.max(...piles.slice(-28));
  const early = Math.max(...piles.slice(14, 28));
  assert.ok(late <= 4 * REVIEWS_PER_DAY, `pile ${late} in the last four weeks (weekly ${weekly.join(", ")})`);
  assert.ok(late <= early + REVIEWS_PER_DAY, `pile grew from ${early} to ${late} (weekly ${weekly.join(", ")})`);
  assert.ok(Object.keys(memory).length > 300, "the learner still meets new questions");
});
