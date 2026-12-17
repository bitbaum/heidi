import { test } from "node:test";
import assert from "node:assert/strict";
import { tablesByTopic, type Suggestions } from "./match.ts";

/** I02: the Stammtisch suggestions grouped by topic, with a place for the solo version. */

const got: Suggestions = {
  people: [],
  tables: [
    { id: "t1", shared: ["sport", "food"], people: 2 },
    { id: "t2", shared: ["food"], people: 1 },
  ],
  counts: [
    { interest: "sport", people: 3, atTables: 2 },
    { interest: "food", people: 4, atTables: 3 },
  ],
};

test("each of my interests is a topic, in the profile's order, with the tables where somebody shares it", () => {
  const topics = tablesByTopic(["food", "sport", "work"], got);
  assert.deepEqual(topics.map((t) => t.interest), ["sport", "food", "work"]);
  assert.deepEqual(topics[0]!.tables.map((t) => t.id), ["t1"]);
  assert.deepEqual(topics[1]!.tables.map((t) => t.id), ["t1", "t2"]);
  assert.equal(topics[1]!.people, 4);
});

test("a topic nobody shares is still listed, empty, so the page can offer Heidi instead", () => {
  const [work] = tablesByTopic(["work"], got);
  assert.deepEqual(work, { interest: "work", people: 0, atTables: 0, tables: [] });
  assert.deepEqual(tablesByTopic(["sport"], null)[0]!.tables, []);
  assert.deepEqual(tablesByTopic([], got), []);
});
