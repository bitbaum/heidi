import { test } from "node:test";
import assert from "node:assert/strict";
import { textIn } from "./hand-written.ts";

const GOAL = { de: "Verstehe am ersten Arbeitstag, was man dir zeigt.", en: "Understand what you are shown on your first day.", fr: "Comprends ce qu’on te montre le premier jour." };

test("a reader sees their own language where the course wrote it", () => {
  assert.deepEqual(textIn(GOAL, "fr"), { text: GOAL.fr, lang: "fr" });
  assert.deepEqual(textIn(GOAL, "de"), { text: GOAL.de, lang: "de" });
});

test("Swiss German and Romansh readers fall back to German, everybody else to English", () => {
  assert.deepEqual(textIn(GOAL, "gsw"), { text: GOAL.de, lang: "de" });
  assert.deepEqual(textIn(GOAL, "rm"), { text: GOAL.de, lang: "de" });
  assert.deepEqual(textIn(GOAL, "it"), { text: GOAL.en, lang: "en" });
  assert.deepEqual(textIn(GOAL, "ru"), { text: GOAL.en, lang: "en" });
});
