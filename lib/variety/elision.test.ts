import { test } from "node:test";
import assert from "node:assert/strict";
import { articlesBefore, elided, withItsArticle } from "./elision.ts";
import { articleItems } from "../domain/practice/kinds/vocabulary.ts";
import { ROMANSH } from "./packs/rm.ts";
import { ZURICH_GERMAN } from "./packs/gsw-zh.ts";

const RG = ["il", "la", "l'"];
const VOWELS = "aeiouàèéìòù";

test("before a vowel only the elided article stands, before a consonant only the full ones", () => {
  assert.deepEqual(articlesBefore(RG, "ura", VOWELS), ["l'"]);
  assert.deepEqual(articlesBefore(RG, "chasa", VOWELS), ["il", "la"]);
  assert.deepEqual(articlesBefore(RG, "Èra", VOWELS), ["l'"], "case and accents folded by the pack's vowels");
});

test("«h» is left to the dictionary, and a pack with no elided article keeps all its articles", () => {
  assert.deepEqual(articlesBefore(["le", "la", "l'"], "heure", "aeiouy"), ["le", "la", "l'"]);
  assert.deepEqual(articlesBefore(["de", "d", "s"], "Ässe", "aeiouäöü"), ["de", "d", "s"]);
});

test("the elided article is written against its noun", () => {
  assert.equal(elided("l'"), true);
  assert.equal(elided("l’"), true);
  assert.equal(elided("la"), false);
  assert.equal(withItsArticle("l'", "ura"), "l'ura");
  assert.equal(withItsArticle("la", "chasa"), "la chasa");
});

test("Romansh asks gender only where the article shows it: never «l'», never a noun it stands before", () => {
  const items = articleItems(ROMANSH);
  assert.ok(items.length >= 50, `${items.length} article questions`);
  for (const item of items) {
    assert.deepEqual(item.options, ["il", "la"], item.id);
    assert.ok(!VOWELS.includes(item.noun.charAt(0).toLowerCase()), item.id);
  }
});

test("Zurich German's article questions are unchanged: three options, «de, d, s»", () => {
  for (const item of articleItems(ZURICH_GERMAN)) assert.deepEqual(item.options, ZURICH_GERMAN.articles!.target);
});
