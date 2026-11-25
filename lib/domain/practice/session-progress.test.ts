import assert from "node:assert/strict";
import { test } from "node:test";
import { requeue, sittingProgress } from "./session.ts";
import type { PracticeItem } from "./types.ts";

const item = (id: string) => ({ id }) as PracticeItem;
const PLAN = ["a", "b", "c", "d", "e", "f", "g", "h"];

/** Drives a sitting the way the session screen does: answer, requeue a miss, step on. */
function run(plan: readonly string[], wrong: ReadonlySet<number>) {
  let queue = plan.map(item);
  const asked: string[] = [];
  const seen: ReturnType<typeof sittingProgress>[] = [];
  for (let at = 0; at < queue.length; at++) {
    seen.push(sittingProgress(queue.map((i) => i.id), at));
    if (wrong.has(at)) {
      queue = [...queue.slice(0, at + 1), ...requeue({ remaining: queue.slice(at + 1), item: queue[at], asked })];
    }
    asked.push(queue[at].id);
  }
  return { seen, end: sittingProgress(queue.map((i) => i.id), queue.length), length: queue.length };
}

test("the total does not change while a sitting runs, however many are missed", () => {
  // It read 1/8, 2/9, 4/10: the queue grew with every miss and the counter counted the queue.
  const { seen, length } = run(PLAN, new Set([0, 1, 7]));
  assert.equal(length, 11, "three misses came back once each");
  assert.deepEqual([...new Set(seen.map((s) => s.total))], [8]);
});

test("the number never goes backwards and never passes the total", () => {
  const { seen } = run(PLAN, new Set([0, 1, 2, 3, 4, 5, 6, 7]));
  for (let i = 1; i < seen.length; i++) assert.ok(seen[i].n >= seen[i - 1].n, `step ${i} went back`);
  assert.ok(seen.every((s) => s.n >= 1 && s.n <= s.total));
});

test("a miss is counted beside the total, as a repeat still to come", () => {
  const { seen } = run(PLAN, new Set([0]));
  assert.deepEqual(seen[0], { n: 1, done: 0, total: 8, repeats: 0 });
  // Missed: it waits three questions on, and says so.
  assert.deepEqual(seen[1], { n: 2, done: 1, total: 8, repeats: 1 });
  // ON the second attempt: the number is the last new question reached.
  assert.deepEqual(seen[4], { n: 4, done: 4, total: 8, repeats: 1 });
  // Past it: nothing waiting, and the count goes on from where it was.
  assert.deepEqual(seen[5], { n: 5, done: 4, total: 8, repeats: 0 });
});

test("a sitting without a miss counts exactly as before", () => {
  const { seen, end } = run(PLAN, new Set());
  assert.deepEqual(seen.map((s) => s.n), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.ok(seen.every((s) => s.repeats === 0));
  assert.deepEqual(end, { n: 8, done: 8, total: 8, repeats: 0 });
});

test("an empty queue is not a division by zero", () => {
  assert.deepEqual(sittingProgress([], 0), { n: 1, done: 0, total: 0, repeats: 0 });
});
