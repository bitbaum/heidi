import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tokensOf } from "./words.ts";
import { fold, lookAlike } from "./look-alike.ts";
import { spellingKey } from "../domain/practice/compare.ts";
import { tilesOf } from "../domain/practice/kinds/build.ts";
import { UKRAINIAN } from "../variety/packs/uk.ts";
import { writingDirectionOf } from "../variety/pack.ts";

/**
 * Scale audit step 3 (A05): one text layer for target text, so the same task
 * works for Zurich German, for the Ukrainian fixture and for a script without
 * spaces, with no special case in the screen.
 */
describe("tokens", () => {
  test("in a script with spaces, exactly the old whitespace split, punctuation on its word", () => {
    for (const line of ["Ich bi da.", "D'Chatz isch  dusse!", "Am Mäntig, z.B. am Zwei.", " «Grüezi» "]) {
      assert.deepEqual(tokensOf(line), line.split(/\s+/).filter(Boolean));
    }
  });

  test("the Ukrainian fixture: Cyrillic words with their punctuation", () => {
    const word = UKRAINIAN.vocabulary![0]!.target;
    assert.deepEqual(tokensOf(`${word} і ${word}.`, "uk"), [word, "і", `${word}.`]);
  });

  test("Chinese and Japanese: a token per word, though nothing separates them", () => {
    // Not course material: a fixture of the shape, as the Ukrainian pack is.
    const zh = tokensOf("我是学生。", "zh");
    assert.ok(zh.length > 1, `${JSON.stringify(zh)} is one tile`);
    assert.equal(zh.join(""), "我是学生。");
    assert.ok(zh.at(-1)!.endsWith("。"), "the full stop stays on its word");
    assert.ok(tilesOf("私は学生です。", "ja").length > 1);
  });
});

describe("folding", () => {
  test("Latin letters lose accents and umlauts as before", () => {
    assert.equal(fold("Sunntig"), "sunntig");
    assert.equal(fold("Grüezi!"), "gruezi");
    assert.ok(lookAlike("Regierig", "Regierung") > 0.5);
  });

  test("other scripts keep their letters, and a mark that is part of a letter", () => {
    assert.equal(fold("Дім"), "дім");
    assert.notEqual(fold("й"), fold("и"));
    assert.notEqual(fold("が"), fold("か"));
    assert.ok(lookAlike("робити", "робить") > 0.5, "two Ukrainian forms folded to nothing and could not be compared");
    assert.equal(lookAlike("дім", "сад"), 0);
  });

  test("a typed answer: kana and Cyrillic marks are letters, not diacritics", () => {
    const loose = { standardised: false, locale: "ja", respellings: [] as const };
    assert.notEqual(spellingKey("がっこう", loose), spellingKey("かっこう", loose));
    assert.notEqual(spellingKey("мій", { ...loose, locale: "uk" }), spellingKey("миі", { ...loose, locale: "uk" }));
    assert.equal(spellingKey("Äbe", { ...loose, locale: "de" }), spellingKey("abe", { ...loose, locale: "de" }));
  });
});

describe("direction", () => {
  test("target spans carry the pack's direction, not only its language", () => {
    assert.equal(writingDirectionOf(UKRAINIAN), "ltr");
    assert.equal(writingDirectionOf({ ...UKRAINIAN, orthography: { ...UKRAINIAN.orthography, direction: "rtl" } }), "rtl");
    // The components that print target text: every `lang={DISPLAY.tag}` also says `dir={DISPLAY.dir}`.
    for (const file of ["app/[locale]/home-view.tsx", "app/[locale]/dialect/[area]/page.tsx"]) {
      const code = readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
      // The home page reads the request's course (`course.display`), the dialect page the build's (`DISPLAY`).
      const spans = code.match(/lang=\{(?:course\.display|DISPLAY)\.tag\}[^>]*/g) ?? [];
      assert.ok(spans.length > 0, file);
      for (const span of spans) assert.match(span, /dir=\{(?:course\.display|DISPLAY)\.dir\}/, `${file}: ${span}`);
    }
  });
});
