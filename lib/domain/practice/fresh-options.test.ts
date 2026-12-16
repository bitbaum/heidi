import { test } from "node:test";
import assert from "node:assert/strict";
import { ASKED_ITEMS } from "./published.ts";
import { presented } from "./present.ts";
import { seeded } from "./random.ts";
import type { PracticeItem } from "./types.ts";

/**
 * The owner, 2026-12-16: «you keep showing me the same exercises». A choice
 * question came back with the same three wrong options every time, only
 * reordered. Now a gap or a meaning question keeps other fair sets
 * (`alternatives`) and a showing draws one (`present.ts`). Whether each set is
 * fair is the audit's (`options.test.ts`, which measures every set); these
 * hold the drawing.
 */
type WithAlternatives = PracticeItem & { options: readonly string[]; answer: number; alternatives?: readonly (readonly string[])[] };
const withAlternatives = ASKED_ITEMS.filter((i) => ((i as WithAlternatives).alternatives?.length ?? 0) > 0) as WithAlternatives[];
const wrongsOf = (q: { options: readonly string[]; answer: number }) => q.options.filter((_, i) => i !== q.answer).sort().join("|");

test("gaps and meaning questions keep other sets of wrong options", () => {
  const byKind = new Map<string, number>();
  for (const item of withAlternatives) byKind.set(item.kind, (byKind.get(item.kind) ?? 0) + 1);
  assert.ok((byKind.get("meaning") ?? 0) >= 50, `meaning: ${byKind.get("meaning")}`);
  // Measured 2026-12-16: 67 meaning questions, 13 gaps (most fields are too small for a second set of three).
  assert.ok((byKind.get("pick") ?? 0) >= 10, `pick: ${byKind.get("pick")}`);
});

test("a showing keeps the right answer right, with the same number of options", () => {
  for (const item of withAlternatives) {
    for (let seed = 1; seed <= 12; seed++) {
      const shown = presented(item, seeded(seed)) as WithAlternatives;
      assert.equal(shown.options.length, item.options.length, item.id);
      assert.equal(shown.options[shown.answer], item.options[item.answer], item.id);
      assert.equal(new Set(shown.options).size, shown.options.length, `${item.id}: an option twice`);
    }
  }
});

test("over a few showings the wrong options change, not only their order", () => {
  let varied = 0;
  for (const item of withAlternatives) {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 8; seed++) seen.add(wrongsOf(presented(item, seeded(seed * 7919)) as WithAlternatives));
    if (seen.size > 1) varied++;
  }
  assert.ok(varied >= withAlternatives.length * 0.9, `${varied} of ${withAlternatives.length} questions showed more than one set in 8 showings`);
});

test("a declared confusion (the false friend a lesson names) is in every set", () => {
  for (const item of withAlternatives) {
    const trap = (item as { slots?: { trap?: string } }).slots?.trap;
    if (!trap) continue;
    for (const set of item.alternatives!) assert.ok(set.includes(trap), `${item.id}: a set without «${trap}»`);
  }
});
