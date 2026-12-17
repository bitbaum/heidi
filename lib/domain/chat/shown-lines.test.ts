import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { glossesOfShownLines, restatesLine, withoutFalseBridges, withoutRefusedLine, withoutRestatement } from "./shown-lines.ts";
import type { Answer } from "./types.ts";

/** The answer seen live on 2026-12-17, as the gate left it. */
const live: Answer = {
  mode: "produce",
  text: "Ich bi z'spöt, ich bi zehn Minute spöter.",
  dialect: "Ich bi z spaat, ich bi zäh Minute spööter.",
  dialectClean: true,
  dialectFlags: [],
  glosses: [
    { form: "z'spöt", standard: "zu spät", english: "", rule: "" },
    { form: "zehn Minute", standard: "zehn Minuten", english: "", rule: "" },
    { form: "spööter", standard: "später", english: "", rule: "" },
  ],
  suggestions: [{ label: "formal", text: "Ich komme zehn Minuten später.", english: "", variety: "bridge", clean: true, flags: [] }],
  model: "m",
};

describe("restatesLine", () => {
  test("another version of the line is a restatement", () => {
    assert.equal(restatesLine(live.text, live.dialect!), true);
  });
  test("the line word for word is not: it is the checked line itself", () => {
    assert.equal(restatesLine("Ich bi z spaat, ich bi zäh Minute spööter!", live.dialect!), false);
  });
  test("an explanation about the line, sharing a word or two, is not", () => {
    assert.equal(restatesLine("Das seisch eme Kolleg, wänn d spööter chunsch.", live.dialect!), false);
  });
  test("a line of one or two words is never judged restated", () => {
    assert.equal(restatesLine("Merci vilmal, gärn gscheh.", "Merci vilmal"), false);
  });
});

describe("withoutRestatement", () => {
  test("the live explanation, which was only the line again, becomes the checked lead", () => {
    assert.equal(withoutRestatement(live, "So seit mer das.").text, "So seit mer das.");
  });
  test("a sentence quoting another version is taken out; the rest of the explanation stays", () => {
    const answer = { ...live, text: "Sag das so: «Ich bi zeh Minüte verspööt.» Das isch fründlich und klar." };
    const out = withoutRestatement({ ...answer, dialect: "Ich bi zeh Minute spööter." }, "lead");
    assert.equal(out.text, "Das isch fründlich und klar.");
  });
  test("an English explanation quoting an unchecked version loses that sentence only", () => {
    const answer = { ...live, text: "You can say «Ich bi z'spöt, ich bi zehn Minute spöter.» It is casual and friendly." };
    assert.equal(withoutRestatement(answer, "lead").text, "It is casual and friendly.");
  });
  test("an explanation that is the line word for word becomes the lead: the card under it already shows it", () => {
    assert.equal(withoutRestatement({ ...live, text: live.dialect! }, "lead").text, "lead");
  });
  test("an answer with no line, or an explanation that does not restate it, is returned as it was", () => {
    const plain = { ...live, text: "Use this with colleagues." };
    assert.equal(withoutRestatement(plain, "lead"), plain);
    const { dialect: _d, ...noLine } = live;
    void _d;
    assert.equal(withoutRestatement(noLine, "lead"), noLine);
  });
});

describe("glossesOfShownLines", () => {
  test("a gloss of a word no shown line holds is dropped; one the line holds stays", () => {
    const out = glossesOfShownLines(live);
    assert.deepEqual(
      out.glosses.map((g) => g.form),
      ["spööter"],
    );
  });
  test("a word of the learner's own message keeps its gloss: they asked about it", () => {
    const answer: Answer = { ...live, glosses: [{ form: "Pire", standard: "schlimmer", english: "", rule: "" }] };
    assert.equal(glossesOfShownLines(answer, "Pire").glosses.length, 1);
    assert.equal(glossesOfShownLines(answer).glosses.length, 0);
  });
  test("a multi-word gloss counts when the words stand together in a line, across punctuation", () => {
    const out = glossesOfShownLines({ ...live, glosses: [{ form: "zäh Minute", standard: "", english: "", rule: "" }] });
    assert.equal(out.glosses.length, 1);
  });
  test("a gloss of a word in a target-variety suggestion stays; one only in the written standard goes", () => {
    const answer: Answer = {
      ...live,
      suggestions: [...live.suggestions, { label: "warmer", text: "Sorry, ich chume echli spööter!", english: "", clean: true, flags: [] }],
      glosses: [
        { form: "echli", standard: "ein bisschen", english: "", rule: "" },
        { form: "komme", standard: "", english: "", rule: "" },
      ],
    };
    assert.deepEqual(glossesOfShownLines(answer).glosses.map((g) => g.form), ["echli"]);
  });
});

describe("withoutRefusedLine", () => {
  test("a refused line is not shown at all: the reader is told Heidi is not sure", () => {
    const refused: Answer = { ...live, dialectClean: false, dialectFlags: ["nid → nöd"], unvouched: ["x"] };
    const out = withoutRefusedLine(refused, "Not sure.");
    assert.equal(out.dialect, undefined);
    assert.equal(out.dialectClean, undefined);
    assert.equal(out.unvouched, undefined);
    assert.equal(out.text, "Not sure.");
    assert.deepEqual(out.glosses, []);
    // The written-standard line faced its own gate and stays.
    assert.deepEqual(out.suggestions.map((s) => s.variety), ["bridge"]);
  });
  test("a refused target-variety suggestion goes even when the line passed", () => {
    const answer: Answer = { ...live, suggestions: [...live.suggestions, { label: "warmer", text: "Ig chume spööter.", english: "", clean: false, flags: ["ig → ich"] }] };
    const out = withoutRefusedLine(answer, "Not sure.");
    assert.equal(out.dialect, live.dialect);
    assert.equal(out.text, live.text);
    assert.equal(out.suggestions.length, 1);
  });
  test("an answer that passed is returned as it was", () => {
    assert.equal(withoutRefusedLine(live, "Not sure."), live);
  });
});

describe("withoutFalseBridges", () => {
  test("a «written standard» suggestion the predicate calls the variety is dropped; a real one stays", () => {
    const answer: Answer = {
      ...live,
      suggestions: [...live.suggestions, { label: "formal", text: "Seit drei Täg ha ich Fieber.", english: "", variety: "bridge", clean: true, flags: [] }],
    };
    const out = withoutFalseBridges(answer, (text) => /\bha\b/.test(text));
    assert.deepEqual(out.suggestions.map((s) => s.text), ["Ich komme zehn Minuten später."]);
    assert.equal(withoutFalseBridges(live, () => false), live);
  });
});
