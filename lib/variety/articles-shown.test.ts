import { test } from "node:test";
import assert from "node:assert/strict";
import { DISPLAY, withArticle } from "./display.ts";
import { VARIETY } from "./active.ts";
import { SITUATIONS } from "../situations/active.ts";

/**
 * QA on 9f8de40: the word list showed «Strähl», «Perron», «Coiffeur»,
 * «Nastuech», «Kafi», «Peperoni» and «Charte» bare. Never a wrong article:
 * each one filled cites the entry it was read from (`source`), and one whose
 * gender the sources split or do not give stays bare.
 */
const noun = (target: string) => DISPLAY.vocabulary.find((w) => w.target === target);

test("the nouns QA listed: five with their cited article, Kafi and Charte bare and why", () => {
  const filled: Record<string, string> = { Strähl: "de", Perron: "de", Coiffeur: "de", Nastuech: "s", Peperoni: "de" };
  for (const [target, article] of Object.entries(filled)) {
    const entry = noun(target);
    assert.equal(entry?.article, article, target);
    assert.match(entry?.source ?? "", /article: .*(Idiotikon|wiktionary).*opened 2026-12-05/i, `${target} cites no entry for its article`);
  }
  // Kafi: the pack itself says «en Kafi» seven times and «es Kafi» twice; the Idiotikon headword line gives no gender.
  assert.equal(noun("Kafi")?.article, undefined);
  // Charte: no cited entry for this word (the ones opened are a wool-carding comb and an old spelling of «Karte»).
  assert.equal(noun("Charte")?.article, undefined);
});

test("a noun is shown with its article wherever it stands alone; nothing else is touched", () => {
  assert.equal(withArticle("Strähl", DISPLAY), "de Strähl");
  assert.equal(withArticle("Nastuech", DISPLAY), "s Nastuech");
  assert.equal(withArticle("Velo", DISPLAY), "s Velo");
  assert.equal(withArticle("Kafi", DISPLAY), "Kafi", "no checked article: none");
  assert.equal(withArticle("gah", DISPLAY), "gah", "a verb");
  assert.equal(withArticle("s Velo", DISPLAY), "s Velo", "already with its article: not twice");
  assert.equal(withArticle("Wo isch min Strähl?", DISPLAY), "Wo isch min Strähl?", "a sentence");
  for (const w of DISPLAY.vocabulary) if (w.article) assert.equal(withArticle(w.target, DISPLAY), `${w.article} ${w.target}`);
});

test("no article shown contradicts the pack's own lines (en = de, es = s, e = d before the noun)", () => {
  const lines = [
    ...SITUATIONS.flatMap((p) => p.situations).flatMap((s) => s.phrases.map((l) => l.target)),
    ...DISPLAY.vocabulary.flatMap((w) => (w.example ? [w.example.target] : [])),
    ...(VARIETY.grammar ?? []).flatMap((t) => t.examples.map((e) => e.target)),
  ];
  const BY_INDEFINITE: Record<string, string> = { en: "de", es: "s", e: "d" };
  const wrong: string[] = [];
  for (const w of DISPLAY.vocabulary) {
    if (!w.article) continue;
    const before = new RegExp(`(?<!\\p{L})(en|es|e)\\s+${w.target}(?!\\p{L})`, "giu");
    for (const line of lines) {
      for (const m of line.matchAll(before)) {
        const says = BY_INDEFINITE[m[1]!.toLowerCase()];
        if (says !== w.article) wrong.push(`${w.article} ${w.target}, but «${line}»`);
      }
    }
  }
  assert.deepEqual(wrong, []);
});

test("the count: single-word nouns with and without a checked article", () => {
  const nouns = DISPLAY.vocabulary.filter((w) => /^\p{Lu}/u.test(w.target) && !/\s/.test(w.target));
  const filled = nouns.filter((w) => w.article).length;
  assert.deepEqual({ nouns: nouns.length, filled, unfilled: nouns.length - filled }, { nouns: 106, filled: 68, unfilled: 38 });
});
