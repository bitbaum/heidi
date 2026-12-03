import { test } from "node:test";
import assert from "node:assert/strict";
import { choiceHref, knownOnRecord, ready, sittingOf, targetState, weakSubjects, type Target } from "./builder.ts";
import { parseScope } from "./scope.ts";
import { parseGoal } from "./sitting.ts";
import { parseOrder } from "./order.ts";
import { parseFlow, parseMode } from "./mode.ts";
import { NO_STATS, tally, type Stats } from "./stats.ts";

const NOW = new Date(2026, 11, 3, 10, 0);
const LATER = new Date(2026, 11, 3, 11, 0);

const read = (href: string) => Object.fromEntries(new URL(href, "https://x").searchParams);

test("every choice is a URL of the sitting contract", () => {
  const care = read(choiceHref("de", { what: "module", which: "care", how: "nail", hard: true }));
  assert.deepEqual(parseScope(care), { kind: "module", id: "care" });
  assert.equal(parseGoal(care), "nail");
  assert.equal(parseOrder(care), "hard");

  const words = read(choiceHref("en", { what: "words", how: "round" }));
  assert.equal(parseMode(words), "words");
  assert.deepEqual(parseScope(words), { kind: "all" });
  assert.equal(parseGoal(words), "round");

  const topic = read(choiceHref("en", { what: "grammar", which: "articles", how: "test", hard: true }));
  assert.deepEqual(parseScope(topic), { kind: "topic", id: "articles" });
  assert.equal(parseFlow(topic), "test");
  assert.equal(parseOrder(topic), "shuffled", "a test is not reordered");

  assert.ok(choiceHref("de", { what: "scene", which: "apero", how: "round" }).startsWith("/de/practice/session?scene=apero"));
  assert.ok(choiceHref("de", { what: "all", how: "round" }, "/de/practice").endsWith("back=%2Fde%2Fpractice"));
});

test("a situation or an area has to be named; weak spots have to exist", () => {
  assert.equal(ready({ what: "scene", how: "round" }), false);
  assert.equal(ready({ what: "module", which: "care", how: "round" }), true);
  assert.equal(ready({ what: "weak", how: "round", weak: [] }), false);
  assert.equal(ready({ what: "words", how: "round" }), true);
  assert.deepEqual(sittingOf({ what: "weak", how: "round", weak: ["word:nöd", "line:apero:3"] }).scope, { kind: "subjects", id: "word:nöd,line:apero:3" });
});

test("a target is not started, in progress, or strong, from the learner's own answers", () => {
  const target: Target = { kind: "group", id: "verbs", title: "Verbs", subjects: ["word:gah", "word:cho"] };
  assert.equal(targetState(target, NO_STATS), "none");
  let s: Stats = tally(NO_STATS, "word:gah", { outcome: "right", mode: "choose" }, NOW);
  assert.equal(targetState(target, s), "some");
  for (const w of ["word:gah", "word:cho"]) for (let i = 0; i < 2; i++) s = tally(s, w, { outcome: "right", mode: "choose" }, LATER);
  assert.equal(targetState(target, s), "strong");
});

test("a scene's state is read from its line subjects", () => {
  const scene: Target = { kind: "scene", id: "apero", title: "Apéro", lines: { apero: 2 } };
  let s: Stats = tally(NO_STATS, "line:apero:1", { outcome: "wrong", mode: "choose" }, NOW);
  assert.equal(targetState(scene, s), "some");
  s = tally(s, "line:apero-other:1", { outcome: "right", mode: "choose" }, NOW);
  for (const l of ["line:apero:1", "line:apero:2"]) for (let i = 0; i < 2; i++) s = tally(s, l, { outcome: "right", mode: "choose" }, LATER);
  assert.equal(targetState(scene, s), "strong");
});

test("weak spots are what was missed and is not known since, newest miss first", () => {
  let s: Stats = tally(NO_STATS, "word:öppis", { outcome: "wrong", mode: "choose" }, NOW);
  s = tally(s, "line:apero:3", { outcome: "wrong", mode: "choose" }, LATER);
  s = tally(s, "word:gah", { outcome: "right", mode: "choose" }, NOW);
  assert.deepEqual(weakSubjects(s), ["line:apero:3", "word:öppis"]);
  s = tally(s, "word:öppis", { outcome: "right", mode: "choose" }, LATER);
  s = tally(s, "word:öppis", { outcome: "right", mode: "choose" }, LATER);
  assert.equal(knownOnRecord(s["word:öppis"]), true);
  assert.deepEqual(weakSubjects(s), ["line:apero:3"]);
});
