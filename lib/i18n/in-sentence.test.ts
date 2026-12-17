import { test } from "node:test";
import assert from "node:assert/strict";
import { inSentence } from "./in-sentence.ts";

test("a label inside a sentence: small, except where German capitalises its nouns", () => {
  assert.equal(inSentence("Sport", "en"), "sport");
  assert.equal(inSentence("Для детей", "ru"), "для детей");
  assert.equal(inSentence("Kultur und Musik", "de"), "Kultur und Musik");
  assert.equal(inSentence("Familie", "gsw"), "Familie");
  assert.equal(inSentence("", "fr"), "");
});
