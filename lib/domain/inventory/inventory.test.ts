import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { METRICS } from "../../config/investors.ts";
import { ASKED_ITEMS } from "../practice/published.ts";
import { PRACTISABLE } from "../practice/pool.ts";
import { itemsInScope } from "../practice/scope.ts";
import { INVENTORY } from "./current.ts";
import { inventoryOf, questionsPerWord, thin, THIN_TOPIC, type Count } from "./inventory.ts";

const sum = (counts: readonly Count[]) => counts.reduce((n, c) => n + c.n, 0);

describe("the course, counted", () => {
  test("every question is counted once on each axis that covers all of them", () => {
    assert.equal(INVENTORY.questions, ASKED_ITEMS.length);
    assert.ok(INVENTORY.questions > 0);
    for (const axis of ["byKind", "bySkill", "bySource"] as const) assert.equal(sum(INVENTORY[axis]), INVENTORY.questions, axis);
    // Not every question has a distance (a sound rule has none), so this axis may hold fewer.
    assert.ok(sum(INVENTORY.byLevel) <= INVENTORY.questions);
  });

  test("the word list adds up by group, and no part of it is larger than the whole", () => {
    const v = INVENTORY.vocabulary;
    assert.equal(sum(v.byGroup), v.words);
    for (const part of [v.withForms, v.withArticle, v.withExample, v.traps]) assert.ok(part <= v.words);
    assert.ok(v.forms >= v.withForms);
  });

  test("the situations add up by domain", () => {
    const s = INVENTORY.situations;
    assert.equal(s.domains.reduce((n, d) => n + d.scenes, 0), s.scenes);
    assert.equal(s.domains.reduce((n, d) => n + d.lines, 0), s.lines);
  });

  test("a topic's count is the questions a sitting on that topic draws from", () => {
    assert.equal(INVENTORY.grammar.perTopic.length, INVENTORY.grammar.topics, "every topic is listed, also one with no question");
    for (const topic of INVENTORY.grammar.perTopic) {
      assert.equal(topic.n, itemsInScope(ASKED_ITEMS, { kind: "topic", id: topic.id }).length, topic.id);
    }
    for (const id of PRACTISABLE.topic) assert.ok(INVENTORY.grammar.perTopic.some((t) => t.id === id && t.n > 0), id);
  });

  test("the pages that state a figure state this one", () => {
    const metric = (label: string) => METRICS.find((m) => m.label === label)?.value;
    assert.equal(metric("Practice questions"), String(INVENTORY.questions));
    assert.equal(metric("Vocabulary entries"), String(INVENTORY.vocabulary.words));
    assert.equal(metric("Situations, with per-situation mastery"), String(INVENTORY.situations.scenes));
  });
});

describe("counting any material", () => {
  const item = (kind: string, source: object, extra: object = {}) => ({ kind, source, ...extra }) as never;
  const inventory = inventoryOf({
    items: [
      item("form", { kind: "word", word: "gah", group: "verbs", level: 3 }),
      item("cloze", { kind: "situation", scene: "tram", line: 0, topic: "go", level: 2 }),
      // Explains the topic its line also turns on: one question, counted once.
      item("verify", { kind: "situation", scene: "tram", line: 1, topic: "go" }, { explains: "go" }),
      item("pair", { kind: "rule", rule: "k-ch" }),
    ],
    skillOf: (kind) => (kind === "form" ? "forms" : "understand"),
    vocabulary: [{ group: "verbs", forms: [1, 2, 3] }, { group: "verbs" }, { group: "everyday", article: "de", mistakenFor: "x" }],
    grammar: [{ id: "go", examples: [1, 2] }, { id: "unwritten", examples: [] }],
    domains: [{ id: "everyday", scenes: [{ phrases: [1, 2, 3] }, { phrases: [1] }] }],
    reading: 2,
    listening: 5,
  });

  test("counts what it is given, largest first", () => {
    assert.equal(inventory.questions, 4);
    assert.deepEqual(inventory.bySkill, [{ id: "understand", n: 3 }, { id: "forms", n: 1 }]);
    assert.deepEqual(inventory.byLevel, [{ id: "2", n: 1 }, { id: "3", n: 1 }]);
    assert.deepEqual(inventory.vocabulary, { words: 3, byGroup: [{ id: "verbs", n: 2 }, { id: "everyday", n: 1 }], withForms: 1, forms: 3, withArticle: 1, withExample: 0, traps: 1 });
    assert.deepEqual(inventory.situations, { scenes: 2, lines: 4, domains: [{ id: "everyday", scenes: 2, lines: 4 }] });
    assert.equal(questionsPerWord(inventory), 1);
  });

  test("a topic nothing practises is listed with zero, and named as thin", () => {
    assert.deepEqual(inventory.grammar.perTopic, [{ id: "go", n: 2 }, { id: "unwritten", n: 0 }]);
    assert.deepEqual(thin(inventory).topics.map((t) => t.id), ["unwritten", "go"]);
    assert.ok(THIN_TOPIC > 2);
  });

  test("nothing at all counts as nothing, without dividing by it", () => {
    const empty = inventoryOf({ items: [], skillOf: () => "x", vocabulary: [], grammar: [], domains: [], reading: 0, listening: 0 });
    assert.equal(questionsPerWord(empty), 0);
    assert.deepEqual(thin(empty), { topics: [], skills: [] });
  });
});
