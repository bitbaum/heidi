import { test } from "node:test";
import assert from "node:assert/strict";
import { glossesOverlap, meaningItems } from "./question.ts";
import { pickItems } from "./pick.ts";
import { fieldOf } from "./field.ts";
import { ZURICH_GERMAN } from "../../../variety/packs/gsw-zh.ts";
import { SITUATIONS } from "../../../situations/active.ts";

/**
 * G, 2026-12-06: "the word Säckli says a man, husband, small bag, sister, or
 * cow … obviously it's not a man or a sister … Why are the questions so damn
 * easy?" Every wrong option of a word question is now something the word
 * could plausibly mean: a word of the same field of meaning
 * (`VarietyPack.semanticFields`), or the one confusion the pack names on
 * purpose (a false friend's assumed meaning, a homograph's other sense).
 */

const pack = ZURICH_GERMAN;
const vocabulary = pack.vocabulary ?? [];
const lines = SITUATIONS.flatMap((d) => d.situations.flatMap((scene) => scene.phrases));
const items = meaningItems(pack, { lines });
const headwordOfGloss = new Map(vocabulary.map((v) => [v.bridge.trim(), v.target.trim()]));
const headwordOfForm = new Map(
  vocabulary.flatMap((v) => [[v.target.trim(), v.target.trim()] as const, ...(v.forms ?? []).map((f) => [f.target.trim(), v.target.trim()] as const)]),
);

/** The confusion the pack names for a word on purpose: never an unrelated word. */
function trapOf(word: string): string | undefined {
  const entry = vocabulary.find((v) => v.target.trim() === word);
  return entry?.mistakenFor?.trim() ?? pack.homographOther?.[word.toLowerCase()]?.means;
}

test("every word in a field is a headword of the vocabulary, and in one field only", () => {
  const headwords = new Set(vocabulary.map((v) => v.target.trim()));
  const seen = new Map<string, string>();
  for (const [field, words] of Object.entries(pack.semanticFields ?? {})) {
    for (const word of words) {
      assert.ok(headwords.has(word), `${word} (${field}) is not a headword`);
      assert.equal(seen.get(word), undefined, `${word} is in ${seen.get(word)} and ${field}`);
      seen.set(word, field);
    }
  }
  assert.ok(seen.size >= 250, `${seen.size} words in a field`);
});

/** The field a gsw → reader option belongs to: a course word's gloss, or one of a field's decoys. */
const decoyField = new Map(Object.entries(pack.fieldDecoys ?? {}).flatMap(([field, decoys]) => decoys.map((d) => [d, field] as const)));
function optionField(item: (typeof items)[number], option: string): string | undefined {
  if (item.optionsIn === "target") return fieldOf(pack, headwordOfForm.get(option) ?? "");
  const headword = headwordOfGloss.get(option);
  return headword ? fieldOf(pack, headword) : decoyField.get(option);
}

test("every meaning question's options come from ONE tight sub-field, or are its named confusion", () => {
  assert.ok(items.length >= 90, `${items.length} meaning questions`);
  for (const item of items) {
    const word = item.source.kind === "word" ? item.source.word : "";
    const field = fieldOf(pack, word);
    assert.ok(field, `${item.id} has no field`);
    const trap = trapOf(word);
    item.options.forEach((option, i) => {
      if (i === item.answer || option === trap) return;
      assert.equal(optionField(item, option), field, `${item.id}: «${option}» is not ${field}`);
    });
  }
});

test("the sub-fields are tight: one kind of word each, small, and a decoy is never a meaning of the field", () => {
  const glossOf = new Map(vocabulary.map((v) => [v.target.trim(), v.bridge.trim()]));
  const courseGlosses = new Set(vocabulary.map((v) => v.bridge.trim()));
  for (const [field, words] of Object.entries(pack.semanticFields ?? {})) {
    const nouns = words.filter((w) => /^\p{Lu}/u.test(w));
    assert.ok(nouns.length === 0 || nouns.length === words.length, `${field} mixes nouns and other words`);
    if (nouns.length) assert.ok(words.length <= 8, `${field}: ${words.length} nouns is not one kind of thing`);
    for (const decoy of pack.fieldDecoys?.[field] ?? []) {
      assert.ok(!courseGlosses.has(decoy), `${field}: «${decoy}» is a course meaning, not a decoy`);
      for (const word of words) assert.ok(!glossesOverlap(decoy, glossOf.get(word) ?? ""), `${field}: «${decoy}» overlaps «${word}»`);
      if (nouns.length) assert.match(decoy, /^\p{Lu}/u, `${field}: «${decoy}» is not a noun`);
    }
  }
  for (const field of Object.keys(pack.fieldDecoys ?? {})) assert.ok(pack.semanticFields?.[field], `decoys for a field that does not exist: ${field}`);
  // The broad fields that put a comb beside a bag are gone.
  for (const broad of ["things", "home", "places", "spans"]) assert.equal(pack.semanticFields?.[broad], undefined, broad);
});

const CONTAINERS = new Set(["Tüte", ...(pack.fieldDecoys?.containers ?? [])]);

test("Säckli, both directions: only containers, never a comb, slippers, a man or a sister", () => {
  const item = items.find((i) => i.id === "meaning:säckli");
  assert.ok(item);
  assert.equal(item.optionsIn, "bridge");
  assert.equal(item.options[item.answer], "Tüte");
  for (const option of item.options) assert.ok(CONTAINERS.has(option), `«${option}» is not a container`);
  // From German the options would be Zurich words, and the course has no
  // other container: no question rather than a comb among them.
  const reverse = items.filter((i) => i.optionsIn === "target" && i.options.includes("Säckli"));
  for (const r of reverse) for (const option of r.options) assert.equal(fieldOf(pack, option), "containers", `${r.id}: «${option}»`);
});

test("every gap's wrong words share the field of the word in the gap", () => {
  const picks = pickItems(pack, SITUATIONS);
  assert.ok(picks.length >= 100, `${picks.length} gaps`);
  for (const pick of picks) {
    const word = pick.source.kind === "word" ? pick.source.word : "";
    const field = fieldOf(pack, word);
    assert.ok(field, pick.id);
    pick.options.forEach((option, i) => {
      if (i !== pick.answer) assert.equal(fieldOf(pack, option), field, `${pick.id}: «${option}»`);
    });
  }
  // Not the same three words for every gap, which is what made them easy.
  const sets = new Set(picks.map((p) => p.options.filter((_, i) => i !== p.answer).sort().join("|")));
  assert.ok(sets.size >= picks.length / 3, `${sets.size} different sets of wrong words in ${picks.length} gaps`);
});

test("deterministic: the same pack gives the same options", () => {
  assert.deepEqual(meaningItems(pack, { lines }), items);
  assert.deepEqual(pickItems(pack, SITUATIONS), pickItems(pack, SITUATIONS));
});
