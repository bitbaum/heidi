import { test } from "node:test";
import assert from "node:assert/strict";
import { NUDGE_UP_AFTER } from "./difficulty.ts";
import { PACK_ITEMS } from "./published.ts";
import { RELEARN_GAP } from "./session.ts";
import { answeredBefore, firstCount, nudgeAfter, rightRun, swapLevel, swappableAhead, withMissed, type Given } from "./sitting-run.ts";

const [A, B, C, D, E, F, G] = PACK_ITEMS;
const ids = (items: readonly { id: string }[]) => items.map((i) => i.id);
const right = (id: string): Given => ({ id, outcome: "right" });
const wrong = (id: string): Given => ({ id, outcome: "wrong" });

test("first answers are counted once, however often a question came back", () => {
  assert.equal(firstCount([wrong("a"), right("b"), right("a")]), 2);
  assert.equal(answeredBefore([wrong("a")], "a"), true);
  assert.equal(answeredBefore([wrong("a")], "b"), false);
});

test("the run counts right answers at the end, and a miss ends it", () => {
  assert.equal(rightRun([]), 0);
  assert.equal(rightRun([wrong("a"), right("b"), right("c")]), 2);
  assert.equal(rightRun([right("a"), wrong("b")]), 0);
});

test("enough right first answers in a row suggest a step up, said with how many", () => {
  const before = Array.from({ length: NUDGE_UP_AFTER - 1 }, (_, i) => right(`q${i}`));
  const quiet = nudgeAfter(before.slice(1), right("last"), 0);
  assert.equal(quiet.step, 0);
  const up = nudgeAfter(before, right("last"), 0);
  assert.deepEqual(up, { step: 1, right: NUDGE_UP_AFTER, answered: NUDGE_UP_AFTER });
});

test("the run is read from the last change of level, so one streak is not two suggestions", () => {
  const before = Array.from({ length: NUDGE_UP_AFTER }, (_, i) => right(`q${i}`));
  assert.equal(nudgeAfter(before, right("next"), NUDGE_UP_AFTER).step, 0);
});

test("a second attempt at a question does not count towards the run", () => {
  const before = [wrong("a"), ...Array.from({ length: NUDGE_UP_AFTER - 1 }, (_, i) => right(`q${i}`))];
  assert.equal(nudgeAfter(before, right("a"), 0).answered, NUDGE_UP_AFTER);
  assert.equal(nudgeAfter(before, right("a"), 0).step, 0);
});

test("a missed question comes back once, a few questions later, and not a second time", () => {
  const queue = [A, B, C, D, E, F];
  const after = withMissed(queue, 0, []);
  assert.equal(after.length, queue.length + 1);
  assert.equal(after[1 + RELEARN_GAP].id, A.id);
  assert.deepEqual(ids(withMissed(after, 1 + RELEARN_GAP, [A.id])), ids(after));
  assert.deepEqual(ids(withMissed(queue, 99, [])), ids(queue));
});

test("a change of level swaps only new questions that are still ahead", () => {
  const queue = [A, B, C, D];
  const plan = { fresh: [A.id, C.id], beyond: [D.id], left: 5 };
  assert.deepEqual(ids(swappableAhead(queue, 1, plan)), [C.id, D.id]);
  const out = swapLevel(queue, 1, plan, { items: [E], fresh: [E.id], beyond: [] });
  assert.deepEqual(ids(out.session), [A.id, B.id, E.id, D.id]);
  assert.deepEqual(out.plan, { fresh: [A.id, E.id], beyond: [D.id], left: 5 });
});

test("a review ahead is never swapped, and with nothing to swap the sitting is unchanged", () => {
  const queue = [A, B, C];
  const plan = { fresh: [], beyond: [], left: 0 };
  assert.deepEqual(swappableAhead(queue, 0, plan), []);
  assert.deepEqual(ids(swapLevel(queue, 0, plan, { items: [G], fresh: [G.id], beyond: [] }).session), ids(queue));
});
