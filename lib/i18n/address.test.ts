import { test } from "node:test";
import assert from "node:assert/strict";
import { MOMENTS } from "../situations/moments/index.ts";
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
  "practice.persons.sie", // sie / Sie: the verb table's third person plural and polite form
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

/**
 * THE ONE PLACE THAT SAYS «Sie» (owner, 2026-12-01): the organisation pages.
 * Their reader is a home's director or an HR lead deciding for a team, not a
 * learner, and «du» from a supplier reads as a pitch to the staff room. The
 * rest of the site keeps «du»; this block is held to «Sie» instead, so the
 * two registers never meet inside one of them.
 */
const ORGANISATIONS = "organisations.";

/** What a shared situation is about: «Où avez-vous mal ?», «Sie will ihr Erspartes anlegen». Somebody in it is speaking or spoken of, never the reader (`situations/moments`). */
const MOMENT_IDS = new Set(MOMENTS.map((moment) => moment.id));
const inMoment = (path: string) => path.startsWith("situations.scenes.") && MOMENT_IDS.has(path.split(".")[2]!);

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
    .filter(([path, text]) => FORMAL.test(text) && !NOT_THE_READER.has(path) && !path.startsWith(ORGANISATIONS) && !inMoment(path))
    .map(([path, text]) => `${path}: ${text.slice(0, 90)}`);
  assert.deepEqual(formal, []);
});

test("the organisation pages say «Sie» to a decision-maker, never «du»", () => {
  const informal = /\b(du|dein\w*|dich|dir|euch|euer\w*)\b/i;
  const block = strings(getDictionary("de"), "", []).filter(([path]) => path.startsWith(ORGANISATIONS));
  assert.ok(block.some(([, text]) => /\bSie\b/.test(text)), "the organisations block no longer says «Sie»");
  assert.deepEqual(block.filter(([, text]) => informal.test(own(text))).map(([path]) => path), []);
});

const own = (text: string) => text.replace(/«[^»]*»/g, "");

test("every exception still exists, so the list cannot rot into a blanket", () => {
  const paths = new Set(strings(getDictionary("de"), "", []).map(([path]) => path));
  for (const path of NOT_THE_READER) assert.ok(paths.has(path), `${path} is no longer in the dictionary`);
});

test("the chat is told to say the same, and to leave the learner's own letters alone", () => {
  const prompt = systemPrompt(ZURICH_GERMAN, "German");
  assert.match(prompt, /Speak TO the person informally: wherever German distinguishes a familiar/);
  assert.match(prompt, /What you write FOR them to send keeps the\s+register its recipient needs/);
});
