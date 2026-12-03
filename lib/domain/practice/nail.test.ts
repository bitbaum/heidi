import { test } from "node:test";
import assert from "node:assert/strict";
import { gapFor, MISS_BACK, NAIL_GAP, NAIL_MAX, nailMarks, nailNext, nailProgress, nailSummary, pickNail, targetOf } from "./nail.ts";
import { hardness } from "./hardness.ts";
import { NO_MEMORY } from "./memory.ts";
import { sittingPool } from "./pool.ts";
import { PACK_ITEMS } from "./published.ts";
import { seeded } from "./random.ts";
import type { Outcome } from "./resume.ts";
import { NO_STATS, tally, type Stats } from "./stats.ts";
import { subjectOf } from "./subject.ts";
import type { PracticeItem } from "./types.ts";

const NOW = new Date(2026, 11, 3, 10, 0);
const POOL = new Map(PACK_ITEMS.map((item) => [item.id, item]));

/** Drive a whole drill: `answer` decides each outcome; returns the asked ids and outcomes. */
function drive(targets: PracticeItem[], answer: (item: PracticeItem, n: number) => Outcome, limit = 2000) {
  let queue = [...targets];
  const outcomes: { id: string; outcome: Outcome }[] = [];
  const random = seeded(7);
  for (let at = 0; at < queue.length && at < limit; at++) {
    outcomes.push({ id: queue[at]!.id, outcome: answer(queue[at]!, at) });
    queue = nailNext({ queue, at, outcomes, targets, pool: POOL, random });
  }
  return { queue, outcomes };
}

test("a drill over the care area takes at most 30 subjects, hardest first, one question each", () => {
  const items = sittingPool({ kind: "module", id: "care" });
  const pick = pickNail({ items, stats: NO_STATS, memory: NO_MEMORY, now: NOW });
  assert.ok(pick.subjects > NAIL_MAX, `care has more than ${NAIL_MAX} subjects (${pick.subjects})`);
  assert.equal(pick.targets.length, NAIL_MAX);
  assert.equal(new Set(pick.targets.map(subjectOf)).size, NAIL_MAX, "one question per subject");
  const hardestLeft = Math.max(...items.filter((i) => !pick.targets.some((t) => subjectOf(t) === subjectOf(i))).map(hardness));
  assert.ok(Math.min(...pick.targets.map(hardness)) >= hardestLeft - 0.31, "no subject left out is much harder than one taken");
});

test("all right: every subject is asked twice, the second time at least three questions later, then the drill ends", () => {
  const { targets } = pickNail({ items: sittingPool({ kind: "topic", id: "articles" }), stats: NO_STATS, memory: NO_MEMORY, now: NOW, max: 8 });
  const { queue, outcomes } = drive(targets, () => "right");
  assert.equal(queue.length, outcomes.length, "the queue ran out");
  // Twice each, plus at most a few known ones asked again at the very end to
  // make the gap for the last (`pad`).
  assert.ok(outcomes.length >= targets.length * 2 && outcomes.length <= targets.length * 2 + 2 * NAIL_GAP, `${outcomes.length} answers`);
  assert.deepEqual(nailProgress(targets.map((t) => t.id), outcomes), { nailed: targets.length, total: targets.length });
  const set = new Set(targets.map((t) => t.id));
  for (const t of targets) {
    const at = outcomes.map((o, i) => (targetOf(o.id, set) === t.id ? i : -1)).filter((i) => i >= 0);
    assert.ok(at.length >= 2);
    assert.ok(at[1]! - at[0]! >= NAIL_GAP, `${t.id} confirmed ${at[1]! - at[0]!} later`);
  }
});

test("a word chosen right is confirmed by writing it, when it can be written", () => {
  const meaning = PACK_ITEMS.filter((item) => item.id.startsWith("meaning:") && POOL.has(`translate:word:${item.id.slice(8)}`)).slice(0, 5);
  assert.ok(meaning.length === 5);
  const { outcomes } = drive(meaning, () => "right");
  const writes = outcomes.filter((o) => o.id.startsWith("translate:word:")).length;
  assert.equal(writes, 5);
});

test("a miss comes back after two to four others, and the drill still ends once it is right twice", () => {
  const { targets } = pickNail({ items: sittingPool({ kind: "scene", id: "apero" }), stats: NO_STATS, memory: NO_MEMORY, now: NOW, max: 10 });
  const first = targets[0]!.id;
  let missed = false;
  const { queue, outcomes } = drive(targets, (item) => {
    if (item.id === first && !missed) {
      missed = true;
      return "wrong";
    }
    return "right";
  });
  const at = outcomes.map((o, i) => (o.id === first ? i : -1)).filter((i) => i >= 0);
  assert.ok(at[1]! - at[0]! - 1 >= MISS_BACK[0] && at[1]! - at[0]! - 1 <= MISS_BACK[1], `came back after ${at[1]! - at[0]! - 1}`);
  assert.equal(queue.length, outcomes.length);
  assert.equal(nailProgress(targets.map((t) => t.id), outcomes).nailed, targets.length);
});

test("random answers: the drill stays finite and ends with everything known", () => {
  const { targets } = pickNail({ items: sittingPool({ kind: "module", id: "care" }), stats: NO_STATS, memory: NO_MEMORY, now: NOW });
  const coin = seeded(42);
  const { queue, outcomes } = drive(targets, () => (coin() < 0.7 ? "right" : "wrong"));
  assert.equal(queue.length, outcomes.length, "it ended");
  assert.ok(outcomes.length < targets.length * 8, `${outcomes.length} answers for ${targets.length} subjects`);
  assert.equal(nailSummary(targets.map((t) => t.id), outcomes).nailed, targets.length);
  // Never the same subject twice in a row.
  const set = new Set(targets.map((t) => t.id));
  for (let i = 1; i < queue.length; i++) assert.notEqual(targetOf(queue[i]!.id, set), targetOf(queue[i - 1]!.id, set));
});

test("one subject alone needs no gap; two need one between", () => {
  assert.equal(gapFor(1), 1);
  assert.equal(gapFor(2), 1);
  assert.equal(gapFor(30), NAIL_GAP);
  const one = PACK_ITEMS.slice(0, 1);
  const { outcomes } = drive(one, () => "right");
  assert.equal(outcomes.length, 2);
});

test("right twice too close together is not yet known", () => {
  const marks = nailMarks(["a", "b", "c", "d"], [
    { id: "a", outcome: "right" },
    { id: "a", outcome: "right" },
  ]);
  assert.equal(marks.get("a")!.streak, 1);
});

test("what the record already knows is left out, unless the whole scope is known", () => {
  const items = sittingPool({ kind: "scene", id: "apero" });
  let stats: Stats = NO_STATS;
  const subjects = [...new Set(items.map(subjectOf))];
  for (const s of subjects.slice(1)) {
    stats = tally(stats, s, { outcome: "right", mode: "choose" }, NOW);
    stats = tally(stats, s, { outcome: "right", mode: "choose" }, NOW);
  }
  const pick = pickNail({ items, stats, memory: NO_MEMORY, now: NOW });
  assert.equal(pick.unknown, 1);
  assert.deepEqual(pick.targets.map(subjectOf), [subjects[0]]);
  for (const s of subjects.slice(0, 1)) {
    stats = tally(stats, s, { outcome: "right", mode: "choose" }, NOW);
    stats = tally(stats, s, { outcome: "right", mode: "choose" }, NOW);
  }
  assert.equal(pickNail({ items, stats, memory: NO_MEMORY, now: NOW }).targets.length, Math.min(NAIL_MAX, subjects.length));
});

test("the summary counts subjects, answers, straight ones and the most missed", () => {
  const s = nailSummary(["a", "b"], [
    { id: "a", outcome: "wrong" },
    { id: "b", outcome: "right" },
    { id: "a", outcome: "right" },
    { id: "b", outcome: "right" },
    { id: "a", outcome: "right" },
  ]);
  assert.deepEqual(s, { nailed: 2, total: 2, answers: 5, straight: 1, hardest: ["a"] });
});
