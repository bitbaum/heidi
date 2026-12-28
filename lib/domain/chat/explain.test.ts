import { test } from "node:test";
import assert from "node:assert/strict";
import { explainFor, readExplain } from "./explain.ts";

test("a learner who hears hardly a word, or bits and pieces, is explained to in the page's language", () => {
  assert.equal(explainFor({ hears: "little" }, "en", "gsw"), "en");
  assert.equal(explainFor({ hears: "some" }, "fr", "gsw"), "fr");
});

test("somebody who follows most of it, or said nothing, keeps the default: the variety", () => {
  assert.equal(explainFor({ hears: "most" }, "en", "gsw"), undefined);
  assert.equal(explainFor({}, "en", "gsw"), undefined);
  assert.equal(explainFor(null, "en", "gsw"), undefined);
});

test("a stored answer of the retired «Meanings in» row changes nothing: the page's language is the one explained in", () => {
  const stored = (explain: string, hears: "little" | "most") => ({ explain, hears }) as { hears: "little" | "most" };
  assert.equal(explainFor(stored("ru", "little"), "en", "gsw"), "en");
  assert.equal(explainFor(stored("it", "most"), "de", "gsw"), undefined);
});

test("the variety itself and Romansh are handled", () => {
  // The variety's own page: nothing to change.
  assert.equal(explainFor({ hears: "little" }, "gsw", "gsw"), undefined);
  // Romansh pages are explained to in German, as everywhere in the chat.
  assert.equal(explainFor({ hears: "little" }, "rm", "gsw"), "de");
});

test("readExplain trusts nothing the client sends", () => {
  assert.equal(readExplain("en", "gsw"), "en");
  assert.equal(readExplain("rm", "gsw"), "de");
  for (const raw of ["gsw", "xx", "", 3, null, undefined, { en: true }]) assert.equal(readExplain(raw, "gsw"), undefined, String(raw));
});
