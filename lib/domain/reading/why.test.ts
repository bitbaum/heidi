import { test } from "node:test";
import assert from "node:assert/strict";
import { courseData } from "../../course/data.ts";
import { COURSES } from "../../course/registry.ts";
import { inPack } from "../../variety/scope.ts";
import type { Comprehension } from "./comprehension.ts";
import { questionsFor } from "./questions.ts";
import { machineWhy, questionWhy, textWords, whoseMeanings, whyNot } from "./why.ts";

/**
 * A WRONG ANSWER ON THE READING SCREEN IS TOLD WHY (house rule). Before
 * 2026-12-17 the screen said «Not quite.» and nothing else, in every course.
 */

const TUESDAY = { options: ["Your laundry day is Thursday.", "Your laundry day is Tuesday."], answer: 1 };

test("a line question: the right meaning, with what the chosen near miss turned in bold", () => {
  assert.deepEqual(whyNot(TUESDAY, 0), { meaning: "Your laundry day is Tuesday.", marked: ["tuesday"] });
  assert.equal(whyNot(TUESDAY, 1), null, "nothing to say about a right answer");
});

test("a word question: the sentence's meaning, with the word's meaning marked in it", () => {
  const platform = { options: ["exit", "platform, track", "waiting room"], answer: 1, line: "The next train leaves at 10.02 from platform 7." };
  assert.deepEqual(whyNot(platform, 0), { meaning: platform.line, marked: ["platform"] });
  // A one-word meaning is marked however short; the little words of a longer one are not.
  assert.deepEqual(whyNot({ options: ["and", "or"], answer: 1, line: "One way or return?" }, 0)?.marked, ["or"]);
  assert.deepEqual(whyNot({ options: ["to keep", "to take"], answer: 1, line: "Please take a seat, to wait." }, 0)?.marked, ["take"]);
});

test("what the chosen option means instead, when something is known to mean it", () => {
  const q = { options: ["break", "appointment", "lesson"], answer: 1, line: "Do you have an appointment?", whose: { kind: "word" as const, of: ["Pause", null, null] } };
  assert.deepEqual(whyNot(q, 0)?.instead, { kind: "word", target: "Pause" });
  assert.equal(whyNot(q, 2)?.instead, undefined, "a decoy belongs to no word");
});

test("a question written for a sourced text gets no made-up reason", () => {
  assert.equal(whyNot({ ...TUESDAY, authored: true }, 0), null);
});

test("the meaning is compared as this reader is shown it", () => {
  const shown = (m: string) => (m === "Dein Waschtag ist Dienstag." ? "Your laundry day is Tuesday." : m === "Dein Waschtag ist Donnerstag." ? "Your laundry day is Thursday." : m);
  const why = whyNot({ options: ["Dein Waschtag ist Donnerstag.", "Dein Waschtag ist Dienstag."], answer: 1 }, 0, shown);
  assert.deepEqual(why, { meaning: "Your laundry day is Tuesday.", marked: ["tuesday"] });
});

test("whose meaning an option is: one owner only, never the answer, never the trap", () => {
  const words = [
    { target: "Pause", meaning: "break" },
    { target: "Termin", meaning: "appointment" },
    { target: "Zug", meaning: "train" },
    { target: "Bahn", meaning: "train" },
    { target: "mir", meaning: "mir" },
  ];
  assert.deepEqual(whoseMeanings(["Break", "appointment", "train", "lesson", "mir"], 1, words, ["mir"]), ["Pause", null, null, null, null]);
});

test("a machine text names the other word or the other sentence a wrong option is the meaning of", () => {
  const sentences = [
    { target: "D Pause isch am nüni.", meaning: "The break is at nine." },
    { target: "De Termin isch am Mäntig.", meaning: "The appointment is on Monday." },
  ];
  const meanings = { pause: "Pause", termin: "Termin" };
  assert.deepEqual(textWords(sentences, meanings), [
    { target: "Pause", meaning: "Pause" },
    { target: "Termin", meaning: "Termin" },
  ]);
  const sentence: Comprehension = { id: "s", kind: "sentence", said: sentences[0]!.target, options: ["The appointment is on Monday.", "The break is at nine."], answer: 1 };
  assert.deepEqual(machineWhy(sentence, sentences, meanings), { whose: { kind: "line", of: ["De Termin isch am Mäntig.", null] } });
  const word: Comprehension = { id: "w", kind: "word", said: sentences[0]!.target, focus: "Pause", options: ["Termin", "Pause"], answer: 1 };
  assert.deepEqual(machineWhy(word, sentences, meanings), { line: "The break is at nine.", whose: { kind: "word", of: ["Termin", null] } });
});

test("a short verb is marked too: «to do» in «What do I have to do?» marks «do», never «to»", () => {
  const why = whyNot({ options: ["to do, to make", "to be"], answer: 0, line: "That interests me a lot. What do I have to do?" }, 1);
  assert.deepEqual(why?.marked, ["do"]);
});

test("every wrong answer to every question on every course's shelf carries a reason", () => {
  for (const course of COURSES) {
    const data = courseData(course.id);
    const { reading } = data;
    let wrong = 0;
    for (const text of reading.shelf) {
      const questions = inPack(data.pack, () =>
        questionsFor(text, { scenes: data.runScenes, meanings: reading.meaningItems, fallback: reading.fallbackMeanings, authored: () => 0 }),
      );
      for (const question of questions) {
        const why = questionWhy(text.sentences, question, data.pack.vocabulary ?? []);
        for (const chosen of question.options.keys()) {
          if (chosen === question.answer) continue;
          wrong++;
          const reason = whyNot({ ...question, ...why }, chosen);
          assert.ok(reason && reason.meaning.trim(), `${course.id} ${question.id}: «${question.options[chosen]}» is told nothing`);
          // The deciding words are shown: what the near miss turned, or the word's meaning in its sentence.
          assert.ok(reason.marked.length > 0, `${course.id} ${question.id}: «${reason.meaning}» marks nothing against «${question.options[chosen]}»`);
        }
      }
    }
    assert.ok(reading.shelf.length === 0 || wrong > 0, `${course.id}: no wrong answers counted`);
  }
});
