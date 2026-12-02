import { test } from "node:test";
import assert from "node:assert/strict";
import { lookAlike, meaningItems } from "./question.ts";
import { ZURICH_GERMAN } from "../../../variety/packs/gsw-zh.ts";

/**
 * A meaning question must be answered by knowing the word, not by its looks.
 *
 * THE SOLVER knows no Zurich German: it picks the option that looks most like
 * the word (`lookAlike`). Before 2026-12-01 it was right on 71% of these
 * questions with four options (chance is 25%), which is what made them feel
 * too easy. The bound below leaves room for a pack that grows, and fails long
 * before the old giveaway comes back.
 */
test("a reader who knows no Zurich German does no better than chance by picking the look-alike", () => {
  const items = meaningItems(ZURICH_GERMAN);
  assert.ok(items.length >= 120, `only ${items.length} meaning questions left`);
  let right = 0;
  for (const item of items) {
    const options = item.options ?? [];
    const looks = options.map((o) => lookAlike(item.focus ?? item.said ?? "", o));
    if (looks.indexOf(Math.max(...looks)) === item.answer) right++;
  }
  const share = right / items.length;
  assert.ok(share <= 0.35, `the look-alike solver is right on ${(share * 100).toFixed(0)}%`);
});

test("look-alike: identical is 1, unrelated is 0, case and umlauts folded", () => {
  assert.equal(lookAlike("dort", "Dort"), 1);
  assert.equal(lookAlike("öb", "ob"), 1);
  assert.equal(lookAlike("Hund", "Katze"), 0);
  assert.ok(lookAlike("Regierig", "Regierung") > lookAlike("Regierig", "Wäsche"));
});

test("a word that is its German meaning is not asked as a meaning question", () => {
  const asked = new Set(meaningItems(ZURICH_GERMAN).map((item) => item.focus));
  // «dört» is «dort» and «öb» is «ob»: answered by spelling alone.
  for (const word of ["dört", "öb"]) assert.ok(!asked.has(word), `${word} is still asked`);
});
