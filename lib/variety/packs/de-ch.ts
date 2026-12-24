import type { VarietyPack } from "../pack.ts";
import { ZURICH_GERMAN } from "./gsw-zh.ts";
import { CONVENTION_RULES, DE_CH_WRITTEN } from "./de-ch-conventions.ts";
import { DE_CH_VOCABULARY } from "./de-ch-vocabulary.ts";
import { DE_CH_FIELD_DECOYS, DE_CH_SEMANTIC_FIELDS } from "./de-ch-semantic.ts";
import { ENGLISH_GLOSS } from "./english-gloss.ts";
import { withDrills } from "../drill-kit.ts";
import { DE_CH_DRILLS, DE_CH_GRAMMAR } from "./de-ch-grammar.ts";

/**
 * Swiss Standard German («Schweizer Hochdeutsch») as a course of its own:
 * A09, the owner's top goal of 2026-12-15, status `building`.
 *
 * FOR A LEARNER WITH NO GERMAN (`entry: "zero"` in the registry), who needs
 * it for work, for the authorities and for the fide test, whose written part
 * must be Swiss Standard German (speaking may be dialect: that is the Zurich
 * course, which this one is paired with). English is a gloss
 * (`ENGLISH_GLOSS`): none of the German-bridge heuristics run, and what the
 * engine knows of English is only what a near miss of a meaning and an odd
 * one out among meanings need.
 *
 * WHAT IS WRITTEN FOR IT: sixteen scenes from the fide fields, A1 to B1, with
 * a level on every line (`situations/packs/de-ch-*.ts`); seven guided paths
 * over them (`de-ch-guided.ts`); the words those scenes rely on, with the
 * article of every noun and the present forms of the first verbs
 * (`de-ch-vocabulary.ts`). Its spelling gate is the one the Zurich course
 * already held over Swiss Standard German (no ß, the Swiss words) plus
 * Switzerland's written conventions from the Federal Chancellery
 * (`de-ch-conventions.ts`), and every line of the course passes them, tips
 * included.
 *
 * NOBODY HAS REVIEWED IT AS A COURSE: `Provenance.nativeReviewed: false` on
 * every situation pack, and the pages print it.
 */
const zurichBridge = ZURICH_GERMAN.bridges.find((b) => b.relation === "sibling");

/**
 * A day of the month, as the voice must say it (`speech.readAs`). eSpeak NG's
 * German voice, which Piper phonemises with, read «Ab dem 1. Januar» as «ab
 * dem eins. Januar» and «bis 24. Juli» as «bis vierundzwanzig. Juli»
 * (phonemes checked 2026-12-17). The form after «am», «vom», «dem», «bis»
 * and before «des» is the one ending in -en, and that is how a written
 * «Dienstag, 12. Januar» is said aloud too («Dienstag, den zwölften»). Only
 * before a month, «bis» or «des», so a sentence ending in a number is left
 * alone.
 */
const DAY_ORDINALS = [
  "ersten", "zweiten", "dritten", "vierten", "fünften", "sechsten", "siebten", "achten", "neunten", "zehnten",
  "elften", "zwölften", "dreizehnten", "vierzehnten", "fünfzehnten", "sechzehnten", "siebzehnten", "achtzehnten", "neunzehnten", "zwanzigsten",
  "einundzwanzigsten", "zweiundzwanzigsten", "dreiundzwanzigsten", "vierundzwanzigsten", "fünfundzwanzigsten", "sechsundzwanzigsten",
  "siebenundzwanzigsten", "achtundzwanzigsten", "neunundzwanzigsten", "dreissigsten", "einunddreissigsten",
].map((said, i) => ({
  written: new RegExp(`\\b${i + 1}\\.(?= (?:Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|bis|des)\\b)`, "gu"),
  said,
}));

export const SWISS_STANDARD_GERMAN: VarietyPack = {
  tag: "de-CH",
  name: "Swiss Standard German",
  endonym: "Schweizer Hochdeutsch",
  region: "German-speaking Switzerland",

  // English to explain meanings, as the other courses from zero: the near
  // misses of a line's meaning («on Tuesday» against «on Thursday») are what
  // its heard lines are asked with, in a run, a reading text and by ear.
  bridges: [ENGLISH_GLOSS],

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

  // Six persons, printed with their pronouns; «sie» is also the polite «Sie», whose forms are the same.
  persons: ["ich", "du", "er", "wir", "ihr", "sie"],
  subjects: { ich: "ich", du: "du", er: "er", wir: "wir", ihr: "ihr", sie: "sie" },
  personOf: { ich: "first", du: "second", er: "third", wir: "plural", ihr: "plural", sie: "plural" },

  /**
   * Three articles, and English has no gender to map them from: so
   * `fromBridge` is empty and every noun's article is asked (`articleItems`).
   * For this learner, der, die or das is learned with each noun.
   */
  articles: { target: ["der", "die", "das"], fromBridge: {} },

  vocabularyGroups: ["greetings", "function", "verbs", "everyday"],
  vocabulary: DE_CH_VOCABULARY,
  // The course's grammar: topics and their drill sets (`de-ch-grammar.ts`), their words in `i18n/dictionaries/topics/de-ch.ts`.
  grammar: withDrills(DE_CH_GRAMMAR, DE_CH_DRILLS),
  semanticFields: DE_CH_SEMANTIC_FIELDS,
  fieldDecoys: DE_CH_FIELD_DECOYS,
  vocabularySources: ["duden-online"],

  orthography: {
    standardised: true,
    locale: "de-CH",
    convention: "Swiss Standard German spelling (no ß)",
    // «Sie» and «du», for a register label (`situations/lines.ts`), as `subjects` above prints the persons.
    address: { polite: "Sie", familiar: "du" },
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
    /**
     * The Swiss written forms a German voice misreads (`SpokenForm`). Francs
     * and Rappen, and hours and minutes, are parted by a point
     * (`schreibweisungen` Rz. 543 and 533); eSpeak NG's German voice read
     * «Fr. 3.20» as «F R, drei Punkt zwanzig», «Fr. 4.–» as «vierte» and
     * «10.02 Uhr» as «zehn Punkt null zwei Uhr». Said in the order the
     * course's own glosses give («3 francs 20»), the zeros a written form
     * needs left out. A phone number is said in its groups: written with
     * spaces, a voice took «079 123» for seventy-nine thousand.
     */
    readAs: [
      { written: /(?:\bFr\.|\bCHF)\s?(\d+)\.(?:–|-|00\b)/gu, said: "$1 Franken" },
      { written: /(?:\bFr\.|\bCHF)\s?(\d+)\.0?(\d{1,2})\b/gu, said: "$1 Franken $2" },
      { written: /\b(\d{1,2})\.00 Uhr\b/gu, said: "$1 Uhr" },
      { written: /\b(\d{1,2})\.0?(\d{1,2}) Uhr\b/gu, said: "$1 Uhr $2" },
      { written: /\b(0\d{2}) (\d{3}) (\d{2}) (\d{2})\b/gu, said: "$1, $2, $3, $4" },
      ...DAY_ORDINALS,
    ],
    // The full recogniser first: 3.7 % against 4.4 % (set de-CH, `lib/speech/measured.json`).
    recogniser: "accurate",
  },

  capabilities: {
    // The Zurich pack's Standard German recognition (its `bridgeRecognition`):
    // 3.7 %, measured on FLEURS de_de, 2026-12-17 (set de-CH).
    recognition: ZURICH_GERMAN.capabilities.bridgeRecognition ?? { available: true, returnsSpokenVariety: true },
    tts: true,
    licensedAudio: false,
  },
};
