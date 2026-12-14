import { test } from "node:test";
import assert from "node:assert/strict";
import { wordClassOf } from "./word-class.ts";
import { ZURICH_GERMAN } from "../../variety/packs/gsw-zh.ts";

test("every word of the course has a word class, so «only the nouns» misses none", () => {
  const without = (ZURICH_GERMAN.vocabulary ?? []).filter((w) => !wordClassOf(w)).map((w) => w.target);
  assert.deepEqual(without, []);
});

test("a written class wins over what the forms suggest", () => {
  assert.equal(wordClassOf({ target: "gömmer", wordClass: "phrase", forms: [{ label: "mir" }] }), "phrase");
  assert.equal(wordClassOf({ target: "laufe", forms: [{ label: "ich" }, { label: "past" }] }), "verb");
  assert.equal(wordClassOf({ target: "Ross", article: "s" }), "noun");
  assert.equal(wordClassOf({ target: "Hüüser", forms: [{ label: "plural" }] }), "noun");
  assert.equal(wordClassOf({ target: "Ross" }), "noun");
  assert.equal(wordClassOf({ target: "Salü", wordClass: "phrase" }), "phrase");
  assert.equal(wordClassOf({ target: "öppe" }), undefined);
});
