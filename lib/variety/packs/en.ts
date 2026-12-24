import type { VarietyPack } from "../pack.ts";
import { withDrills } from "../drill-kit.ts";
import { EN_RULES, EN_WRITTEN } from "./en-conventions.ts";
import { EN_DRILLS, EN_GRAMMAR } from "./en-grammar.ts";
import { EN_FIELD_DECOYS, EN_SEMANTIC_FIELDS } from "./en-semantic.ts";
import { EN_VOCABULARY } from "./en-words.ts";
import { GERMAN_GLOSS } from "./german-gloss.ts";

/**
 * English as a course, for people in Switzerland who read German.
 *
 * WHO. Somebody whose team, client or visitor speaks English and no German:
 * the meeting in English, the call from abroad, the guest asking the way.
 *
 * WHICH ENGLISH. British spelling, the Federal Chancellery's choice for the
 * administration (`en-conventions.ts`); American English is understood and
 * never marked wrong, at most shown as a tip.
 *
 * EXPLAINED IN GERMAN (`german-gloss.ts`), the first course that is not
 * explained in English. Everything else is the engine every course from zero
 * runs on: this file and its neighbours are content.
 */
export const EN_TAG = "en";

export const ENGLISH: VarietyPack = {
  tag: EN_TAG,
  name: "English",
  endonym: "English",
  // Where its learners live, which is what the chat is told: English has no region here.
  region: "Switzerland",

  bridges: [GERMAN_GLOSS],

  learner: {
    who: "An adult in Switzerland who reads German and needs English at work, when travelling and with people who speak no German.",
    priority: ["speaking", "listening", "reading", "texting"],
    because: "The words are often known from school; what is missing is answering in time, in a meeting, on the phone, at a counter.",
  },

  correspondences: [],

  vocabularyGroups: ["greetings", "function", "verbs", "work", "everyday"],
  vocabulary: EN_VOCABULARY,
  grammar: withDrills(EN_GRAMMAR, EN_DRILLS),
  semanticFields: EN_SEMANTIC_FIELDS,
  fieldDecoys: EN_FIELD_DECOYS,
  vocabularySources: ["wiktionary-en"],

  rules: EN_RULES,
  writtenConventions: EN_WRITTEN,

  orthography: {
    standardised: true,
    locale: "en-GB",
    convention: "British English spelling",
    note: "English has a standard spelling, so a spelling can be wrong. British and American English differ in some words; both are right.",
  },

  speech: {
    lang: "en-GB",
    voices: [
      { lang: "en-gb", claim: "target" },
      { lang: "en", claim: "target" },
    ],
    vowels: "aeiouy",
    adjacentVowelsMerge: true,
    fillers: ["um", "uh", "er", "erm", "well"],
    grammarCode: "en-GB",
    bridgeGrammarCode: "de-CH",
    recogniser: "accurate",
  },

  capabilities: {
    // Recognition returns English. No error rate of our own yet: none is claimed.
    recognition: { available: true, returnsSpokenVariety: true },
    tts: true,
    licensedAudio: false,
  },
};
