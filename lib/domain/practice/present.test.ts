import { test } from "node:test";
import assert from "node:assert/strict";
import { PACK_ITEMS } from "./published.ts";
import { laidOutIn, presented, presentedIn } from "./present.ts";
import { seeded } from "./random.ts";
import type { PracticeItem } from "./types.ts";

/** The right answer, read the way each view reads it. */
function answerOf(item: PracticeItem): unknown {
  if ("options" in item && typeof (item as { answer?: unknown }).answer === "number") {
    const c = item as unknown as { options: readonly string[]; answer: number };
    return c.options[c.answer];
  }
  if (item.kind === "match") return item.targets.map((t, i) => `${t}=${item.bridges[item.answer[i]]}`).sort();
  if (item.kind === "gaptext") return item.answer.map((b) => item.bank[b]);
  return null;
}

test("every item, however it is laid out, still has the same right answer", () => {
  const random = seeded(3);
  for (const item of PACK_ITEMS) {
    for (let k = 0; k < 3; k++) assert.deepEqual(answerOf(presented(item, random)), answerOf(item), item.id);
  }
});

test("the layout really changes: the right option is not always in the same place", () => {
  const random = seeded(11);
  const four = PACK_ITEMS.find((i) => "options" in i && (i as unknown as { options: string[] }).options.length === 4)!;
  const places = new Set(Array.from({ length: 40 }, () => (presented(four, random) as unknown as { answer: number }).answer));
  assert.ok(places.size >= 3, `answer only ever at ${[...places]}`);
});

test("ids and sources are untouched, so the model records the same question", () => {
  const random = seeded(5);
  for (const item of PACK_ITEMS.slice(0, 200)) {
    const shown = presented(item, random);
    assert.equal(shown.id, item.id);
    assert.deepEqual(shown.source, item.source);
  }
});

test("in one sitting the same question is laid out the same way; in another sitting, not", () => {
  const four = PACK_ITEMS.filter((i) => "options" in i && (i as unknown as { options: string[] }).options.length === 4).slice(0, 50);
  for (const item of four) assert.deepEqual(presentedIn(item, 7), presentedIn(item, 7), item.id);
  const moved = four.filter((item) => (presentedIn(item, 7) as unknown as { answer: number }).answer !== (presentedIn(item, 8) as unknown as { answer: number }).answer);
  assert.ok(moved.length > four.length / 2, `only ${moved.length} of ${four.length} moved between sittings`);
});

test("no position can be learnt: over many sittings the right answer sits in every place about equally often", () => {
  // Chi-squared against an even spread, per number of options, over the
  // questions with options and 200 sittings. The bound is the 99.9% point;
  // the seeds are fixed, so the test is the same every run.
  const CRITICAL: Record<number, number> = { 2: 10.83, 3: 13.82, 4: 16.27 };
  for (const n of [2, 3, 4]) {
    const items = PACK_ITEMS.filter((i) => "options" in i && typeof (i as { answer?: unknown }).answer === "number" && (i as unknown as { options: string[] }).options.length === n);
    if (items.length === 0) continue;
    const counts = Array.from({ length: n }, () => 0);
    for (let seed = 0; seed < 200; seed++) {
      for (const item of items.slice(0, 60)) counts[(presentedIn(item, seed) as unknown as { answer: number }).answer]! += 1;
    }
    const total = counts.reduce((a, b) => a + b, 0);
    const chi = counts.reduce((sum, c) => sum + (c - total / n) ** 2 / (total / n), 0);
    assert.ok(chi < CRITICAL[n]!, `${n} options: answer positions ${counts.join(" / ")} (χ² ${chi.toFixed(1)})`);
  }
  // And a run step's own choice (`FollowStep`), keyed by the step.
  const counts = [0, 0, 0];
  for (let seed = 0; seed < 3000; seed++) counts[laidOutIn({ options: ["a", "b", "c"], answer: 0 }, "follow:3:verify:x:3~which", seed).answer]! += 1;
  const chi = counts.reduce((sum, c) => sum + (c - 1000) ** 2 / 1000, 0);
  assert.ok(chi < CRITICAL[3]!, `run step: ${counts.join(" / ")}`);
});
