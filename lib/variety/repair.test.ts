import { test } from "node:test";
import assert from "node:assert/strict";

import { ZURICH_GERMAN } from "./packs/gsw-zh.ts";
import { check } from "./check.ts";
import { repairLine } from "./repair.ts";

test("a one-word leak is replaced by the pack's form, keeping its capital", () => {
  // The live line of 2026-11-26, after its second request.
  const line = "Welches Bündnis respektiert d'Schwiizer Souveränität meh, d'USA oder d'EU?";
  const { line: fixed, repaired } = repairLine(line, ZURICH_GERMAN);
  assert.equal(repaired, true);
  assert.match(fixed, /^Weles Bündnis/);
  assert.equal(check(fixed, ZURICH_GERMAN).ok, true);
});

test("a clean line is left alone", () => {
  assert.deepEqual(repairLine("Mir händ hüt e Sitzig.", ZURICH_GERMAN), { line: "Mir händ hüt e Sitzig.", repaired: false });
});

test("a line the swap cannot make clean comes back unchanged", () => {
  // «hatte» needs two words («ha gha»): judgement, not a swap.
  const line = "Ich hatte kei Ziit.";
  assert.deepEqual(repairLine(line, ZURICH_GERMAN), { line, repaired: false });
});

test("the -ung ending is replaced by the pack's -ig, singular and plural", () => {
  // The live line of 2026-11-26.
  const { line, repaired } = repairLine("Bitte säg em Vermieter, dass d'Heizung nöd gaht.", ZURICH_GERMAN);
  assert.equal(repaired, true);
  assert.match(line, /d'Heizig nöd gaht/);
  assert.deepEqual(repairLine("D Wohnungen sind tüür.", ZURICH_GERMAN), { line: "D Wohnige sind tüür.", repaired: true });
});

test("house forms the gate lets through are put right", async () => {
  const { polishLine } = await import("./repair.ts");
  // The live lines of 2026-11-28.
  assert.equal(polishLine("Ich chumme hüt öppis spöter, dr Zug hät Verspötig.", ZURICH_GERMAN), "Ich chumme hüt öppis spöter, de Zug hät Verspötig.");
  assert.equal(polishLine("Cha das möglech si?", ZURICH_GERMAN), "Cha das mögli si?");
  assert.equal(polishLine("Er het nid Ziit.", ZURICH_GERMAN), "Er hät nöd Ziit.");
  // A doctor is not an article, and a clean line is untouched.
  assert.equal(polishLine("De Dr. Müller chunt morn.", ZURICH_GERMAN), "De Dr. Müller chunt morn.");
  assert.equal(polishLine("Mir händ hüt e Sitzig.", ZURICH_GERMAN), "Mir händ hüt e Sitzig.");
});
