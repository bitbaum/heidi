import { test } from "node:test";
import assert from "node:assert/strict";
import { SIDE_AFTER_DAYS, sideGloss, sideLanguage, sideReady } from "./side.ts";
import { scheduleAnswer, stateOf, type Memory } from "../practice/memory.ts";

const DAY = 86_400_000;
const START = new Date("2026-12-03T08:00:00Z");
const item = { id: "meaning:velo", kind: "meaning" } as const;
const typed = { id: "translate:velo", kind: "translate" } as const;

test("a word answered right once does not hold yet; answered right again after the gap, it does", () => {
  let memory: Memory = scheduleAnswer({}, item, "right", START);
  assert.ok(stateOf(memory[item.id]!).s < SIDE_AFTER_DAYS, `after one right answer: ${stateOf(memory[item.id]!).s} days`);
  assert.equal(sideReady(memory[item.id]), false);

  // It comes back on its day and is answered right again.
  const due = new Date(memory[item.id]!.due);
  memory = scheduleAnswer(memory, item, "right", due);
  assert.ok(stateOf(memory[item.id]!).s >= SIDE_AFTER_DAYS, `after the second: ${stateOf(memory[item.id]!).s} days`);
  assert.equal(sideReady(memory[item.id]), true);
});

test("a word produced from memory by typing holds at once; a missed one does not", () => {
  const produced = scheduleAnswer({}, typed, "right", START, { typed: true });
  assert.equal(sideReady(produced[typed.id]), true);
  const missed = scheduleAnswer({}, item, "wrong", START);
  assert.equal(sideReady(missed[item.id]), false);
  assert.equal(sideReady(undefined), false, "never asked is not held");
});

test("a miss takes the line away again", () => {
  let memory: Memory = scheduleAnswer({}, item, "right", START);
  memory = scheduleAnswer(memory, item, "right", new Date(memory[item.id]!.due));
  assert.equal(sideReady(memory[item.id]), true);
  memory = scheduleAnswer(memory, item, "wrong", new Date(memory[item.id]!.due + DAY));
  assert.equal(sideReady(memory[item.id]), false);
});

test("the line is the side language's own word for the meaning, and nothing where there is none", () => {
  const glossary = { Fahrrad: "vélo", leer: " " };
  assert.equal(sideGloss("Fahrrad", glossary, true), "vélo");
  assert.equal(sideGloss("Fahrrad", glossary, false), null, "not on a word that does not hold yet");
  assert.equal(sideGloss("Bahnsteig", glossary, true), null);
  assert.equal(sideGloss("leer", glossary, true), null);
  assert.equal(sideGloss("Fahrrad", null, true), null, "while the glossary loads");
});

test("only a language the course offers as a side language is one", () => {
  assert.equal(sideLanguage("fr", ["fr", "it"]), "fr");
  assert.equal(sideLanguage("ru", ["fr", "it"]), null);
  assert.equal(sideLanguage(undefined, ["fr", "it"]), null);
});

test("a question answered wrong a moment ago shows no line, though its card from before the answer still holds", () => {
  let memory: Memory = scheduleAnswer({}, item, "right", START);
  memory = scheduleAnswer(memory, item, "right", new Date(memory[item.id]!.due));
  const before = memory[item.id];
  assert.equal(sideReady(before), true, "the card as it stands under the verdict: not yet rewritten");
  assert.equal(sideReady(before, true), false, "the answer just given was a miss");
  assert.equal(sideReady(before, false), true);
});
