import { test } from "node:test";
import assert from "node:assert/strict";
import { counterpartId, decodeHabit, sentenceHow, withHabit } from "./habit.ts";
import type { PracticeItem } from "./types.ts";

const item = (id: string) => ({ id }) as PracticeItem;
const pool = new Map(["meaning:nüme", "translate:word:nüme", "meaning:öppis", "translate:word:öppis", "meaning:scho"].map((id) => [id, item(id)]));

test("a word's two questions are each other's counterpart; anything else has none", () => {
  assert.equal(counterpartId("meaning:nüme"), "translate:word:nüme");
  assert.equal(counterpartId("translate:word:nüme"), "meaning:nüme");
  assert.equal(counterpartId("translate:scene:handover:3"), null);
});

test("typing swaps the meaning questions ahead for the word's typed one, and leaves what is behind", () => {
  const session = [item("meaning:nüme"), item("meaning:öppis"), item("meaning:scho"), item("cloze:x")];
  const typed = withHabit(session, 1, "type", pool).map((i) => i.id);
  assert.deepEqual(typed, ["meaning:nüme", "translate:word:öppis", "meaning:scho", "cloze:x"]);
});

test("choosing swaps back; the length never changes and nothing is seated twice", () => {
  const session = [item("translate:word:nüme"), item("meaning:nüme"), item("translate:word:öppis")];
  const chosen = withHabit(session, 0, "choose", pool).map((i) => i.id);
  assert.equal(chosen.length, 3);
  assert.equal(new Set(chosen).size, 3);
  assert.deepEqual(chosen, ["translate:word:nüme", "meaning:nüme", "meaning:öppis"]);
});

test("tapping asks the word's sentence, like typing: the meaning questions ahead are swapped", () => {
  const session = [item("meaning:nüme"), item("meaning:öppis")];
  assert.deepEqual(withHabit(session, 0, "tap", pool).map((i) => i.id), ["translate:word:nüme", "translate:word:öppis"]);
  // …and between tapping and typing nothing is swapped: the same question, answered another way.
  const tapped = withHabit(session, 0, "tap", pool);
  assert.deepEqual(withHabit(tapped, 0, "type", pool), tapped);
});

test("a sentence is a text field only when typing was chosen", () => {
  assert.equal(sentenceHow("type"), "type");
  assert.equal(sentenceHow("tap"), "tap");
  assert.equal(sentenceHow("choose"), "tap");
});

test("the three habits are read back, from the JSON the store keeps; values stored before «tap» stay valid", () => {
  // The course store hands a decoder JSON text (`decodeByCourse`), so "type"
  // arrives with its quotes. A bare word is not what was stored.
  assert.equal(decodeHabit(JSON.stringify("type")), "type");
  assert.equal(decodeHabit(JSON.stringify("choose")), "choose");
  assert.equal(decodeHabit(JSON.stringify("tap")), "tap");
  assert.equal(decodeHabit(JSON.stringify("write")), null);
  assert.equal(decodeHabit("type"), null);
});

test("a habit written by the store is read back by the store", async () => {
  const { readStored, valueFor, withCourse } = await import("../../course/stored.ts");
  const written = JSON.stringify(withCourse(readStored(null, null, decodeHabit), "gsw-zh", "type"));
  assert.equal(valueFor(readStored(written, null, decodeHabit), "gsw-zh"), "type");
});
