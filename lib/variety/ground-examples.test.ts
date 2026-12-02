import { test } from "node:test";
import assert from "node:assert/strict";
import { grounding, groundingNote } from "./ground.ts";
import { VARIETY } from "./active.ts";
import { SCENES } from "../situations/display.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";

/**
 * The site's own examples, and what the chat is told about them.
 *
 * `/en/chat` answered the home page's example, «Chunnsch au no verbi?», with
 * "Do you also still verb?" (2026-12-02). «verbi» is «vorbei»: "Are you coming
 * by too?". No model is called here: what is pinned is what the model is
 * handed as established before it explains a message (`groundingNote`).
 */
const LINES = SCENES.flatMap((scene) => scene.phrases);
const told = (message: string) => groundingNote(grounding(message, VARIETY, LINES), "German", "English");

test("the showcase carries the meaning the home page prints, word by word", () => {
  const showcase = VARIETY.showcase;
  assert.ok(showcase?.bridge, "the showcase line has no meaning");
  assert.equal(showcase.bridge, getDictionary("de").home.demo.meaning);
  assert.deepEqual(
    showcase.words?.map((w) => w.target),
    showcase.line.replace(/[?!.,]/g, "").split(/\s+/),
  );
});

test("the home page's example, whole, is known with its meaning", () => {
  assert.match(told(VARIETY.showcase!.line), /line «Chunnsch au no verbi hüt Aabig\?» means «Kommst du heute Abend auch noch vorbei\?»/);
});

test("«Was heisst Chunnsch au no verbi?» is never left to a guess", () => {
  const note = told("Was heisst «Chunnsch au no verbi?»");
  for (const word of [/word «verbi» means «vorbei/, /chunnsch[^\n]*means «(kommst|kommen)/i, /word «au» means «auch»/, /word «no» means «noch»/]) {
    assert.match(note, word, note);
  }
  // Named once, though «Chunnsch» is both a form of «cho» and a word of the showcase.
  assert.equal(note.split("\n").filter((l) => /chunnsch/i.test(l)).length, 1, note);
});

test("the common small words are known whenever a message uses them", () => {
  const note = told("Gäll, häsch du hüt öppis vor?");
  for (const word of [/word «Gäll|word «gäll/, /«nicht wahr»/, /word «öppis» means «etwas»/, /word «hüt» means «heute»/]) {
    assert.match(note, word, note);
  }
});

test("every dialect example the chat offers, in every language, is grounded in the material", () => {
  const starters = new Set(
    LOCALES.flatMap((l) => getDictionary(l).chat.examples.filter((e) => e.kind === "dialect").map((e) => e.text)),
  );
  assert.ok(starters.size > 0);
  for (const text of starters) {
    const found = grounding(text, VARIETY, LINES);
    assert.ok(found.lines.length + found.words.length >= 3, `${text}: ${JSON.stringify(found)}`);
  }
});
