import { test } from "node:test";
import assert from "node:assert/strict";
import { articleBefore, articlesBefore, elided, withItsArticle } from "./elision.ts";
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
  // A screen that sets the article apart keeps the space only after a full one: «l'œuf», never «l' œuf».
  assert.equal(articleBefore("l'") + "œuf", "l'œuf");
  assert.equal(articleBefore("le") + "pain", "le pain");
  assert.equal(articleBefore("s") + "Velo", "s Velo", "the default course's articles read as before");
});

test("no screen writes an article and its noun with a bare space between them", async () => {
  const { readFileSync } = await import("node:fs");
  const files = [
    "app/[locale]/_components/exercises/card.tsx",
    "app/[locale]/_components/exercises/explanation.tsx",
    "app/[locale]/_components/vocabulary/word-list.tsx",
    "app/[locale]/_components/vocabulary/vocabulary-browser.tsx",
    "app/[locale]/vocabulary/[word]/page.tsx",
    "lib/domain/practice/kinds/vocabulary.ts",
    "lib/domain/mastery/panel.ts",
    "lib/variety/display.ts",
  ];
  for (const file of files) {
    const source = readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
    assert.doesNotMatch(source, /\{\w+(\.\w+)*\.article\} <\/span>|\$\{[\w.]*article\} \$\{|\$\{[\w.]*\.article\} `/, file);
  }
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
