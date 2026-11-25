import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { MAX_KEY_WORDS, hardness, keyWords } from "./keywords.ts";
import { VARIETY } from "../variety/active.ts";

const line = (text: string, i = 0) => ({ start: i * 5, end: i * 5 + 5, text });

const VOCAB = [
  { target: "aaa", bridge: "aaa", group: "everyday" },
  { target: "nöd", bridge: "nicht", group: "function" },
  { target: "Huus", bridge: "Haus", group: "everyday" },
  { target: "Velo", bridge: "Fahrrad", group: "helvetisms" },
  { target: "Znüni", bridge: "Zwischenmahlzeit", group: "helvetisms" },
  { target: "luege", bridge: "schauen", group: "verbs", forms: [{ target: "lueget", bridge: "schaut" }] },
  { target: "Chind", bridge: "Kind", group: "everyday" },
];

describe("words worth listening for", () => {
  test("only words whose bridge form stands in the clip, as whole words", () => {
    const found = keyWords([line("Das Haus ist gross, nicht das Fahrradhaus.")], VOCAB);
    assert.deepEqual(found, [{ target: "Huus", bridge: "Haus" }]);
  });

  test("hardest first, at most three", () => {
    const found = keyWords([line("Das Kind fährt mit dem Fahrrad zum Haus."), line("Dort gibt es eine Zwischenmahlzeit.", 1)], VOCAB);
    assert.equal(found.length, MAX_KEY_WORDS);
    assert.deepEqual(found.map((w) => w.target), ["Velo", "Znüni", "Chind"].sort((a, b) => hardness(b, VOCAB.find((v) => v.target === b)!.bridge) - hardness(a, VOCAB.find((v) => v.target === a)!.bridge)));
    assert.ok(!found.some((w) => w.target === "Huus"), "the easiest is the one left out");
  });

  test("a word spelled the same in both, and a function word, are not key words", () => {
    assert.deepEqual(keyWords([line("aaa nicht aaa")], VOCAB), []);
  });

  test("a listed form is found, and a headword appears once", () => {
    assert.deepEqual(keyWords([line("Sie schaut und wir schauen.")], VOCAB).length, 1);
    assert.deepEqual(keyWords([line("Er schaut hin.")], VOCAB), [{ target: "lueget", bridge: "schaut" }]);
  });

  test("case and punctuation do not hide a word; nothing said, nothing named", () => {
    assert.equal(keyWords([line("FAHRRAD!")], VOCAB)[0]?.target, "Velo");
    assert.deepEqual(keyWords([], VOCAB), []);
    assert.deepEqual(keyWords([line("Guten Morgen.")], []), []);
  });

  test("hardness is distance from the bridge", () => {
    assert.equal(hardness("Haus", "haus"), 0);
    assert.ok(hardness("Velo", "Fahrrad") > hardness("Huus", "Haus"));
    assert.ok(hardness("Velo", "Fahrrad") <= 1);
  });

  test("the active pack's vocabulary can be read as it is", () => {
    const some = (VARIETY.vocabulary ?? []).filter((w) => w.group !== "function" && hardness(w.target, w.bridge) > 0).slice(0, 5);
    const found = keyWords([line(some.map((w) => w.bridge).join(" und "))], VARIETY.vocabulary ?? []);
    assert.ok(found.length > 0 && found.length <= MAX_KEY_WORDS);
  });
});
