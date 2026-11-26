import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { ZURICH_GERMAN } from "./packs/gsw-zh.ts";
import { UKRAINIAN } from "./packs/uk.ts";
import { foldSpelling, ownClashes, purityProblems, spellingClashes } from "./purity.ts";

/**
 * The purity gate, on the pack this deployment ships.
 *
 * Every form below is the pack's own data read back: a leak, a regional rule
 * with its source, a vocabulary pair, a spelling the pack writes. The test
 * adds no word list of its own, which is the point of the gate.
 */
const kinds = (text: string) => purityProblems(text, ZURICH_GERMAN).map((p) => `${p.kind}:${p.form}`);

describe("the purity gate", () => {
  test("a clean line has no problems", () => {
    for (const line of ["Mir händ hüt e Sitzig.", "Ich gang schnäll go poschte.", "Si isch grad am ässe.", "Das hät mer scho immer so gmacht."]) {
      assert.deepEqual(kinds(line), [], line);
    }
  });

  test("a bridge word the pack has a form for is refused, with the form", () => {
    // From the leaks.
    assert.deepEqual(kinds("Das ist nicht gut."), ["standard:ist", "standard:nicht", "standard:gut"]);
    // From the vocabulary: no leak names «Fahrrad» or «Hauswart», the pairs do.
    const [bike] = purityProblems("S Fahrrad staht im Gang.", ZURICH_GERMAN);
    assert.deepEqual([bike?.kind, bike?.form, bike?.suggest], ["standard", "Fahrrad", "Velo"]);
    assert.deepEqual(kinds("De Hauswart chunt am Mäntig."), ["standard:Hauswart"]);
    // From the correspondences.
    assert.deepEqual(kinds("S Kind isch müed."), ["standard:Kind"]);
  });

  test("a word both varieties say, an article and a slang equivalent are not refused", () => {
    assert.deepEqual(kinds("Er chunt immer z spaat."), []);
    // «die» is the bridge of the relative «wo» and also the demonstrative.
    assert.deepEqual(kinds("Exgüsi, isch die Maschine frei?"), []);
    // «sehr» has slang equivalents (`register`), which are not THE form.
    assert.deepEqual(kinds("Sehr guet, merci."), []);
  });

  test("a marked form of another dialect is refused and placed", () => {
    for (const [line, form, origin] of [
      ["Ich gah gäng z Fuess.", "gäng", "Bern"],
      ["E Glas Miuch, bitte.", "Miuch", "Bern"],
      ["Das isch äuä nüt.", "äuä", "Bern"],
      ["Mir gsehnd üs morn.", "üs", "Ostschweiz"],
      ["S Drämmli chunt.", "Drämmli", "Basel"],
    ] as const) {
      const found = purityProblems(line, ZURICH_GERMAN).find((p) => p.form === form);
      assert.equal(found?.kind, "dialect", line);
      assert.equal(found?.origin, origin, line);
    }
  });

  test("«nid» and «nit» are the house form's problem, not another dialect's", () => {
    // SDS 4/167 has «nid» inside the canton, so the pack does not place it
    // elsewhere; our own copy still says «nöd».
    for (const form of ["nid", "nit"]) {
      const [found] = purityProblems(`Das gaht ${form}.`, ZURICH_GERMAN);
      assert.deepEqual([found?.kind, found?.suggest, found?.origin], ["spelling", "nöd", undefined]);
    }
  });

  test("the same word written another way than the pack writes it", () => {
    assert.deepEqual(kinds("Si hät guet gschlaafe."), ["spelling:gschlaafe"]);
    assert.deepEqual(kinds("S Velo dörf nöd im Gang staa."), ["spelling:staa"]);
    assert.deepEqual(kinds("D Chind laufed hei."), ["spelling:laufed"]);
    assert.equal(purityProblems("Ich ha nöd chöne cho.", ZURICH_GERMAN)[0]?.suggest, "chönne");
    assert.deepEqual(kinds("Das Wort git s mit ß nöd."), ["spelling:ß"]);
  });

  test("a bridge word that is also a pack word spelled another way is a spelling problem", () => {
    // Zurich «wil» (weil) written «will» is not the verb «wollen»: the fix is
    // the pack's spelling, not «wott».
    const [weil] = purityProblems("Ich chume nöd, will ich kei Ziit ha.", ZURICH_GERMAN);
    assert.deepEqual([weil?.kind, weil?.form, weil?.suggest], ["spelling", "will", "wil"]);
    assert.deepEqual(kinds("Ich hett gern es Kafi."), ["spelling:gern"]);
    // A word the dialect uses whole, as the pack's own -ung leak says, is not refused.
    assert.deepEqual(kinds("Entschuldigung, isch da no frei?"), []);
  });

  test("a length mark after ä folds like any other", () => {
    assert.equal(foldSpelling("zähni", ZURICH_GERMAN), foldSpelling("zäni", ZURICH_GERMAN));
    assert.equal(foldSpelling("gää", ZURICH_GERMAN), foldSpelling("gä", ZURICH_GERMAN));
  });

  test("two words a length mark tells apart stay two words", () => {
    assert.deepEqual(kinds("Schön, dass Sie cho sind."), []);
    assert.deepEqual(kinds("Wer isch hüt da?"), []);
    assert.deepEqual(kinds("Ich lüt em Chef aa."), []);
    assert.equal(foldSpelling("Ihm", ZURICH_GERMAN), "ihm", "an h after i or e is not a length mark");
    assert.equal(foldSpelling("staa", ZURICH_GERMAN), foldSpelling("stah", ZURICH_GERMAN));
  });

  test("one word, two spellings across texts, where the pack is silent", () => {
    assert.deepEqual(spellingClashes(["Das isch schwirig.", "Das isch schwierig."], ZURICH_GERMAN), [["schwierig", "schwirig"]]);
    assert.deepEqual(spellingClashes(["Das isch offe.", "Us em Ofe.", "Si seit, dass das gaht."], ZURICH_GERMAN), []);
  });

  test("every pair the pack calls distinct really folds alike", () => {
    for (const group of ZURICH_GERMAN.orthography.distinct ?? []) {
      const folds = new Set(group.map((word) => foldSpelling(word, ZURICH_GERMAN)));
      assert.equal(folds.size, 1, `${group.join(" / ")} do not fold alike; the entry does nothing`);
    }
  });

  test("the pack writes every word one way", () => {
    /**
     * The gate holds a line to what the pack writes; this holds the pack to
     * itself. Its first run found seven words with two house spellings —
     * «nüt»/«nüüt», «gä»/«gää», «lüted»/«lüüted», «Aabig»/«Abig»,
     * «blibe»/«bliibe», «blibed»/«bliibed», «gärn»/«gern» — and every line
     * written in either was waved through.
     */
    assert.deepEqual(ownClashes(ZURICH_GERMAN), []);
    assert.deepEqual(ownClashes(UKRAINIAN), []);
  });

  test("the pack's own sentences pass it", () => {
    const own = [
      ...(ZURICH_GERMAN.grammar ?? []).flatMap((topic) => topic.examples.map((e) => e.target)),
      ...(ZURICH_GERMAN.vocabulary ?? []).flatMap((entry) => (entry.example ? [entry.example.target] : [])),
    ];
    assert.ok(own.length > 100);
    for (const line of own) assert.deepEqual(kinds(line), [], line);
  });

  test("a standardised pack is not held to a house spelling", () => {
    assert.deepEqual(spellingClashes(["а", "б"], UKRAINIAN), []);
    assert.ok(purityProblems("Привіт", UKRAINIAN).every((p) => p.kind !== "spelling" || p.origin === undefined));
  });
});
