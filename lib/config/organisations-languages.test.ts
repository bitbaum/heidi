import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { DATA_BOUNDARY, DECISION_FAQ, HOW_IT_STARTS, SECTORS, SECTOR_PAGE, orgLocale } from "./sectors.ts";
import { BRIEF } from "./brief.ts";
import { PILOT_WORDS } from "./pilot-words.ts";
import { LOCALES } from "../i18n/locales.ts";

/**
 * AN ORGANISATION PAGE IS IN ONE LANGUAGE: the reader's. It was written in
 * German and English, so every other reader got their own menus around an
 * English text (the owner, 2026-12-29).
 */
const LANGUAGES = ["de", "en", "fr", "it", "rm", "ru"] as const;

/** Every text under a value: a record of languages, or a plain leaf of the words. */
function copies(value: unknown, path: string, out: [string, Record<string, unknown>][] = []) {
  if (!value || typeof value !== "object") return out;
  const record = value as Record<string, unknown>;
  if (typeof record.de === "string" && typeof record.en === "string") out.push([path, record]);
  else for (const [key, child] of Object.entries(record)) copies(child, `${path}.${key}`, out);
  return out;
}

function leaves(value: unknown, path = "", out = new Map<string, string>()) {
  if (typeof value === "string") out.set(path, value);
  else if (value && typeof value === "object") for (const [key, child] of Object.entries(value)) leaves(child, `${path}.${key}`, out);
  return out;
}

/** A sentence, not a word two languages share («Module», «Organisation», «E-mail»). */
const sentence = (text: string) => text.trim().split(/\s+/u).length > 3;

test("every reader of the site has a language of the organisation pages", () => {
  for (const locale of LOCALES) assert.ok(LANGUAGES.includes(orgLocale(locale)), locale);
});

test("every organisation text is written in every language, none left in English", () => {
  const all = copies({ SECTORS, SECTOR_PAGE, HOW_IT_STARTS, DATA_BOUNDARY, DECISION_FAQ, BRIEF }, "");
  assert.ok(all.length > 100);
  for (const [path, copy] of all) {
    for (const lang of LANGUAGES) {
      const text = copy[lang];
      assert.ok(typeof text === "string" && text.trim().length > 0, `${path} has no ${lang}`);
      if (lang !== "en" && sentence(copy.en as string)) assert.notEqual(text, copy.en, `${path}: the ${lang} text is the English one`);
    }
    if (sentence(copy.en as string)) assert.match(copy.ru as string, /\p{Script=Cyrillic}/u, `${path}: the Russian text has no Russian in it`);
  }
});

test("the words around a pilot are complete in every language", () => {
  const english = leaves(PILOT_WORDS.en);
  for (const lang of LANGUAGES) {
    const words = leaves(PILOT_WORDS[lang]);
    assert.deepEqual([...words.keys()].sort(), [...english.keys()].sort(), `${lang}: not the same texts as English`);
    if (lang === "en") continue;
    for (const [path, text] of words) {
      assert.ok(text.trim().length > 0, `${lang}${path} is empty`);
      if (sentence(english.get(path)!)) assert.notEqual(text, english.get(path), `${lang}${path} is the English text`);
    }
  }
});

test("no organisation page picks between German and English only", () => {
  const app = fileURLToPath(new URL("../../app/[locale]/", import.meta.url));
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? files(join(dir, name)) : [join(dir, name)]));
  for (const folder of ["organisations", "org", "_components/organisations"]) {
    for (const file of files(join(app, folder)).filter((f) => /\.tsx?$/u.test(f))) {
      assert.doesNotMatch(readFileSync(file, "utf8"), /sectorLocale|reason="byDesign"/u, `${file}: use orgLocale, every language is written`);
    }
  }
});
