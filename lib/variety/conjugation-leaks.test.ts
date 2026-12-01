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

test("the variety's form of another person after «ich» is caught and repaired, from the pack's own table", async () => {
  // Seen live on 2026-11-30: the second person after «ich», and the check found nothing.
  const entry = ZURICH_GERMAN.vocabulary!.find((e) => {
    const mine = e.forms?.find((f) => f.label === "ich")?.target;
    const yours = e.forms?.find((f) => f.label === "du")?.target;
    return mine && yours && /^\p{L}+$/u.test(mine) && /^\p{L}+$/u.test(yours) && mine !== yours;
  })!;
  const mine = entry.forms!.find((f) => f.label === "ich")!.target;
  const yours = entry.forms!.find((f) => f.label === "du")!.target;
  const found = check(`Ich ${yours} leider nöd.`, ZURICH_GERMAN).findings;
  assert.ok(found.some((f) => f.form.toLocaleLowerCase() === yours && f.suggest === mine), JSON.stringify(found));
  assert.equal(check(`Ich ${mine} leider nöd.`, ZURICH_GERMAN).findings.length, 0);
  // The same form after its own pronoun is right.
  assert.equal(check(`Du ${yours} au, gäll?`, ZURICH_GERMAN).findings.length, 0);
  const { repairLine } = await import("./repair.ts");
  assert.ok(repairLine(`Ich ${yours} leider nöd.`, ZURICH_GERMAN).line.startsWith(`Ich ${mine} `));
});

test("an infinitive after «ich» is never taken for another person's form", () => {
  const verbs = (ZURICH_GERMAN.vocabulary ?? []).filter((e) => e.forms?.length && /^\p{L}+$/u.test(e.target));
  for (const v of verbs) {
    const found = check(`Ich ${v.target}`, ZURICH_GERMAN).findings.filter((f) => f.form.toLocaleLowerCase() === v.target.toLocaleLowerCase());
    assert.equal(found.length, 0, v.target);
  }
});
