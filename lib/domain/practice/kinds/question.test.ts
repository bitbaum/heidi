import { test } from "node:test";
import assert from "node:assert/strict";
import { lookAlike, meaningItems } from "./question.ts";
import { resembles } from "../../../text/look-alike.ts";
import { ZURICH_GERMAN } from "../../../variety/packs/gsw-zh.ts";

const items = meaningItems(ZURICH_GERMAN);
const forward = items.filter((item) => item.optionsIn === "bridge");
const reverse = items.filter((item) => item.optionsIn === "target");

/** The share of a point an argmax earns over `scores`: 1/k when the answer is one of k tied bests. */
function solved(scores: readonly number[], answer: number): number {
  const best = Math.max(...scores);
  const tied = scores.flatMap((s, i) => (Math.abs(s - best) < 1e-9 ? [i] : []));
  return tied.includes(answer) ? 1 / tied.length : 0;
}

/**
 * A meaning question must be answered by knowing the word, not by its looks.
 *
 * THE SOLVERS know no Zurich German: one picks the option that looks most
 * like the word, the other the one that looks least like it (`resembles`,
 * which also sees consonant skeletons: «gah», «gehen»). Before 2026-12-01 the
 * first was right on 71% of these questions with four options (chance is
 * 25%); after it, the second was right on 56%. The bounds leave room for a
 * pack that grows, and fail long before either giveaway comes back.
 */
test("a reader who knows no Zurich German does no better than chance by picking the look-alike, or the odd one out", () => {
  // 2026-12-03: a word with fewer than three wrong meanings of its own kind, or a homograph with no line that shows its sense, is not asked.
  // 2026-12-06: and only wrong meanings of the same field (`semanticFields`); 93 then.
  assert.ok(forward.length >= 85, `only ${forward.length} meaning questions asked from Zurich German`);
  let like = 0;
  let unlike = 0;
  for (const item of forward) {
    const word = item.focus ?? item.said ?? "";
    const looks = item.options.map((o) => resembles(word, o));
    like += solved(looks, item.answer);
    unlike += solved(looks.map((l) => -l), item.answer);
  }
  assert.ok(like / forward.length <= 0.4, `the look-alike solver is right on ${((like / forward.length) * 100).toFixed(0)}%`);
  assert.ok(unlike / forward.length <= 0.35, `the least-alike solver is right on ${((unlike / forward.length) * 100).toFixed(0)}%`);
});

test("look-alike: identical is 1, unrelated is 0, case and umlauts folded", () => {
  assert.equal(lookAlike("dort", "Dort"), 1);
  assert.equal(lookAlike("öb", "ob"), 1);
  assert.equal(lookAlike("aaaa", "aab"), 2 / 5, "a repeated pair only matches as many times as it occurs on both sides");
  assert.equal(lookAlike("Hund", "Katze"), 0);
  assert.ok(lookAlike("Regierig", "Regierung") > lookAlike("Regierig", "Wäsche"));
});

test("a cognate is the giveaway the letters missed: «gah» looks like «gehen», «öppis» not like «etwas»", () => {
  assert.equal(lookAlike("gah", "gehen"), 0, "letter pairs alone see nothing");
  assert.equal(resembles("gah", "gehen"), 1);
  assert.equal(resembles("säge", "sagen"), 1);
  assert.equal(resembles("öppis", "etwas"), 0);
  assert.equal(resembles("nöd", "nicht"), 0);
});

test("a word that reads as its German meaning is never asked from Zurich German", () => {
  const asked = new Map(items.map((item) => [item.focus, item]));
  // «dört» is «dort», «gah» is «gehen»: answered by spelling alone from Zurich
  // German. Asked from German only among words of its group that look as
  // much like the German word — or not at all (2026-12-03).
  for (const word of ["dört", "gah", "säge"]) {
    const item = asked.get(word);
    if (!item) continue;
    assert.equal(item.optionsIn, "target", `${word} is still asked from Zurich German`);
    assert.equal(item.options[item.answer], word);
    assert.ok(item.german, `${word} has no German to ask from`);
  }
  // And a word that does not read as its German is asked from Zurich German.
  assert.equal(asked.get("öppis")?.optionsIn, "bridge");
});

test("asked from German: every option is a real course word, none of them the word's own form, none meaning the same", () => {
  const words = new Map<string, string>();
  for (const entry of ZURICH_GERMAN.vocabulary ?? []) {
    words.set(entry.target.trim().toLowerCase(), entry.bridge);
    for (const form of entry.forms ?? []) words.set(form.target.trim().toLowerCase(), form.bridge);
  }
  // Few since 2026-12-03: wrong options of the word's own group, none rude,
  // and as German-looking as the answer — or the word is not asked.
  assert.ok(reverse.length >= 1, `${reverse.length} questions asked from German`);
  for (const item of reverse) {
    assert.equal(new Set(item.options.map((o) => o.toLowerCase())).size, item.options.length, item.id);
    const entry = (ZURICH_GERMAN.vocabulary ?? []).find((e) => e.target === item.focus)!;
    const own = new Set([entry.target, ...(entry.forms ?? []).map((f) => f.target)].map((w) => w.toLowerCase()));
    item.options.forEach((option, i) => {
      assert.ok(words.has(option.toLowerCase()), `«${option}» in ${item.id} is not a course word`);
      if (i !== item.answer) assert.ok(!own.has(option.toLowerCase()), `«${option}» in ${item.id} is a form of the word itself`);
    });
  }
});
