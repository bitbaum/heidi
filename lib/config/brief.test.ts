import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BRIEF, BRIEF_ANSWERS, faqAnswer } from "./brief.ts";
import { FORBIDDEN_CLAIMS } from "./sectors.ts";

/** Every string of the sheet in one language, its reused answers included. */
const texts = (lang: "de" | "en") => [
  ...Object.values(BRIEF).flatMap((value) => (value && typeof value === "object" && lang in value ? [(value as Record<string, string>)[lang]!] : [])),
  ...BRIEF.facts.map((fact) => fact.text[lang]),
  ...Object.values(BRIEF_ANSWERS).map((answer) => answer[lang]),
];

test("every figure on the sheet has the page it was read from, and that page is the strategy's", () => {
  // docs/product/b2b-strategy.md §2–3 is where each was sourced; a link that is not there was not checked.
  const strategy = readFileSync(new URL("../../docs/product/b2b-strategy.md", import.meta.url), "utf8");
  for (const fact of BRIEF.facts) {
    assert.ok(fact.sources.length > 0, fact.text.en);
    for (const source of fact.sources) {
      assert.match(source, /^https:\/\//);
      assert.ok(strategy.includes(source), `${source} is not one of the strategy's sources`);
    }
    // A figure in one language is the figure in the other.
    const digits = (text: string) => (text.match(/\d+/g) ?? []).join(" ");
    assert.equal(digits(fact.text.de.replace(/’/g, "")), digits(fact.text.en.replace(/,(?=\d{3})/g, "")), fact.text.en);
  }
});

test("the sheet names no price and none of the claims a product without customers cannot make", () => {
  for (const lang of ["de", "en"] as const) {
    for (const text of texts(lang)) {
      assert.doesNotMatch(text, /CHF|Fr\.\s?\d|\d+\s*(francs|Franken)/, text);
      for (const claim of FORBIDDEN_CLAIMS) assert.ok(!text.toLowerCase().includes(claim.toLowerCase()), `${claim}: ${text}`);
    }
  }
  // The pilot is free, said in both languages.
  assert.match(BRIEF_ANSWERS.cost.de, /kostet nichts/);
  assert.match(BRIEF_ANSWERS.cost.en, /costs nothing/);
});

test("the German sheet addresses its reader as «Sie», never «du»", () => {
  const informal = /\b(du|dein\w*|dich|dir|euch|euer\w*)\b/i;
  assert.deepEqual(texts("de").filter((text) => informal.test(text.replace(/«[^»]*»/g, ""))), []);
  assert.ok(texts("de").every((text) => !text.includes("ß")));
});

test("a renamed sector-page question fails here, not as a blank on paper", () => {
  assert.throws(() => faqAnswer("What is the meaning of life?"), /No decision answer/);
});
