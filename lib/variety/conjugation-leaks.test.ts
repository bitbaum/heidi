import { test } from "node:test";
import assert from "node:assert/strict";
import { check } from "./check.ts";
import { conjugationLeaks } from "./conjugation-leaks.ts";
import { ZURICH_GERMAN } from "./packs/gsw-zh.ts";
import { SCENES } from "../situations/display.ts";

// A verb whose first person differs between the two sides, read from the pack itself.
const verb = ZURICH_GERMAN.vocabulary!.find((entry) => {
  const ich = entry.forms?.find((form) => form.label === "ich");
  return ich && /^\p{L}+$/u.test(ich.bridge) && ich.bridge.toLocaleLowerCase() !== ich.target.toLocaleLowerCase();
})!;
const ich = verb.forms!.find((form) => form.label === "ich")!;

test("a Standard German verb form after «ich» is caught, from the pack's own table", () => {
  const found = check(`Ja, ich ${ich.bridge} das gern.`, ZURICH_GERMAN).findings;
  assert.ok(found.some((f) => f.form === ich.bridge && f.suggest === ich.target), JSON.stringify(found));
  assert.equal(check(`Ja, ich ${ich.target} das gern.`, ZURICH_GERMAN).findings.filter((f) => f.form.includes(ich.bridge)).length, 0);
});

test("no line of the course trips the derived verb rules", () => {
  const rules = conjugationLeaks(ZURICH_GERMAN);
  assert.ok(rules.length > 0);
  const lines = SCENES.flatMap((scene) => scene.phrases.map((phrase) => phrase.target));
  for (const entry of ZURICH_GERMAN.vocabulary ?? []) {
    if (entry.example) lines.push(entry.example.target);
    for (const form of entry.forms ?? []) lines.push(form.target);
  }
  for (const line of lines) {
    for (const rule of rules) assert.ok(!(rule.match as RegExp).test(line), `${rule.display} in «${line}»`);
  }
});

test("a pack without verb tables gets no derived rules", () => {
  assert.deepEqual(conjugationLeaks({ ...ZURICH_GERMAN, vocabulary: [] }), []);
});

test("the repair puts the variety's form in, keeping the case", async () => {
  const { repairLine } = await import("./repair.ts");
  const fixed = repairLine(`Ich ${ich.bridge} das gern.`, ZURICH_GERMAN);
  assert.equal(fixed.line, `Ich ${ich.target} das gern.`);
  // Not after anything but the pronoun.
  assert.ok(!check(`Das ${ich.bridge} ich gern.`, ZURICH_GERMAN).findings.some((f) => f.form === ich.bridge && f.origin === "Standard German" && f.suggest === ich.target));
});
