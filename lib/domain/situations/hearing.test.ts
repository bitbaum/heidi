import { test } from "node:test";
import assert from "node:assert/strict";
import { hearingOf, textShown, voicesOfLine, type HeardVoice } from "./hearing.ts";

const VOICES: HeardVoice[] = [
  { id: "a", line: 2, origin: "Wiedikon" },
  { id: "b", line: 2 },
  { id: "c", line: 5 },
  { id: "a", line: 2, origin: "Wiedikon" },
];
const ASKED = { line: 2, question: { kind: "verify" } };

test("a line's recordings are its own, each once, in the server's order", () => {
  assert.deepEqual(voicesOfLine(VOICES, 2).map((v) => v.id), ["a", "b"]);
  assert.deepEqual(voicesOfLine(VOICES, 3), []);
});

test("a recorded line with a meaning question is heard first: the text waits for the answer or a tap", () => {
  const h = hearingOf(ASKED, VOICES);
  assert.equal(h.mode, "audio");
  assert.equal(h.mode === "audio" && h.listenFirst, true);
  assert.equal(textShown(h, { answered: false, asked: false }), false, "the question comes before the text");
  assert.equal(textShown(h, { answered: false, asked: true }), true, "text support on request");
  assert.equal(textShown(h, { answered: true, asked: false }), true, "revealed with the answer");
});

test("a line nobody has said keeps the text path, with no stand-in voice", () => {
  const h = hearingOf({ ...ASKED, line: 9 }, VOICES);
  assert.deepEqual(h, { mode: "text" });
  assert.equal(textShown(h, { answered: false, asked: false }), true);
  assert.deepEqual(hearingOf(ASKED, []), { mode: "text" }, "no recordings at all (no database): text");
});

test("a line only read, and «which one»: the recording plays beside the text, never instead of the question", () => {
  const read = hearingOf({ line: 2, question: null }, VOICES);
  assert.equal(read.mode === "audio" && read.listenFirst, false);
  assert.equal(textShown(read, { answered: false, asked: false }), true);
  const which = hearingOf({ ...ASKED, which: { ask: "which" } }, VOICES);
  assert.equal(which.mode === "audio" && which.listenFirst, false);
});

test("while the voices are still being asked for, nothing is shown that would be taken back", () => {
  const h = hearingOf(ASKED, null);
  assert.deepEqual(h, { mode: "pending" });
  assert.equal(textShown(h, { answered: false, asked: false }), false);
  assert.equal(textShown(h, { answered: true, asked: false }), true, "an answer always reveals the line");
});

test("no recording, but the course's voice reads the line: heard first by machine, by the same rules", () => {
  const h = hearingOf({ ...ASKED, line: 9 }, VOICES, true);
  assert.deepEqual(h, { mode: "machine", listenFirst: true });
  assert.equal(textShown(h, { answered: false, asked: false }), false, "the question comes before the text");
  assert.equal(textShown(h, { answered: false, asked: true }), true, "text support on request");
  assert.equal(textShown(h, { answered: true, asked: false }), true, "revealed with the answer");
  // A person's recording comes first.
  assert.equal(hearingOf(ASKED, VOICES, true).mode, "audio");
  // A line only read, or «which one is it?», is not hidden.
  assert.equal(textShown(hearingOf({ line: 9, question: null }, VOICES, true), { answered: false, asked: false }), true);
  assert.equal(textShown(hearingOf({ ...ASKED, line: 9, which: { ask: "which" } }, VOICES, true), { answered: false, asked: false }), true);
  // Still waiting for the recordings: nothing decided yet.
  assert.deepEqual(hearingOf(ASKED, null, true), { mode: "pending" });
});
