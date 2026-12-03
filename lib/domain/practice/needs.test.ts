import { test } from "node:test";
import assert from "node:assert/strict";
import { sittingPool } from "./pool.ts";
import { scenesScope } from "./scope.ts";
import { planSession } from "./session.ts";
import { scheduleAnswer, type Memory } from "./memory.ts";
import { seeded } from "./random.ts";
import { OWN, needOf } from "./needs.ts";
import type { PracticeItem } from "./types.ts";
import { REASONS, scenesFor, type Reason } from "../profile/reasons.ts";
import { SCENES } from "../../situations/display.ts";

const START = new Date("2026-12-03T08:00:00Z");
const DAY = 86_400_000;

/** The two reasons whose material differs most in size and that share no scene: from the packs, not typed here. */
function unevenPair(): { big: Reason; small: Reason; scenes: string[] } {
  const sized = REASONS.map((reason) => ({ reason, scenes: scenesFor(reason, SCENES) })).sort((a, b) => b.scenes.length - a.scenes.length);
  const big = sized[0]!;
  const small = [...sized].reverse().find((s) => s.scenes.length > 0 && s.scenes.every((id) => !big.scenes.includes(id)))!;
  return { big: big.reason, small: small.reason, scenes: [...big.scenes, ...small.scenes] };
}

/**
 * New questions per need over twelve daily sittings, everything answered
 * right, summed over five seeds: the way a learner actually meets the scope.
 */
function newPerNeed(items: readonly PracticeItem[], of: (item: PracticeItem) => string | undefined, balanced: boolean): Record<string, number> {
  const byId = new Map(items.map((item) => [item.id, item]));
  const counts: Record<string, number> = {};
  for (let seed = 1; seed <= 5; seed += 1) {
    let memory: Memory = {};
    const seen: string[] = [];
    for (let sitting = 0; sitting < 12; sitting += 1) {
      const now = new Date(START.getTime() + sitting * DAY);
      const plan = planSession({ items, saved: [], now, random: seeded(seed * 100 + sitting), memory, seen, ...(balanced ? { needOf: of } : {}) });
      assert.equal(new Set(plan.items.map((item) => item.id)).size, plan.items.length, "no question is seated twice");
      for (const id of plan.fresh) {
        const need = of(byId.get(id)!) ?? "none";
        counts[need] = (counts[need] ?? 0) + 1;
      }
      for (const item of plan.items) {
        memory = scheduleAnswer(memory, item, "right", now);
        seen.push(item.id);
      }
    }
  }
  return counts;
}

test("a learner with one reason, or none, has no needs to balance", () => {
  assert.equal(needOf([], SCENES), undefined);
  assert.equal(needOf([REASONS[0]!], SCENES), undefined);
});

test("a scene line belongs to the first reason given that its scene serves; a hand-picked scene is a need of its own", () => {
  const { big, small } = unevenPair();
  const of = needOf([big, small], SCENES)!;
  const line = (scene: string) => ({ source: { kind: "situation", scene } }) as PracticeItem;
  assert.equal(of(line(scenesFor(big, SCENES)[0]!)), big);
  assert.equal(of(line(scenesFor(small, SCENES)[0]!)), small);
  const outside = SCENES.find((scene) => !scene.reasons.includes(big) && !scene.reasons.includes(small));
  if (outside) assert.equal(of(line(outside.id)), OWN);
  assert.equal(of({ source: { kind: "word", word: "nöd", group: "function" } } as PracticeItem), undefined, "a word is not a scene line");
});

test("the small need is not crowded out by the large one", () => {
  const { big, small, scenes } = unevenPair();
  const items = sittingPool(scenesScope(scenes));
  const of = needOf([big, small], SCENES)!;
  const flat = newPerNeed(items, of, false);
  const even = newPerNeed(items, of, true);

  // The premise, measured: without needs the larger one takes clearly more.
  assert.ok(flat[big]! > flat[small]! * 1.3, `without needs: ${JSON.stringify(flat)}`);
  // With needs the small one gets more than it did, and the gap closes to under a quarter.
  assert.ok(even[small]! > flat[small]!, `${small}: ${even[small]} with needs, ${flat[small]} without`);
  assert.ok(Math.abs(even[big]! - even[small]!) < Math.abs(flat[big]! - flat[small]!) / 2, `with needs: ${JSON.stringify(even)}; without: ${JSON.stringify(flat)}`);
  assert.ok(Math.max(even[big]!, even[small]!) / Math.min(even[big]!, even[small]!) < 1.25, JSON.stringify(even));
  // And what belongs to no need (the words the scenes say) is dealt as it was, give or take the luck of the order.
  assert.ok(Math.abs((even.none ?? 0) - (flat.none ?? 0)) <= 6, `${even.none} and ${flat.none}`);
});

test("with every question in one need, or in none, the plan is exactly the plan without needs", () => {
  const { scenes } = unevenPair();
  const items = sittingPool(scenesScope(scenes));
  const flat = planSession({ items, saved: [], now: START, random: seeded(7) });
  for (const need of [() => "same", () => undefined]) {
    const one = planSession({ items, saved: [], now: START, random: seeded(7), needOf: need });
    assert.deepEqual(one.items.map((item) => item.id), flat.items.map((item) => item.id));
  }
});
