import { test } from "node:test";
import { readFileSync, readdirSync } from "node:fs";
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
  for (const word of [/word «verbi» means «vorbei/, /chunnsch[^\n]*means «(kommst|kommen)/i, /word «au» means «auch/, /word «no» means «noch/]) {
    assert.match(note, word, note);
  }
  // Named once as a word, though «Chunnsch» is both a form of «cho» and a word of the showcase.
  assert.equal(note.split("\n").filter((l) => /^- word «chunnsch/i.test(l)).length, 1, note);
});

test("«au» is «too», «no» is «still», «verbi» is «by»: the whole phrase is known, in every way of asking", () => {
  for (const asked of [
    "Was heisst Chunnsch au no verbi?",
    "Was heisst «Chunnsch au no verbi?»",
    "was heisst chunnsch au no verbi",
    "What does Chunnsch au no verbi mean?",
    "Chunnsch au no verbi",
  ]) {
    const note = told(asked);
    assert.match(note, /line «Chunnsch au no verbi\?» means «Kommst du auch noch vorbei\?[^»]*Are you coming by too\?/, `${asked}: ${note}`);
    assert.match(note, /«auch \(English: too \/ also/, `${asked}: ${note}`);
    assert.match(note, /«noch \(here: still[^»]*never «wieder» \/ «again»/, `${asked}: ${note}`);
  }
});

/**
 * Every model path gets that note. The chain (every named model, the
 * free fallbacks, a brought key, the pass model) is walked by ai-kit with ONE
 * `system` string, built once in `respond.ts`; no link has a prompt of its
 * own. What can go wrong is a branch of that string without the note, so the
 * source is pinned: both the Talk and the Translate prompt carry `known`, the
 * stream and the plain call send the same `system`, and nothing in the model
 * folder builds a prompt of its own. No model is called.
 */
test("the note reaches every model path: Talk, Translate, streamed, plain, every link", () => {
  const respond = readFileSync(new URL("../domain/chat/respond.ts", import.meta.url), "utf8");
  const start = respond.indexOf("systemPrompt:");
  const end = respond.indexOf("complete: async", start);
  assert.ok(start >= 0 && end > start, "the common model-call prompt boundaries exist");
  const prompts = respond.slice(start, end);
  // The pack is the one in scope (`variety/scope.ts`): the request's course, A06.
  // `factsAnchor`: what the learner and the model agreed earlier (C02-C08); it follows the note.
  assert.match(prompts, /everydayPrompt\([^\n]+, known, (factsAnchor\(agreed\), )?extra/, "Everyday prompt lacks the note");
  assert.match(prompts, /conversePrompt\((?:VARIETY|packInScope\(\)), level, correctionStyle\), known,/, "Practice prompt lacks the note");
  // `onOffer`: the situations a suggestion may name, part of the answer format (`prompt.ts`).
  assert.match(prompts, /translatePrompt\((?:VARIETY|packInScope\(\)), explainIn, onOffer\), known,/, "Translate prompt lacks the note");
  assert.match(prompts, /pasted, hasTranslatedTexts\(args\.messages\) \? TEXTS_IN_HISTORY : "", known,/, "Talk prompt lacks the note");
  // Three system messages in the file: the answer's, `meaningPrompt`'s check of a finished translation,
  // and `live.ts`'s extraction of events from listing pages (neither of the last two is an answer).
  assert.equal((respond.match(/\{ role: "system" as const, content: system \}/g) ?? []).length, 3);
  assert.match(respond, /extract: async \(system, excerpts\) =>/);
  assert.match(respond, /const \{ system, user \} = meaningPrompt\(/);
  // Both go through `raced(stop)` since the hedge (ai-kit 1.49): it spreads the same `call`, so the
  // same `system`, and only adds the race's stop signal.
  assert.match(respond, /const raced = \(stop: AbortSignal\) => \(\{\s*\.\.\.call,/);
  assert.match(respond, /complete\(\{ \.\.\.raced\(race\.stop\), chain: \[link\]/);
  assert.match(respond, /completeStream\(\{ \.\.\.raced\(race\.stop\), chain: \[link\]/);
  const models = readdirSync(new URL("../domain/model/", import.meta.url)).filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"));
  for (const file of models) {
    const source = readFileSync(new URL(`../domain/model/${file}`, import.meta.url), "utf8");
    assert.doesNotMatch(source, /role: "system"|systemPrompt\(/, `${file} builds a prompt of its own`);
  }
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
