import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { compareWords as compare, markDiffering, matchingTypedAnswer, missingWords as missing, selfVerdict, spellingKey } from "./compare.ts";
import { spellingOf } from "../../variety/pack.ts";
import { ZURICH_GERMAN } from "../../variety/packs/gsw-zh.ts";
import { UKRAINIAN } from "../../variety/packs/uk.ts";
import { CARE } from "../../situations/packs/gsw-zh-care.ts";
import { EVERYDAY } from "../../situations/packs/gsw-zh-everyday.ts";

const ZURICH = spellingOf(ZURICH_GERMAN);
const compareWords = (typed: string, target: string) => compare(typed, target, ZURICH);
const missingWords = (typed: string, target: string) => missing(typed, target, ZURICH);

describe("what the learner left out — never how they spelled it", () => {
  test("the reported case: a missing word is shown, a respelled one is not", () => {
    assert.deepEqual(missingWords("Ebe, das han ich gmeint.", "Äbe, gnau das han ich gmeint."), ["gnau"]);
  });

  test("a different spelling of every word reports nothing", () => {
    // §6: no fixed orthography. «nöd»/«nod», «gsi»/«gsii», «isch»/«ish».
    assert.deepEqual(missingWords("Das ish nod gsii.", "Das isch nöd gsi."), []);
  });

  test("case and diacritics are never differences", () => {
    assert.deepEqual(missingWords("SCHOGUET", "schöguet"), []);
  });

  test("nothing typed is not the same as everything missing", () => {
    assert.deepEqual(missingWords("", "Äbe, gnau."), []);
    assert.deepEqual(missingWords("   ", "Äbe, gnau."), []);
  });

  test("a word repeated in the line is reported once", () => {
    assert.deepEqual(missingWords("ja", "gnau, gnau"), ["gnau"]);
  });
});

describe("a different form is shown, a different spelling is not", () => {
  test("the reported case: «D'Chatz schlof» against «D Chatz schlaft»", () => {
    // «Chatz» was reported missing because «D'Chatz» was read as one word,
    // and «schlof» passed as a respelling of «schlaft».
    assert.deepEqual(compareWords("D'Chatz schlof uf em Sofa", "D Chatz schlaft uf em Sofa."), {
      missing: [],
      differs: [["schlof", "schlaft"]],
    });
  });

  test("respellings stay silent", () => {
    for (const [typed, pack] of [
      ["Das ish nod gsii.", "Das isch nöd gsi."],
      ["Ebe, gnau.", "Äbe, gnau."],
      ["Mier gönd hei.", "Mir gönd hei."],
    ]) {
      assert.deepEqual(compareWords(typed, pack), { missing: [], differs: [] }, `${typed} / ${pack}`);
    }
  });
});

test("a typed word that matches one of the pack's words is not offered as another's near miss", () => {
  const { differs, missing } = compareWords("Das Billett gilt nid für drü Zone.", "Das Billett gilt nur für zwei Zone.");
  assert.deepEqual(differs, []);
  assert.deepEqual(missing, ["nur", "zwei"]);
});

describe("which spellings are one word is the pack's to say", () => {
  /** The fold as it was written into the engine before it became pack data. */
  function before(w: string): string {
    const fold = (x: string) => x.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();
    return fold(w.toLocaleLowerCase().replace(/ä/g, "e"))
      .replace(/sch/g, "sh")
      .replace(/ie/g, "i")
      .replace(/y/g, "i")
      .replace(/ck/g, "k")
      .replace(/(.)\1+/g, "$1");
  }

  test("every word the Zurich course can show folds exactly as it did", () => {
    const texts = [
      ...(ZURICH_GERMAN.vocabulary ?? []).flatMap((w) => [w.target, w.bridge, w.example?.target ?? "", ...(w.forms ?? []).map((f) => f.target)]),
      ...[CARE, EVERYDAY].flatMap((p) => p.situations.flatMap((s) => s.phrases.flatMap((l) => [l.target, l.bridge]))),
      "Äbe Ebe gsii gsi isch ish nöd nod Yverdon Rucksack Schoggi SCHOGUET",
    ];
    const words = [...new Set(texts.flatMap((t) => t.match(/\p{L}+/gu) ?? []))];
    assert.ok(words.length > 1500, `only ${words.length} words`);
    for (const word of words) assert.equal(spellingKey(word, ZURICH), before(word), word);
  });

  test("a variety with a standard spelling folds case and nothing else", () => {
    const uk = spellingOf(UKRAINIAN);
    assert.deepEqual(uk.respellings, []);
    assert.equal(spellingKey("Дякую", uk), spellingKey("дякую", uk));
    // й is и with a breve: folding diacritics would call «мий» and «мии» one word.
    assert.notEqual(spellingKey("мий", uk), spellingKey("мии", uk));
    assert.notEqual(spellingKey("гарний", uk), spellingKey("гарній", uk));
    assert.notEqual(spellingKey("віддати", uk), spellingKey("відати", uk), "a doubled letter is a different spelling");
  });

  test("respellings declared on a standardised pack are not applied", () => {
    const strict = spellingOf({ orthography: { ...UKRAINIAN.orthography, respellings: [["і", "и"]] } });
    assert.deepEqual(strict.respellings, []);
  });
});

describe("whether a typed answer counts, said instead of left to guess", () => {
  const verdict = (typed: string, target: string) => selfVerdict(typed, target, ZURICH);

  test("the reported case: a word is missing, so the learner decides — and only that word is marked", () => {
    // «Gärn, s'wär schön» against «Gern, das wär schön.»: «Gärn» is a spelling
    // of «Gern» and is NOT marked; «das» is not in the answer at all.
    const target = "Gern, das wär schön.";
    const typed = "Gärn, s'wär schön";
    assert.equal(verdict(typed, target), "differs");
    const marked = markDiffering(target, compareWords(typed, target)).filter((part) => part.marked).map((part) => part.text);
    assert.deepEqual(marked, ["das"]);
  });

  test("only spelled differently counts, and nothing is marked", () => {
    const target = "Gern, das wär schön.";
    const typed = "gärn das wär schöön";
    assert.equal(verdict(typed, target), "spelling");
    assert.ok(markDiffering(target, compareWords(typed, target)).every((part) => !part.marked));
  });

  test("the same words are the same, whatever the case and the punctuation", () => {
    assert.equal(verdict("gern das wär schön", "Gern, das wär schön."), "same");
  });

  test("nothing typed is no verdict", () => {
    assert.equal(verdict("  ", "Gern, das wär schön."), "none");
    assert.equal(verdict("…", "Gern."), "none");
  });

  test("the marked pieces put the line back together exactly", () => {
    const target = "Äbe, gnau das han ich gmeint.";
    const parts = markDiffering(target, compareWords("Ebe, das han ich gmeint.", target));
    assert.equal(parts.map((part) => part.text).join(""), target);
    assert.deepEqual(parts.filter((part) => part.marked).map((part) => part.text), ["gnau"]);
  });
});

test("a prompt-scoped synonym counts while an antonym and a missing negation do not", () => {
  const spelling = { locale: "en", standardised: true, respellings: [] };
  const answers = ["It is not expensive.", "It is not costly."];
  assert.equal(matchingTypedAnswer("IT IS NOT COSTLY!", answers, spelling), answers[1]);
  assert.equal(matchingTypedAnswer("It is not cheap.", answers, spelling), undefined);
  assert.equal(matchingTypedAnswer("It is costly.", answers, spelling), undefined);
  assert.equal(matchingTypedAnswer("It is not costly.", [answers[0]!], spelling), undefined);
});
