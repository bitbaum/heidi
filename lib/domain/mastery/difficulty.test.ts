import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PACK_ITEMS } from "../practice/published.ts";
import type { PracticeItem } from "../practice/types.ts";
import {
  closeOptions,
  difficultyOf,
  featuresOf,
  HARD_FROM,
  MEDIUM_FROM,
  POINTS,
  pointsOf,
  tagged,
  tierOf,
  tiersOf,
  topTierOf,
  waysOf,
  type Features,
  type Tier,
  type Way,
} from "./difficulty.ts";

const base: Features = { way: "choose", support: false, words: 1, dialectOnly: false, formRequired: false, closeDistractors: false };

test("the criteria, case by case", () => {
  // Easy: recognition with a choice and the meaning on the screen, a short line, a common word.
  assert.equal(tierOf({ ...base, support: true }), "easy");
  // Medium: tiles, a short sentence.
  assert.equal(tierOf({ ...base, way: "tap", words: 3 }), "medium");
  // Medium: choosing among close variants of a dialect-only form.
  assert.equal(tierOf({ ...base, dialectOnly: true, closeDistractors: true }), "medium");
  // Hard: typed, a full sentence, forms must be right.
  assert.equal(tierOf({ ...base, way: "type", words: 6, formRequired: true }), "hard");
  // Hard: one conjugated form, typed (gaasch, not gahsch).
  assert.equal(tierOf({ ...base, way: "type", formRequired: true }), "hard");
  // Typing one common word with its meaning shown is not Hard.
  assert.equal(tierOf({ ...base, way: "type", support: true }), "medium");
});

test("HARD CANNOT BE ANSWERED BY CHOICE: every choosing, card or tile feature set tops out at Medium", () => {
  for (const way of ["choose", "card", "tap"] as const) {
    for (const words of [1, 4, 8, 20]) {
      for (const flags of [0, 1, 2, 3, 4, 5, 6, 7]) {
        for (const support of [false, true]) {
          const f: Features = { way, support, words, dialectOnly: !!(flags & 1), formRequired: !!(flags & 2), closeDistractors: !!(flags & 4) };
          assert.notEqual(tierOf(f), "hard", JSON.stringify(f));
        }
      }
    }
  }
  assert.ok(POINTS.way.choose + 2 + 1 + 1 + 1 >= HARD_FROM, "the rule, not the arithmetic, keeps choosing out of Hard");
});

test("the points are what the doc says", () => {
  const doc = readFileSync(fileURLToPath(new URL("../../../docs/difficulty.md", import.meta.url)), "utf8");
  for (const line of [
    `choose ${POINTS.way.choose}`,
    `tap ${POINTS.way.tap}`,
    `type ${POINTS.way.type}`,
    `Hard: typed and ${HARD_FROM} points or more`,
    `Medium: ${MEDIUM_FROM} points or more`,
  ]) {
    assert.ok(doc.includes(line), `docs/difficulty.md does not say «${line}»`);
  }
});

test("close distractors: de / d / s, gaasch / gaht", () => {
  assert.equal(closeOptions(["de", "d", "s"], 2), true);
  assert.equal(closeOptions(["gaasch", "gaht", "gönd"], 0), false);
  assert.equal(closeOptions(["gaht", "gaat", "gönd"], 0), true);
  assert.equal(closeOptions(["Fahrrad", "Dachboden", "Paprika"], 0), false);
});

/**
 * THE BANK AUDIT. Every question the site generates, every way it can be
 * answered, is tagged, and the tag falls in the range its kind and way allow.
 */
const EXPECTED: Record<string, readonly Tier[]> = {
  "translate/type": ["hard"],
  "translate/tap": ["medium"],
  "form/type": ["hard"],
  "form/tap": ["medium"],
  "form/choose": ["easy", "medium"],
  "build/tap": ["medium"],
  "gaptext/tap": ["medium"],
  "article/choose": ["easy", "medium"],
  "card/card": ["easy", "medium"],
  "recall/card": ["easy", "medium"],
  "cloze/card": ["easy", "medium"],
};
const CHOICE: readonly Tier[] = ["easy", "medium"];

test("every generated question is tagged, and every kind × way lands where the criteria put it", () => {
  const seen = new Map<string, Map<Tier, number>>();
  const mismatches: string[] = [];
  for (const item of PACK_ITEMS) {
    const t = tagged(item);
    assert.ok(t.tiers.length > 0, item.id);
    for (const { way, tier } of t.tiers) {
      const key = `${item.kind}/${way}`;
      const counts = seen.get(key) ?? new Map<Tier, number>();
      counts.set(tier, (counts.get(tier) ?? 0) + 1);
      seen.set(key, counts);
      const allowed = EXPECTED[key] ?? (way === "choose" ? CHOICE : undefined);
      if (!allowed) mismatches.push(`${key}: no expectation`);
      else if (!allowed.includes(tier)) mismatches.push(`${item.id} ${key} → ${tier}`);
    }
  }
  assert.deepEqual(mismatches.slice(0, 10), []);
  const table = [...seen].sort().map(([k, c]) => `${k} ${[...c].map(([t, n]) => `${t}:${n}`).join(" ")}`);
  console.log(`DHE-21 difficulty audit, ${PACK_ITEMS.length} questions:\n${table.join("\n")}`);
  // Every level exists in the bank, and Hard is reachable in conjugation and in sentences.
  assert.ok(seen.get("form/type")?.get("hard"));
  assert.ok(seen.get("translate/type")?.get("hard"));
});

test("Hard questions require typing the right forms: none of them shows options", () => {
  for (const item of PACK_ITEMS) {
    for (const { way, tier } of tiersOf(item)) {
      if (tier !== "hard") continue;
      assert.equal(way, "type", item.id);
      const f = featuresOf(item, way);
      assert.ok(f.formRequired || f.dialectOnly || f.words >= POINTS.longFrom, `${item.id} is Hard on typing alone`);
    }
  }
});

test("one way, one level: the same question answered differently is a different level", () => {
  const form = PACK_ITEMS.find((i): i is Extract<PracticeItem, { kind: "form" }> => i.kind === "form" && !!i.drill)!;
  const ways: Way[] = [...waysOf(form)];
  assert.deepEqual(ways, ["choose", "tap", "type"]);
  assert.notEqual(difficultyOf(form, "choose"), "hard");
  assert.equal(difficultyOf(form, "type"), "hard");
  assert.equal(topTierOf(form), "hard");
  assert.ok(pointsOf(featuresOf(form, "type")) >= HARD_FROM);
});
