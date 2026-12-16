import { test } from "node:test";
import assert from "node:assert/strict";
import { authored, authoredLang, explainedLang } from "./authored.ts";

const goal = { de: "Verstehe die Miete.", en: "Understand the rent.", ru: "Пойми аренду." };

test("a reader gets the pack's text in their own language where it has one", () => {
  assert.equal(authored(goal, "ru"), "Пойми аренду.");
  assert.equal(authoredLang(goal, "ru"), "ru");
});

test("otherwise German for German and Swiss German readers, English for everybody else", () => {
  assert.equal(authored(goal, "de"), "Verstehe die Miete.");
  assert.equal(authored(goal, "gsw"), "Verstehe die Miete.");
  assert.equal(authored(goal, "fr"), "Understand the rent.");
  assert.equal(authoredLang(goal, "it"), "en");
  assert.equal(explainedLang("gsw"), "de");
  assert.equal(explainedLang("rm"), "en");
});

test("an empty translation is no translation", () => {
  assert.equal(authored({ de: "a", en: "b", ru: "" }, "ru"), "b");
});
