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

test("the profile's own «explain» choice wins over how much they hear", () => {
  assert.equal(explainFor({ explain: "ru", hears: "little" }, "en", "gsw"), "ru");
  assert.equal(explainFor({ explain: "it", hears: "most" }, "de", "gsw"), "it");
});

test("a language the site does not speak, the variety itself and Romansh are handled", () => {
  // Not a site language: fall back to the hears rule.
  assert.equal(explainFor({ explain: "es", hears: "little" }, "en", "gsw"), "en");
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
