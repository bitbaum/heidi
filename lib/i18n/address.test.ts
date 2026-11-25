import { test } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "./index.ts";
import { systemPrompt } from "../variety/prompt.ts";
import { ZURICH_GERMAN } from "../variety/packs/gsw-zh.ts";

/**
 * German addresses the reader as «du», on every page.
 *
 * The interface said «Sie», the chat answered «du» and one exercise said
 * «Wähle …» — three registers on one screen. The owner's decision is «du»
 * everywhere, and a decision like that erodes one new string at a time unless
 * something reads all of them.
 *
 * WHAT IS NOT THE READER. The course teaches the polite form, so «Händ Sie …?»
 * and its translation «Haben Sie …?» stay wherever they are the SUBJECT: in
 * guillemets, or in the handful of grammar notes listed below. And «Sie» at
 * the start of a sentence is also "she" and "they" — the rule list, the
 * words — which no pattern can tell from the pronoun, so those few are named.
 */

/** Paths whose «Sie» is the taught form, or "she"/"they". Each was read. */
const NOT_THE_READER = new Set([
  "check.intro", // «Sie prüft jede Zeile» — the rule list
  "technology.heidiBody[2]", // «Sie ist eine feste Regelliste»
  "technology.engineNotes[2]", // «Sie tut nicht so» — the route
  "vocabulary.guessableNote", // «Sie klingen fast wie auf Hochdeutsch» — the words
  "practice.lessons.yes-no", // (Händ Sie …? Sind Sie …?)
  "practice.lessons.person", // Ihne = Ihnen; -ed mit Sie
  "practice.lessons.clitic", // «Sie sehen aus wie Artikel» — the pronouns
  "grammar.topics.imperative.title", // die Sie-Form
  "grammar.topics.imperative.rule", // Beim Sie kommt -ed dazu
  "grammar.topics.pronoun-clitics.rule", // «Sie lehnen sich ans Verb»
]);

const FORMAL = /\b(Sie|Ihnen|Ihr|Ihre|Ihren|Ihrem|Ihrer|Ihres)\b/;

function strings(value: unknown, path: string, out: [string, string][]) {
  if (typeof value === "string") out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, `${path}[${i}]`, out));
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) strings(v, path ? `${path}.${k}` : k, out);
  return out;
}

test("the German dictionary never says «Sie» to the reader", () => {
  const formal = strings(getDictionary("de"), "", [])
    // A quoted line is the language being taught, not the page speaking.
    .map(([path, text]) => [path, text.replace(/«[^»]*»/g, "")] as const)
    .filter(([path, text]) => FORMAL.test(text) && !NOT_THE_READER.has(path))
    .map(([path, text]) => `${path}: ${text.slice(0, 90)}`);
  assert.deepEqual(formal, []);
});

test("every exception still exists, so the list cannot rot into a blanket", () => {
  const paths = new Set(strings(getDictionary("de"), "", []).map(([path]) => path));
  for (const path of NOT_THE_READER) assert.ok(paths.has(path), `${path} is no longer in the dictionary`);
});

test("the chat is told to say the same, and to leave the learner's own letters alone", () => {
  const prompt = systemPrompt(ZURICH_GERMAN, "German");
  assert.match(prompt, /Speak TO the person informally: wherever German distinguishes a familiar/);
  assert.match(prompt, /What you write FOR them to send keeps the\s+register its recipient needs/);
});
