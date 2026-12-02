import { test } from "node:test";
import assert from "node:assert/strict";
import { FIELDS, THIN, isThin, practiceWords } from "./fields.ts";
import { INTERESTS, INTEREST_TOPICS } from "../../listening/interests.ts";
import { LISTENING_SOURCES } from "../../listening/sources.ts";
import { ZURICH_GERMAN } from "../../variety/packs/gsw-zh.ts";
import { SITUATIONS } from "../../situations/active.ts";
import { MAX_SCOPE_WORDS } from "../practice/scope.ts";

const HEADWORDS = new Set((ZURICH_GERMAN.vocabulary ?? []).map((v) => v.target));
const SCENES = new Set(SITUATIONS.flatMap((pack) => pack.situations.map((s) => s.id)));

test("every word of every field is a headword of the course's vocabulary", () => {
  for (const interest of INTERESTS) {
    for (const word of FIELDS[interest].words) assert.ok(HEADWORDS.has(word), `${interest}: «${word}» is not in the vocabulary`);
    assert.equal(new Set(FIELDS[interest].words).size, FIELDS[interest].words.length, `${interest} lists a word twice`);
  }
});

test("every scene of every field is a situation the course has", () => {
  for (const interest of INTERESTS) for (const scene of FIELDS[interest].scenes) assert.ok(SCENES.has(scene), `${interest}: no scene «${scene}»`);
});

test("every interest offered leads somewhere: rows to listen to, or a field of its own", () => {
  for (const interest of INTERESTS) {
    const topics = INTEREST_TOPICS[interest];
    const rows = LISTENING_SOURCES.some((s) => s.topics.some((t) => topics.includes(t)));
    assert.ok(rows || FIELDS[interest].words.length >= 8, `«${interest}» has neither rows nor words`);
  }
});

test("a field's practice link fits the words scope, and thin fields are named", () => {
  for (const interest of INTERESTS) assert.ok(practiceWords(interest).length <= MAX_SCOPE_WORDS);
  assert.equal(isThin("food"), false);
  assert.equal(isThin("nature"), FIELDS.nature.words.length < THIN);
});
