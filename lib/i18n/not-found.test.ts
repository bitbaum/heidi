import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { getDictionary } from "./index.ts";
import { LOCALES } from "./locales.ts";
import { notFoundLocale } from "./not-found.ts";
import { href } from "./routes.ts";
import { shellWords } from "./shell-words.ts";

const pick = (path: string, browser: string[] = []) => notFoundLocale(LOCALES, path, browser);

test("the path's own language wins, then the browser's, then German", () => {
  assert.equal(pick("/fr/typo", ["ru-RU"]), "fr");
  assert.equal(pick("/xx/typo", ["ru-RU", "en"]), "ru");
  assert.equal(pick("/typo", ["ja", "it-CH"]), "it");
  assert.equal(pick("/typo", ["ja"]), "de");
  assert.equal(pick("/", []), "de");
  assert.equal(pick("", []), "de");
});

test("Swiss German browsers get Swiss German", () => {
  assert.equal(pick("/typo", ["gsw-CH"]), "gsw");
});

/*
 * A 404 INSIDE the site (`app/[locale]/not-found.tsx`) is handed no params.
 * It answered in German on every locale: `/en/typo` said «Diese Seite gibt es
 * nicht» under an English header, and its button went to `/de`. Its words
 * now come from the layout, which knows the reader's language.
 */
const APP = fileURLToPath(new URL("../../app/[locale]/", import.meta.url));
const read = (path: string) => readFileSync(join(APP, path), "utf8");

test("every locale's 404 words are that locale's own, not German's", () => {
  const german = shellWords(getDictionary("de"));
  for (const locale of LOCALES) {
    const errors = getDictionary(locale).errors;
    const words = shellWords(getDictionary(locale));
    assert.equal(words.notFoundTitle, errors.notFoundTitle, locale);
    assert.equal(words.notFoundBody, errors.notFoundBody, locale);
    assert.equal(words.backHome, errors.backHome, locale);
    assert.ok(words.notFoundYours && words.signIn && words.signedInAs, `${locale} has no way in on its 404`);
    if (locale !== "de") {
      assert.notEqual(words.notFoundTitle, german.notFoundTitle, `${locale}'s 404 title is German`);
      assert.notEqual(words.backHome, german.backHome, `${locale}'s way home is German`);
      assert.notEqual(words.notFoundYours, german.notFoundYours, `${locale}'s way in is German`);
    }
  }
  assert.equal(shellWords(getDictionary("en")).notFoundTitle, "This page does not exist");
});

test("every locale's way home is its own start page", () => {
  for (const locale of LOCALES) assert.equal(href(locale, ""), `/${locale}`);
});

test("the in-site 404 reads the reader's words from the layout, never the default dictionary", () => {
  const page = read("not-found.tsx");
  assert.doesNotMatch(page, /getDictionary/, "not-found.tsx cannot know the locale, so it must not pick a dictionary");
  assert.match(page, /<PageNotFound \/>/);

  const body = read("_components/shell/page-not-found.tsx");
  assert.match(body, /^"use client";/);
  assert.match(body, /useShellWords\(\)/, "the 404 does not read the reader's words");
  assert.match(body, /useParams/, "the 404 does not read the URL's locale for its way home");
  assert.match(body, /href\(locale, ""\)/);
  assert.match(body, /t\.notFoundTitle/);
  assert.match(body, /t\.notFoundBody/);
  // A page only its owner may see is this 404 to them too, signed out: the way in has to be here.
  assert.match(body, /signInPath\(path/);
  assert.match(body, /t\.notFoundYours/);
  assert.doesNotMatch(body, /getDictionary/, "importing the dictionaries here ships all seven to the browser");

  assert.match(read("layout.tsx"), /<ShellWordsProvider words=\{shellWords\(dict\)\}>/, "the layout does not provide the reader's words");
});
