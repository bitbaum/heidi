import { test } from "node:test";
import assert from "node:assert/strict";
import { PACK_ITEMS } from "./published.ts";
import { tailorToKnown } from "./known.ts";
import { DISPLAY } from "../../variety/display.ts";

const TRAPS = new Set(DISPLAY.vocabulary.filter((w) => w.mistakenFor).map((w) => w.target));
const levelsOf = (items: readonly (typeof PACK_ITEMS)[number][], word: string) =>
  items.filter((item) => item.source.kind === "word" && item.source.word === word).map((item) => item.source.level);

test("a learner who named no language is handed the very same pool", () => {
  assert.equal(tailorToKnown(PACK_ITEMS, DISPLAY.kin, [], TRAPS), PACK_ITEMS);
  // And one whose language the pack has no words of.
  assert.equal(tailorToKnown(PACK_ITEMS, DISPLAY.kin, ["xx"], TRAPS), PACK_ITEMS);
});

test("with a known language, its words are level 1 and nothing else moves", () => {
  const [language] = DISPLAY.kinLanguages;
  assert.ok(language, "the pack names at least one known language");
  const tailored = tailorToKnown(PACK_ITEMS, DISPLAY.kin, [language], TRAPS);
  let moved = 0;
  PACK_ITEMS.forEach((item, i) => {
    const now = tailored[i]!;
    if (now === item) return;
    moved += 1;
    assert.equal(item.source.kind, "word", "only a question about one word moves");
    const kin = item.source.kind === "word" ? DISPLAY.kin[item.source.word]?.[language] : undefined;
    assert.ok(kin, "and only a word with kin in that language");
    assert.equal(now.source.level, kin.misleads ? 3 : 1);
    assert.equal(now.id, item.id);
  });
  assert.ok(moved > 0, "the known language changed something");
});

test("every word a known language gives away has a question that becomes level 1", () => {
  for (const [target, by] of Object.entries(DISPLAY.kin)) {
    for (const [language, kin] of Object.entries(by)) {
      const before = levelsOf(PACK_ITEMS, target);
      if (before.length === 0) continue;
      const after = levelsOf(tailorToKnown(PACK_ITEMS, DISPLAY.kin, [language], TRAPS), target);
      const expected = kin.misleads || TRAPS.has(target) ? 3 : 1;
      assert.ok(after.every((level) => level === expected), `${target} for ${language}: ${after.join(",")}`);
    }
  }
});
