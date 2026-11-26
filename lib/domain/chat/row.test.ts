import { test } from "node:test";
import assert from "node:assert/strict";
import { answerRow, MAX_ROW, ownRowItems, type RowItem, type RowWords } from "./row.ts";

const send = (label: string, say = label): RowItem => ({ kind: "send", label, say });
const grammar: RowItem = { kind: "link", label: "Grammatik", href: "/de/grammatik/ch" };

test("replies come first, then the app's own items in their order", () => {
  const row = answerRow(["Ja", "Nein"], [send("Antwort schreiben", "Wie antworte ich?"), send("Wort für Wort")]);
  assert.deepEqual(
    row.map((i) => i.label),
    ["Ja", "Nein", "Antwort schreiben", "Wort für Wort"],
  );
});

test("the same thing is offered once — by label or by what it sends, ignoring case and accents", () => {
  const row = answerRow(
    ["wie antworte ich darauf?", "Gäld"],
    [send("Antwort schreiben", "Wie antworte ich darauf?"), send("gald"), send("Wort für Wort")],
  );
  assert.deepEqual(
    row.map((i) => i.label),
    ["wie antworte ich darauf?", "Gäld", "Wort für Wort"],
  );
});

test(`never more than ${MAX_ROW}`, () => {
  const row = answerRow(["a", "b", "c", "d"], [send("e"), send("f"), send("g")]);
  assert.equal(row.length, MAX_ROW);
  assert.deepEqual(
    row.map((i) => i.label),
    ["a", "b", "c", "d", "e"],
  );
});

test("an action keeps its place when replies fill the row; a sentence gives way", () => {
  const row = answerRow(["a", "b", "c", "d"], [send("e"), grammar, send("f")]);
  assert.deepEqual(
    row.map((i) => i.label),
    ["a", "b", "c", "d", "Grammatik"],
  );
  assert.equal(row.at(-1)?.kind, "link");
});

test("no replies: the app's own items alone, still capped", () => {
  assert.deepEqual(answerRow([], []), []);
  const row = answerRow([], [send("1"), send("2"), grammar, send("3"), send("4"), send("5"), send("6")]);
  assert.deepEqual(
    row.map((i) => i.label),
    ["1", "2", "Grammatik", "3", "4"],
  );
});

test("a blank label is not a button", () => {
  assert.deepEqual(answerRow(["  "], [send("")]), []);
});

// ---------------------------------------------------------------------------
// The answer's own buttons
// ---------------------------------------------------------------------------

const WORDS: RowWords = {
  moves: {
    title: "What now?",
    reply: { label: "Write a reply", say: "How do I reply to this?" },
    grammar: { label: "The grammar behind it", say: "Explain the grammar." },
    shorter: { label: "Shorter", say: "Say that more briefly." },
  },
  learn: {
    breakdownLabel: "Word by word",
    breakdown: "Explain «{text}» word by word.",
    similarLabel: "Similar",
    similar: "What is similar to «{word}»?",
  },
};
const fillIn = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");
const noGrammar = () => null;

test("a move becomes a button with our wording, never the model's", () => {
  const own = ownRowItems([{ id: "reply" }, { id: "rephrase", axis: "shorter" }], [], WORDS, noGrammar, fillIn);
  assert.deepEqual(own, [
    { kind: "send", label: "Write a reply", say: "How do I reply to this?" },
    { kind: "send", label: "Shorter", say: "Say that more briefly." },
  ]);
});

test("grammar navigates, and only to a topic that has a page", () => {
  const to = (topic: string) => (topic === "no-preterite" ? "/en/grammar/no-preterite" : null);
  const own = ownRowItems([{ id: "grammar", topic: "no-preterite" }, { id: "grammar", topic: "invented" }], [], WORDS, to, fillIn);
  assert.deepEqual(own, [{ kind: "link", label: "The grammar behind it", href: "/en/grammar/no-preterite" }]);
  assert.deepEqual(ownRowItems([{ id: "grammar", topic: "no-preterite" }], [], WORDS, noGrammar, fillIn), []);
});

test("a move or a learn chip without wording is no button; the row's title is not a move", () => {
  assert.deepEqual(ownRowItems([{ id: "rephrase", axis: "title" }, { id: "rephrase", axis: "unknown" }], [], WORDS, noGrammar, fillIn), []);
  assert.deepEqual(ownRowItems([], [{ id: "story", word: "Velo" }], WORDS, noGrammar, fillIn), []);
});

test("a learn chip sends the sentence with the answer's own word in it, after the moves", () => {
  const own = ownRowItems([{ id: "reply" }], [{ id: "breakdown", text: "Wie gaht's?" }, { id: "similar", word: "Velo" }], WORDS, noGrammar, fillIn);
  assert.deepEqual(own.map((i) => (i.kind === "send" ? i.say : i.href)), [
    "How do I reply to this?",
    "Explain «Wie gaht's?» word by word.",
    "What is similar to «Velo»?",
  ]);
});
