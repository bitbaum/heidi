import { test } from "node:test";
import assert from "node:assert/strict";
import { VARIETY } from "../../variety/active.ts";
import { fieldOf } from "./kinds/field.ts";
import { glossesOverlap } from "./kinds/question.ts";
import { matchItems } from "./kinds/vocabulary.ts";
import { MATCH_DECOYS, decoyCount, matchLevelOf, pickDecoys, rankDecoys, withDecoys } from "./match-decoys.ts";
import { presented } from "./present.ts";
import { seeded } from "./random.ts";

const grids = matchItems(VARIETY);
const lower = (s: string) => s.toLocaleLowerCase("de");

test("Easy adds no meaning, Medium two, Hard four: the other column is longer than the words", () => {
  assert.deepEqual(MATCH_DECOYS, { easy: 0, medium: 2, hard: 4 });
  assert.ok(grids.length > 0);
  for (const grid of grids) {
    assert.equal(decoyCount(withDecoys(grid, "easy")), 0, grid.id);
    assert.equal(withDecoys(grid, "easy"), grid, "an easy board is the board as generated");
    assert.equal(decoyCount(withDecoys(grid, "medium")), 2, `${grid.id}: ${grid.decoys?.join(", ")}`);
    assert.equal(decoyCount(withDecoys(grid, "hard")), 4, `${grid.id}: ${grid.decoys?.join(", ")}`);
  }
});

test("the board's level is the learner's own setting", () => {
  assert.equal(matchLevelOf("easier"), "easy");
  assert.equal(matchLevelOf("fit"), "medium");
  assert.equal(matchLevelOf("harder"), "hard");
});

test("a decoy is never a right answer, never there twice, and the answers still point at the right meanings", () => {
  for (const grid of grids) {
    const hard = withDecoys(grid, "hard");
    assert.equal(new Set(hard.bridges.map(lower)).size, hard.bridges.length, `${grid.id}: ${hard.bridges.join(" | ")}`);
    for (const decoy of grid.decoys ?? []) {
      for (const right of grid.bridges) assert.ok(!glossesOverlap(decoy, right), `${grid.id}: «${decoy}» could pass for «${right}»`);
    }
    // The words' own meanings are untouched, in their places.
    assert.deepEqual(hard.bridges.slice(0, grid.bridges.length), [...grid.bridges]);
    assert.deepEqual(hard.answer, grid.answer);
    // Laid out for the screen, every word still finds its own meaning.
    const shown = presented(hard, seeded(7));
    assert.equal(shown.bridges.length, hard.bridges.length);
    shown.targets.forEach((target, i) => {
      const at = grid.targets.indexOf(target);
      assert.equal(shown.bridges[shown.answer[i]!], grid.bridges[grid.answer[at]!], `${grid.id}: ${target}`);
    });
  }
});

test("the same pack gives the same decoys in the same order: nothing is drawn at random", () => {
  const again = matchItems(VARIETY);
  assert.deepEqual(again.map((g) => g.decoys), grids.map((g) => g.decoys));
});

test("decoys are chosen, not sampled: each one is from a word's field, sounds or looks like one, or is its wrong form", () => {
  const entries = (VARIETY.vocabulary ?? []).map((e) => ({ target: e.target.trim(), bridge: e.bridge.trim(), group: e.group, forms: (e.forms ?? []).map((f) => f.bridge.trim()) }));
  const fieldDecoys = Object.entries(VARIETY.fieldDecoys ?? {});
  let fromField = 0;
  let all = 0;
  for (const grid of grids) {
    const bare = grid.targets.map((t) => entries.find((e) => t === e.target || t.endsWith(` ${e.target}`))!);
    const fields = new Set(bare.map((e) => fieldOf(VARIETY, e.target)).filter(Boolean));
    for (const decoy of grid.decoys ?? []) {
      all += 1;
      const sources = entries.filter((e) => e.bridge === decoy);
      const inField = sources.some((e) => fields.has(fieldOf(VARIETY, e.target))) || fieldDecoys.some(([field, list]) => fields.has(field) && list.includes(decoy));
      const wrongForm = bare.some((e) => e.forms.includes(decoy));
      const ranked = rankDecoys(
        bare.map((e) => ({ ...e, field: fieldOf(VARIETY, e.target) })),
        sources.map((e) => ({ gloss: e.bridge, target: e.target, field: fieldOf(VARIETY, e.target), group: e.group })),
      );
      const alike = ranked.some((r) => r.why.includes("sound") || r.why.includes("look"));
      if (inField) fromField += 1;
      assert.ok(inField || wrongForm || alike, `${grid.id}: «${decoy}» has nothing to do with ${grid.targets.join(", ")}`);
    }
  }
  // Most of them are the same kind of thing as a word on the board.
  assert.ok(fromField / all > 0.5, `${fromField} of ${all} from the board's own fields`);
});

test("the ranking: the same field and a sound-alike come before a word that only shares the group; an unrelated meaning is no decoy", () => {
  const board = [
    { target: "Rüebli", bridge: "Karotte", field: "food", group: "everyday" },
    { target: "Anke", bridge: "Butter", field: "food", group: "everyday" },
  ];
  const ranked = rankDecoys(board, [
    { gloss: "Fenster", target: "Fänschter", field: "home", group: "everyday" },
    { gloss: "Zwiebel", target: "Zibele", field: "food", group: "everyday" },
    { gloss: "Anker", target: "Anker", field: "ships", group: "other" },
    { gloss: "gehen", target: "gah", field: "moving", group: "verbs" },
    { gloss: "Karotten", form: true },
  ]);
  assert.deepEqual(ranked.map((r) => r.gloss), ["Zwiebel", "Karotten", "Anker"]);
  assert.deepEqual(ranked.find((r) => r.gloss === "Anker")?.why, ["sound", "look"]);
  // Medium takes the two hardest that are not a form; the wrong form is kept for Hard.
  const picked = pickDecoys(ranked, ["Karotte", "Butter"], (a, b) => a === b, 4);
  assert.deepEqual(picked.slice(0, 2), ["Zwiebel", "Anker"]);
  assert.ok(picked.includes("Karotten"));
  assert.deepEqual(pickDecoys(ranked, ["Karotte", "Butter", "Zwiebel"], (a, b) => a === b, 2), ["Anker", "Karotten"]);
});
