import { test } from "node:test";
import assert from "node:assert/strict";
import { corpusWer, wer, werCount, werWords } from "./wer.ts";

test("case, punctuation and spacing are not the recogniser's to get right", () => {
  assert.deepEqual(werWords("  Grüezi, mitenand!  Wie gaht’s? "), ["grüezi", "mitenand", "wie", "gaht's"]);
  assert.equal(wer("Grüezi mitenand.", "grüezi Mitenand"), 0);
});

test("substitutions, deletions and insertions are counted apart", () => {
  assert.deepEqual(werCount("das isch nöd guet", "das ist nicht guet"), { substitutions: 2, deletions: 0, insertions: 0, words: 4 });
  assert.deepEqual(werCount("das isch guet", "das guet"), { substitutions: 0, deletions: 1, insertions: 0, words: 3 });
  assert.deepEqual(werCount("das isch guet", "ja das isch guet"), { substitutions: 0, deletions: 0, insertions: 1, words: 3 });
  assert.equal(wer("das isch nöd guet", "das ist nicht guet"), 50);
});

test("spelling is not folded: a variant spelling counts as a substitution", () => {
  assert.equal(wer("nöd", "nööd"), 100);
});

test("an empty transcript is every word deleted; an empty reference has no rate", () => {
  assert.equal(wer("eins zwei drei", ""), 100);
  assert.equal(wer("", "eins"), null);
});

test("over many clips: edits summed over words summed, not a mean of rates", () => {
  const short = werCount("ja", "nei");
  const long = werCount("a b c d e f g h i j", "a b c d e f g h i j");
  assert.equal(corpusWer([short, long]), 9.1, "1 edit over 11 words");
  assert.equal(corpusWer([]), null);
});
