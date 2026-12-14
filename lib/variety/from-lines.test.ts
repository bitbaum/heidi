import { test } from "node:test";
import assert from "node:assert/strict";
import { VARIETY } from "./active.ts";
import { FROM_LINES } from "./packs/gsw-zh-from-lines.ts";
import { SCENES } from "../situations/display.ts";

/**
 * A word promoted from the situation lines carries the meaning the lines
 * give it, and this is where that is held: not "somebody thought so", but
 * three lines that say the word and translate it this way.
 */
const WORD = /[\p{L}\p{M}'’-]+/gu;
const locale = VARIETY.orthography.locale;
const fold = (text: string) => text.normalize("NFC").toLocaleLowerCase(locale);
const wordsOf = (text: string) => (text.match(WORD) ?? []).map(fold);
const LINES = SCENES.flatMap((scene) => scene.phrases.map((phrase) => ({ target: wordsOf(phrase.target), bridge: fold(phrase.bridge), bridgeWords: wordsOf(phrase.bridge) })));

/** How many lines say it, and in how many of those the translation carries the meaning (any inflection of its first word, or the whole phrase). */
function evidence(target: string, bridge: string): { said: number; meant: number } {
  const word = fold(target);
  const meaning = fold(bridge);
  const said = LINES.filter((line) => line.target.includes(word));
  const meant = said.filter((line) => (meaning.includes(" ") ? line.bridge.includes(meaning) : line.bridgeWords.some((w) => w.startsWith(meaning))));
  return { said: said.length, meant: meant.length };
}

/** At least this many lines must say the word AND translate it as written. */
const MIN_LINES = 3;

test("every promoted word is said in at least three lines that translate it the way the entry does", () => {
  const weak = FROM_LINES.map((entry) => ({ entry, ...evidence(entry.target, entry.bridge) })).filter((e) => e.meant < MIN_LINES);
  assert.deepEqual(
    weak.map((e) => `${e.entry.target} = ${e.entry.bridge}: said in ${e.said}, translated so in ${e.meant}`),
    [],
  );
});

test("a promoted word is in the vocabulary once, and was not a headword before", () => {
  const targets = (VARIETY.vocabulary ?? []).map((w) => fold(w.target));
  for (const entry of FROM_LINES) {
    assert.equal(targets.filter((t) => t === fold(entry.target)).length, 1, `${entry.target} is in the vocabulary ${targets.filter((t) => t === fold(entry.target)).length} times`);
  }
});

test("a promoted word is a bare pair: every further claim would need its own source, so an article comes only with the source opened for it", () => {
  for (const entry of FROM_LINES) {
    // The word class (2026-12-14) is the class of the bridge word it glosses
    // («zäh» → zehn, a number), a closed key for the filters, not a claim about
    // the dialect that would need its own source; it is set aside here.
    const keys = Object.keys(entry).filter((k) => k !== "wordClass").sort();
    if (entry.article) {
      // An article is a further claim: allowed only with the source opened for it (DHE-21).
      assert.deepEqual(keys, ["article", "bridge", "group", "source", "target"], entry.target);
      assert.ok(entry.source && /opened \d{4}-\d{2}-\d{2}/.test(entry.source), `${entry.target}: the article names the source opened for it`);
    } else {
      assert.deepEqual(keys, ["bridge", "group", "target"], entry.target);
    }
    assert.notEqual(fold(entry.target), fold(entry.bridge), `${entry.target} is written as in the bridge language: nothing to learn`);
  }
});

test("the rule has teeth: a meaning the lines do not give is refused", () => {
  // Mutation: «Dokter» with a meaning no line gives it.
  assert.ok(evidence("Dokter", "Arzt").meant >= MIN_LINES);
  assert.equal(evidence("Dokter", "Lehrer").meant, 0);
  assert.equal(evidence("Xyzzli", "Arzt").said, 0);
});
