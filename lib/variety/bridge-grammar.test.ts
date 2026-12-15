import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { ZURICH_GERMAN } from "./packs/gsw-zh.ts";
import { UKRAINIAN } from "./packs/uk.ts";
import { bridgeGrammar, registerMarks, type VarietyPack } from "./pack.ts";
import { foldSpelling } from "./purity.ts";
import { classOf, failures, fillerOptions, guessedClass, solversFor } from "../domain/questions/standard.ts";
import { nearMisses } from "../domain/situations/near-miss.ts";
import { registerOf } from "../situations/lines.ts";
import { spellingOnly } from "../domain/practice/kinds/spot.ts";
import { registerDistance } from "../domain/practice/levels.ts";

/**
 * Scale audit step 2: what the engine assumed about German is the pack's
 * data now. Zurich's pack carries all of it; a pack whose bridge declares
 * no grammar (an English gloss, the Ukrainian fixture) gets none of the
 * German heuristics: no word classes, no filler rule, no near misses, no
 * register read from «du», no vowel or length-mark folding.
 */
const ZH = bridgeGrammar(ZURICH_GERMAN);

/** The Zurich pack with its bridge's grammar and its spelling folds taken away: a course built from the same lines without them. */
const BARE: VarietyPack = {
  ...ZURICH_GERMAN,
  bridges: ZURICH_GERMAN.bridges.map(({ grammar: _grammar, ...bridge }) => bridge),
  orthography: (({ folds: _f, vowels: _v, polite: _p, ...rest }) => rest)(ZURICH_GERMAN.orthography),
};

describe("the bridge's grammar is the pack's", () => {
  test("Zurich declares every piece the engine used to assume", () => {
    assert.ok(ZH);
    for (const key of ["wordClasses", "infinitive", "readerSuffix", "reflexive", "familiar", "nounSuffix", "saidToo", "nearMiss"] as const) {
      assert.ok(ZH[key], `${key} is missing from the Zurich bridge`);
    }
    for (const key of ["folds", "vowels", "polite"] as const) assert.ok(ZURICH_GERMAN.orthography[key], `orthography.${key} is missing`);
  });

  test("with it: classes, filler, near misses, register, spelling", () => {
    assert.equal(classOf("wir", ZH), "pronoun");
    assert.deepEqual(fillerOptions(["wir", "nicht"], 0, [], ZH), ["nicht"]);
    assert.ok(solversFor(ZH).some((s) => s.id === "class"));
    assert.ok(nearMisses("Ich komme am Montag nicht.", "k", ZH?.nearMiss).length > 0);
    assert.equal(registerOf({ target: "Wer bisch?", bridge: "Wer bist du?" }, registerMarks(ZURICH_GERMAN)), "informal");
    assert.equal(spellingOnly("ghört", "gehört", ZURICH_GERMAN.orthography), true);
    assert.equal(foldSpelling("stah", ZURICH_GERMAN), "sta");
    assert.equal(registerDistance("kotzen", "sich kotzen", ZH?.reflexive), 2);
  });

  test("without it, none of the German heuristics apply", () => {
    for (const pack of [BARE, UKRAINIAN]) {
      const grammar = bridgeGrammar(pack);
      // Asked of the call, not the variable: `strict.equal` would narrow `grammar` to `undefined` for the rest.
      assert.equal(bridgeGrammar(pack), undefined, `${pack.tag} has a bridge grammar`);
      assert.equal(classOf("wir", grammar), "other");
      assert.equal(guessedClass("mir", grammar), null);
      assert.deepEqual(fillerOptions(["wir", "nicht"], 0, [], grammar), []);
      assert.ok(!failures({ prompt: "mir", options: ["wir", "nicht", "übermorgen"], answer: 0 }, { filler: true, grammar }).includes("filler"));
      assert.ok(!solversFor(grammar).some((s) => s.id === "class"));
      assert.deepEqual(nearMisses("Ich komme am Montag nicht.", "k", grammar?.nearMiss), []);
      assert.equal(registerOf({ target: "Wer bisch?", bridge: "Wer bist du?" }, registerMarks(pack)), undefined);
      assert.equal(registerDistance("kotzen", "sich kotzen", grammar?.reflexive), 3, "«sich» is a word like any other");
    }
    assert.equal(spellingOnly("ghört", "gehört", BARE.orthography), false);
    assert.equal(foldSpelling("stah", BARE), "stah");
  });
});
