import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { decodeMeaning, judgeable, meaningInstructions, parseMeaning } from "./meaning.ts";

const POINTS = ["Ich habe Husten", "seit zwei Wochen", "ich brauche einen Termin"];

describe("what can be judged", () => {
  test("free talk has nothing to be compared with", () => {
    assert.equal(judgeable([], "Ich rede einfach."), "no-task");
  });

  test("with nothing to read there is no verdict, and the reason is named", () => {
    assert.equal(judgeable(POINTS, ""), "nothing-typed");
    assert.equal(judgeable(POINTS, "   "), "nothing-typed");
    assert.equal(judgeable(POINTS, "Ich ha Hueschte."), null);
  });
});

describe("the request", () => {
  test("numbers the points and asks for numbers back, and forbids a score", () => {
    const text = meaningInstructions({ meaning: "Ich habe Husten, seit zwei Wochen.", points: POINTS });
    assert.ok(text.includes("1. Ich habe Husten"));
    assert.ok(text.includes("3. ich brauche einen Termin"));
    assert.match(text, /"meaning": "yes" \| "partly" \| "no"/);
    assert.match(text, /Never a score/);
    assert.doesNotMatch(text, /pronunciation|accent/i);
  });
});

describe("the verdict", () => {
  test("is one of three words", () => {
    assert.deepEqual(parseMeaning({ meaning: "yes", missing: [] }, POINTS), { verdict: "yes", missing: [] });
    assert.deepEqual(parseMeaning({ meaning: " Partly ", missing: [2] }, POINTS), { verdict: "partly", missing: ["seit zwei Wochen"] });
    assert.equal(parseMeaning({ meaning: "mostly", missing: [] }, POINTS), null);
    assert.equal(parseMeaning({ meaning: 0.8 }, POINTS), null);
    assert.equal(parseMeaning({ better: "x" }, POINTS), null);
    assert.equal(parseMeaning(null, POINTS), null);
  });

  test("missing points are a subset of the task's own, in the task's order", () => {
    const m = parseMeaning({ meaning: "partly", missing: [3, 1, 7, 0, "x", "2"] }, POINTS);
    assert.deepEqual(m?.missing, POINTS);
    assert.equal(m?.verdict, "no", "everything missing is not partly");
    assert.deepEqual(parseMeaning({ meaning: "no", missing: ["Er soll lauter sprechen", 9] }, POINTS)?.missing, [], "an invented requirement is dropped");
  });

  test("a point written out instead of numbered is still found, and nothing else is", () => {
    assert.deepEqual(parseMeaning({ meaning: "partly", missing: ["SEIT ZWEI WOCHEN"] }, POINTS)?.missing, ["seit zwei Wochen"]);
  });

  test("a yes that lists something missing is a partly", () => {
    assert.deepEqual(parseMeaning({ meaning: "yes", missing: [2] }, POINTS), { verdict: "partly", missing: ["seit zwei Wochen"] });
  });

  test("a task with no points gets no verdict, whatever the model says", () => {
    assert.equal(parseMeaning({ meaning: "yes", missing: [] }, []), null);
  });
});

describe("a stored verdict", () => {
  test("round-trips and rejects a stranger", () => {
    const m = { verdict: "partly" as const, missing: ["seit zwei Wochen"] };
    assert.deepEqual(decodeMeaning(m), m);
    assert.deepEqual(decodeMeaning({ verdict: "yes" }), { verdict: "yes", missing: [] });
    assert.equal(decodeMeaning({ verdict: "great" }), null);
    assert.equal(decodeMeaning({ score: 80 }), null);
    assert.deepEqual(decodeMeaning({ verdict: "no", missing: [1, "a", ""] })?.missing, ["a"]);
  });
});

describe("the bridge's one question", () => {
  test("carries the transcript and the numbered points, asks for no rewrite and no score", async () => {
    const { meaningPrompt } = await import("./meaning.ts");
    const text = meaningPrompt({ said: "Ich habe seit zwei Wochen Husten.", meaning: "Ich habe Husten, seit zwei Wochen.", points: POINTS });
    assert.ok(text.includes("Ich habe seit zwei Wochen Husten."));
    assert.ok(text.includes("2. seit zwei Wochen"));
    assert.match(text, /Do not correct, rewrite or comment on the wording\./);
    assert.match(text, /Never a score/);
    assert.match(text, /\{ "meaning": "…", "missing": \[\] \}/);
    assert.doesNotMatch(text, /"better"/);
  });
});
