import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { comprehensionFor, judged, MAX_QUESTIONS, MIN_QUESTIONS } from "./comprehension.ts";
import { decodeMine, mineText, withMine, MINE_LIMIT } from "./mine.ts";
import { lineFor, readerOf } from "./reader.ts";

const sentences = [
  { target: "Am Samschtig gömmer go wandere.", meanings: { en: "On Saturday we go hiking." } },
  { target: "Mir nämed de Zug uf Rapperswil.", meanings: { en: "We take the train to Rapperswil." } },
  { target: "De Wäg isch lang und steil.", meanings: { en: "The path is long and steep." } },
  { target: "Am Mittag gits es Picknick am See.", meanings: { en: "At noon there is a picnic by the lake." } },
  { target: "Am Abig simmer müed, aber zfride.", meanings: { en: "In the evening we are tired but happy." } },
];
const meanings = new Map([
  ["wandere", "wandern"],
  ["samschtig", "Samstag"],
  ["mittag", "Mittag"],
  ["abig", "Abend"],
  ["steil", "steil"],
]);
const text = { id: "read:t1", sentences, meanings, pool: ["Berg", "Weg", "Wetter"], meaningOf: (i: number) => lineFor(sentences[i]!, "en") };

describe("the questions after a text Heidi wrote", () => {
  test("three to five, each with its answer among its options", () => {
    const qs = comprehensionFor(text);
    assert.ok(qs.length >= MIN_QUESTIONS && qs.length <= MAX_QUESTIONS, `${qs.length} questions`);
    for (const q of qs) {
      assert.ok(q.options[q.answer], q.id);
      assert.equal(new Set(q.options).size, q.options.length, `${q.id} repeats an option`);
      assert.ok(q.options.length >= 3, `${q.id} has too few options`);
    }
  });

  test("a word's wrong answers are the meanings of other words of the same text or topic, never anything else", () => {
    const allowed = new Set([...meanings.values(), ...text.pool]);
    const words = comprehensionFor(text).filter((q) => q.kind === "word");
    assert.ok(words.length > 0);
    for (const q of words) {
      for (const o of q.options) assert.ok(allowed.has(o), `${o} is not from the text or its topic`);
      assert.ok(q.said.includes(q.focus!), "asked in its own sentence");
      assert.deepEqual(q.keep, { target: q.focus, bridge: q.options[q.answer] });
    }
  });

  test("a sentence's wrong answers are the text's own other lines, in the reader's language", () => {
    const lines = new Set(sentences.map((s) => s.meanings.en));
    for (const q of comprehensionFor(text).filter((q) => q.kind === "sentence")) {
      for (const o of q.options) assert.ok(lines.has(o), `${o} is not a line of the text`);
      assert.equal(q.options[q.answer], sentences.find((s) => s.target === q.said)!.meanings.en);
    }
  });

  test("no sentence question where the reader's language is missing: German is never put in its place", () => {
    const fr = comprehensionFor({ ...text, meaningOf: (i) => lineFor(sentences[i]!, "fr") });
    assert.ok(fr.every((q) => q.kind === "word"));
  });

  test("the same text always asks the same questions in the same order", () => {
    assert.deepEqual(comprehensionFor(text), comprehensionFor(text));
  });

  test("judging: the answer is right, everything else and nonsense is wrong", () => {
    const q = comprehensionFor(text)[0]!;
    assert.equal(judged(q, q.answer), true);
    assert.equal(judged(q, (q.answer + 1) % q.options.length), false);
    assert.equal(judged(q, -1), false);
    assert.equal(judged(q, 99), false);
    assert.equal(judged(q, 0.5), false);
  });
});

describe("the reader's language", () => {
  test("German and Zurich German readers read the bridge, others their own line or nothing", () => {
    const s = { bridge: "Am Samstag wandern wir.", meanings: { en: "On Saturday we hike." } };
    assert.equal(lineFor(s, "de"), s.bridge);
    assert.equal(lineFor(s, "gsw"), s.bridge);
    assert.equal(lineFor(s, "en"), s.meanings.en);
    assert.equal(lineFor(s, "ru"), undefined);
    assert.equal(readerOf("de"), undefined);
    assert.deepEqual(readerOf("ru"), { tag: "ru", name: "Russian" });
  });
});

describe("the texts kept in this browser", () => {
  const answer = {
    ok: true,
    label: "Written by Heidi",
    interest: "nature",
    text: { id: "written-interest-x1", title: "Wandere", sentences, level: 2, words: 30, minutes: 1 },
    meanings: { wandere: "wandern" },
    questions: comprehensionFor(text),
  };

  test("what the route answered round-trips through storage", () => {
    const kept = mineText(answer, "2026-12-06T08:00:00.000Z")!;
    const back = decodeMine(JSON.stringify(withMine(null, kept)))!;
    assert.deepEqual(back[0], kept);
    assert.equal(back[0]!.interest, "nature");
    assert.equal(back[0]!.questions.length, answer.questions.length);
  });

  test("drops what is not a text, and keeps the newest twelve", () => {
    assert.equal(mineText({ ...answer, text: { ...answer.text, id: "../x" } }, ""), null);
    assert.equal(mineText({ ...answer, text: { ...answer.text, sentences: [] } }, ""), null);
    assert.equal(decodeMine("{"), null);
    let mine = withMine(null, mineText(answer, "2026-12-06T08:00:00.000Z")!);
    for (let i = 0; i < 20; i++) mine = withMine(mine, mineText({ ...answer, text: { ...answer.text, id: `t${i}` } }, "2026-12-06T08:00:00.000Z")!);
    assert.equal(mine.length, MINE_LIMIT);
    assert.equal(mine[0]!.id, "t19");
  });

  test("a question whose answer is not among its options is dropped", () => {
    const bad = mineText({ ...answer, questions: [{ id: "q", kind: "word", said: "x", options: ["a", "b"], answer: 5 }] }, "")!;
    assert.equal(bad.questions.length, 0);
  });
});
