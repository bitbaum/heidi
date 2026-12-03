import { test } from "node:test";
import assert from "node:assert/strict";
import { VARIETY } from "./active.ts";
import { DISPLAY } from "./display.ts";
import { bridgeLanguageTag } from "./pack.ts";
import { SOURCES } from "../research/sources.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";

/**
 * The kin of the vocabulary is a claim about OTHER languages, shown to
 * somebody who said they know them and will notice a wrong one. These hold
 * the register to what it says about itself.
 */
const kin = VARIETY.kin;

test("every kin belongs to a vocabulary word and names a source that exists", () => {
  if (!kin) return;
  assert.match(kin.accessed, /^\d{4}-\d{2}-\d{2}$/);
  const words = new Set((VARIETY.vocabulary ?? []).map((w) => w.target));
  for (const [target, by] of Object.entries(kin.words)) {
    assert.ok(words.has(target), `${target} is not a vocabulary word`);
    assert.ok(Object.keys(by).length > 0, `${target} names no language`);
    for (const [language, k] of Object.entries(by)) {
      assert.ok(k.word.trim().length > 0, `${target}/${language} has no word`);
      assert.ok(k.source in SOURCES, `${target}/${language} cites "${k.source}", which is not a source`);
      assert.ok(k.misleads === undefined || k.misleads.trim().length > 0, `${target}/${language}: an empty «misleads»`);
    }
  }
});

test("the language the course is entered from is never a known language", () => {
  // What that language gives away is MEASURED (`closenessOf`), and where it
  // misleads is the entry's own `mistakenFor`. A kin row for it would be a
  // second answer to the same question.
  const bridge = bridgeLanguageTag(VARIETY).split("-")[0];
  assert.ok(!DISPLAY.kinLanguages.includes(bridge!), `${bridge} is the bridge`);
});

test("every known language has a name in every interface language", () => {
  for (const locale of LOCALES) {
    const names: Readonly<Record<string, string>> = getDictionary(locale).vocabulary.known.names;
    for (const language of DISPLAY.kinLanguages) assert.ok(names[language]?.trim(), `${locale} has no name for ${language}`);
    assert.deepEqual(Object.keys(names).sort(), [...DISPLAY.kinLanguages].sort(), `${locale} names a language the pack has no words of`);
  }
});

test("the projection carries the other language's word and never its source", () => {
  for (const by of Object.values(DISPLAY.kin)) {
    for (const k of Object.values(by)) assert.ok(Object.keys(k).every((key) => key === "word" || key === "misleads"));
  }
});
