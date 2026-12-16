import type { VarietyPack } from "../pack.ts";
import { ZURICH_GERMAN } from "./gsw-zh.ts";
import { CONVENTION_RULES, DE_CH_WRITTEN } from "./de-ch-conventions.ts";

/**
 * Swiss Standard German («Schweizer Hochdeutsch») as a course of its own:
 * A09, the owner's top goal of 2026-12-15. A SCAFFOLD, status `building`.
 *
 * WHAT IT IS BUILT FROM, AND NOTHING ELSE. Every line this course has is a
 * line the Zurich course already wrote as its Standard German bridge, with
 * its source (`de-ch-content.ts`). Its spelling gate is the one the Zurich
 * course already holds over Swiss Standard German (`Bridge.rules` of the
 * Zurich pack's sibling bridge: no ß, the Swiss words). Its recognition figure
 * is the Standard German one the Zurich pack already cites. Nothing here is
 * a new claim about the language.
 *
 * ENTRY FROM ZERO (`entry: "zero"` in the registry). The learner has no
 * sibling: English is a gloss, so the bridge declares no grammar and none of
 * the German-bridge heuristics run (`BridgeGrammar`). Which CEFR levels the
 * first release covers is still open (`course/catalogue.ts`), so no line
 * declares a level yet.
 *
 * NOBODY HAS REVIEWED IT AS A COURSE. The lines were written as meanings of
 * Zurich lines; read as Standard German lines to learn, a speaker has to read
 * them again (`Provenance.nativeReviewed: false` on every pack).
 */
const zurichBridge = ZURICH_GERMAN.bridges.find((b) => b.relation === "sibling");

export const SWISS_STANDARD_GERMAN: VarietyPack = {
  tag: "de-CH",
  name: "Swiss Standard German",
  endonym: "Schweizer Hochdeutsch",
  region: "German-speaking Switzerland",

  // English to explain meanings, nothing more: no grammar of it is assumed.
  bridges: [{ tag: "en", name: "English", relation: "gloss" }],

  learner: {
    who: "An adult who has no German yet and needs Swiss Standard German at work and in daily life in German-speaking Switzerland.",
    priority: ["listening", "reading", "speaking", "texting"],
    because: "Notices, letters and the first words at work are in Standard German; understanding them comes before writing them.",
  },

  // From zero: no sibling to correspond with.
  correspondences: [],

  // The Zurich course's own gate over Swiss Standard German, now the target's,
  // and Switzerland's written conventions from the Federal Chancellery
  // (quotation marks, numbers, francs, times, letters, words: `de-ch-conventions.ts`).
  rules: [...(zurichBridge?.rules ?? []), ...CONVENTION_RULES],
  // How Switzerland writes: the convention questions and the writing lessons.
  writtenConventions: DE_CH_WRITTEN,

  orthography: {
    standardised: true,
    locale: "de-CH",
    convention: "Swiss Standard German spelling (no ß)",
    note: "Swiss Standard German has a standard spelling; Switzerland writes ss where Germany writes ß.",
  },

  speech: {
    lang: "de-CH",
    // A de-CH voice reads Swiss Standard German: here that IS the taught variety.
    voices: [{ lang: "de-ch", claim: "target" }],
    vowels: ZURICH_GERMAN.speech.vowels,
    adjacentVowelsMerge: true,
    fillers: ZURICH_GERMAN.speech.fillers,
    grammarCode: "de-CH",
    bridgeGrammarCode: null,
  },

  capabilities: {
    // The figure the Zurich pack cites for Standard German recognition (its `bridgeRecognition`).
    recognition: ZURICH_GERMAN.capabilities.bridgeRecognition ?? { available: true, returnsSpokenVariety: true },
    tts: true,
    licensedAudio: false,
  },
};
