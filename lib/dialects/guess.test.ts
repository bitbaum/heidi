import { test } from "node:test";
import assert from "node:assert/strict";
import { ZURICH_GERMAN } from "../variety/packs/gsw-zh.ts";
import { guessRounds } from "./guess.ts";

const atlas = ZURICH_GERMAN.family!.wordAtlas!;
const areas = (ZURICH_GERMAN.family!.areas ?? []).map((a) => a.id);
const rounds = guessRounds({ atlas: atlas.data, links: atlas.links }, areas);

test("every round has four distinct options, the answer and the runner-up among them", () => {
  assert.ok(rounds.length >= 50);
  for (const r of rounds) {
    assert.equal(new Set(r.options).size, 4, r.id);
    assert.ok(r.options.includes(r.answer), r.id);
    if (r.runnerUp) assert.ok(r.options.includes(r.runnerUp.area), r.id);
  }
});

test("the order is stable and mixed: the same on every render, and not one area in a row", () => {
  assert.deepEqual(guessRounds({ atlas: atlas.data, links: atlas.links }, areas).map((r) => r.id), rounds.map((r) => r.id));
  const firstTen = new Set(rounds.slice(0, 10).map((r) => r.answer));
  assert.ok(firstTen.size >= 4, `first ten rounds cover ${firstTen.size} areas`);
});
