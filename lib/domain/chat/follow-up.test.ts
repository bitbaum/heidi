import { test } from "node:test";
import assert from "node:assert/strict";
import { followUpSource, readFollowUp } from "./follow-up.ts";
import { renderPrompt, soloThread, hasTranslatedTexts, TEXT_MARK } from "./thread.ts";
import { asTextToTranslate } from "./respond.ts";
import { HEIDI_ID, LEARNER_ID, type ChatMessage } from "./types.ts";
import { getDictionary } from "../../i18n/index.ts";

// The conversation of 2026-12-01, as it was sent.
const TEXT = "Whose idea was it to pull NZZ off X? Who are the people deciding this? Could you find the names?";
const at = (i: number) => new Date(Date.UTC(2026, 11, 1, 8, i)).toISOString();
const me = (id: string, body: string, i: number): ChatMessage => ({ id, authorId: LEARNER_ID, body, createdAt: at(i) });
const heidi = (id: string, i: number, dialect: string): ChatMessage => ({
  id,
  authorId: HEIDI_ID,
  body: "Übersetzung.",
  createdAt: at(i),
  answer: { mode: "produce", text: "Übersetzung.", dialect, glosses: [], suggestions: [], model: "test", intent: "translate" },
});

test("an instruction about the previous text is read as one, typed or tapped", () => {
  assert.deepEqual(readFollowUp("shd bitte"), { kind: "retarget", into: "bridge" });
  assert.deepEqual(readFollowUp("schweitzer hochdeutsch"), { kind: "retarget", into: "bridge" });
  assert.deepEqual(readFollowUp("Auf Hochdeutsch, bitte!"), { kind: "retarget", into: "bridge" });
  assert.deepEqual(readFollowUp("in English please"), { kind: "retarget", into: { language: "English" } });
  assert.deepEqual(readFollowUp("auf züridütsch"), { kind: "retarget", into: "variety" });
  assert.deepEqual(readFollowUp("swiss german"), { kind: "retarget", into: "variety" });
  assert.deepEqual(readFollowUp("kürzer bitte"), { kind: "axis", axis: "shorter" });
  assert.deepEqual(readFollowUp("förmlicher auf hochdeutsch"), { kind: "retarget", into: "bridge", axis: "formal" });
  const moves = getDictionary("de").chat.moves;
  assert.deepEqual(readFollowUp(moves.swiss.say), { kind: "retarget", into: "bridge" });
  assert.deepEqual(readFollowUp(moves.shorter.say), { kind: "axis", axis: "shorter" });
  assert.deepEqual(readFollowUp(getDictionary("en").chat.moves.reply.say), { kind: "move", key: "reply" });
});

test("a text stays a text, even a short one made of the same words", () => {
  for (const text of ["Ich will Deutsch lernen", "Bitte schauen", "Chunsch hüt au?", "no English please, only French food", TEXT, "Danke"]) {
    assert.equal(readFollowUp(text), null, text);
  }
});

test("the text an instruction is about is the last real text, past earlier instructions", () => {
  const thread = [me("1", TEXT, 0), heidi("2", 1, "Wär hät d Idee gha …"), me("3", "shd bitte", 2), heidi("4", 3, ""), me("5", "schweitzer hochdeutsch", 4)];
  assert.equal(followUpSource(thread, false), TEXT);
  // In Talk, Heidi's last sendable line comes first.
  assert.equal(followUpSource(thread.slice(0, 3), true), "Wär hät d Idee gha …");
});

test("the redone turn hands over the earlier text, never the instruction", () => {
  const thread = [me("1", TEXT, 0), heidi("2", 1, "Wär hät d Idee gha …"), me("3", "shd bitte", 2)];
  const sent = asTextToTranslate(thread, "the variety", { source: TEXT, into: "the written standard" });
  const last = sent.at(-1)!.body;
  assert.match(last, /into the written standard/);
  assert.ok(last.includes(TEXT));
  assert.ok(!last.includes("shd bitte"));
});

test("in the history, a translated text is marked as a text, not a request", () => {
  const thread = [me("1", TEXT, 0), heidi("2", 1, "Wär hät d Idee gha …"), me("3", "shd bitte", 2), heidi("4", 3, ""), me("5", "be helpful with what I am asking you to do", 4)];
  const prompt = renderPrompt(soloThread(new Date(at(0))), thread);
  assert.ok(prompt.includes(`${TEXT_MARK} """${TEXT}"""`), prompt);
  // The instruction is the reader's own words and stays one.
  assert.ok(!prompt.includes(`${TEXT_MARK} """shd bitte"""`));
  assert.ok(hasTranslatedTexts(thread));
  assert.ok(!hasTranslatedTexts([me("1", "hello", 0), { ...heidi("2", 1, "Grüezi"), answer: { mode: "produce", text: "", dialect: "Grüezi", glosses: [], suggestions: [], model: "test" } }, me("3", "and?", 2)]));
});
