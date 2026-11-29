import { test } from "node:test";
import assert from "node:assert/strict";
import { DISPLAY } from "../../variety/display.ts";
import { wordByPath, wordPath } from "./slug.ts";

test("every word has its own address, and the address leads back to it", () => {
  const paths = DISPLAY.vocabulary.map((word) => wordPath(word.target));
  assert.equal(new Set(paths).size, paths.length, "two words share an address");
  for (const word of DISPLAY.vocabulary) {
    assert.equal(wordByPath(DISPLAY.vocabulary, wordPath(word.target)), word);
    assert.equal(wordByPath(DISPLAY.vocabulary, encodeURIComponent(wordPath(word.target))), word, "as a browser sends it");
  }
  assert.equal(wordByPath(DISPLAY.vocabulary, "not-a-word-of-the-course"), undefined);
  assert.equal(wordByPath(DISPLAY.vocabulary, "%E0%A4%A"), undefined, "a broken escape is not a crash");
});
