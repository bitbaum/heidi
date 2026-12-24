import type { VarietyPack } from "../pack.ts";
import { FR_CH_RULES, FR_CH_WRITTEN } from "./fr-ch-conventions.ts";
import { FR_CH_VOCABULARY } from "./fr-ch-words.ts";
import { ENGLISH_GLOSS } from "./english-gloss.ts";
import { FR_CH_FIELD_DECOYS, FR_CH_SEMANTIC_FIELDS } from "./fr-ch-semantic.ts";
import { withDrills } from "../drill-kit.ts";
import { FR_CH_DRILLS, FR_CH_GRAMMAR } from "./fr-ch-grammar.ts";

/**
 * Swiss French («français de Suisse romande») as a course of its own, from
 * zero. Status `building` in the registry: content to look at, not offered.
 *
 * WHO. An adult who has moved to Romandie (Geneva, Vaud, Neuchâtel, the Jura,
 * French-speaking Fribourg and Valais, the Bernese Jura) with no French, and
 * needs it at the bakery, the commune, the doctor's and at work. English
 * explains meanings; nothing of English grammar is assumed (`gloss`).
 *
 * WHY STANDARD FRENCH IS NOT DECLARED AS A BRIDGE. The contract offers two
 * relations a second bridge could have, and neither is true here:
 * `sibling` means the learner already speaks it (they do not: entry is
 * zero), and `roof` means the standard that covers a spoken variety in a
 * diglossic society (Swiss Standard German over Zurich German). Romandie is
 * not diglossic: Swiss French IS French, written to the same standard, with
 * its own words, numbers and meal names. Declaring France's French as a roof
 * would tell the engine the learner already knows it (`reading/written.ts`
 * writes «for a learner who knows …» from the roof). So the relation is
 * carried where it is true: in the rules and the regional words
 * (`fr-ch-conventions.ts`), where a France form is a tip with the Swiss one
 * and every claim cites its source.
 *
 * WHAT IT HAS. The checker's rules (France forms as tips: soixante-dix,
 * quatre-vingt-dix, petit déjeuner, serpillière; huitante as information),
 * Romandie's words and the Federal Chancellery's conventions for official
 * French (`writtenConventions`), a first vocabulary with every Swiss sense
 * sourced, and the situations in `lib/situations/packs/fr-ch-*.ts`.
 *
 * NOBODY FROM ROMANDIE HAS READ IT YET (`Provenance.nativeReviewed: false`).
 */
export const FR_CH_TAG = "fr-CH";

export const SWISS_FRENCH: VarietyPack = {
  tag: FR_CH_TAG,
  name: "Swiss French",
  endonym: "français de Suisse romande",
  region: "Romandie (French-speaking Switzerland)",

  bridges: [ENGLISH_GLOSS],

  learner: {
    who: "An adult who has moved to French-speaking Switzerland with no French and needs it in daily life and at work.",
    priority: ["listening", "speaking", "reading", "texting"],
    because: "The first weeks are spoken: the till, the counter at the commune, the phone call to the doctor. Understanding what is said comes first, then the short answers.",
  },

  // From zero: no sibling to correspond with.
  correspondences: [],

  // «le», «la», and «l'» before a vowel (`elision.ts`). The gender of each
  // noun is the one its headword was written with (`fr-ch-words.ts`); «les»
  // is a number, not a gender, and is never asked.
  articles: { target: ["le", "la", "l'"], fromBridge: {} },
  vocabularyGroups: ["greetings", "function", "verbs", "everyday", "helvetisms"],
  vocabulary: FR_CH_VOCABULARY,
  // The course's grammar: topics and their drill sets (`fr-ch-grammar.ts`), their words in `i18n/dictionaries/topics/fr-ch.ts`.
  grammar: withDrills(FR_CH_GRAMMAR, FR_CH_DRILLS),
  semanticFields: FR_CH_SEMANTIC_FIELDS,
  fieldDecoys: FR_CH_FIELD_DECOYS,
  vocabularySources: ["tlfi-cnrtl", "wiktionnaire-suisse"],

  rules: FR_CH_RULES,
  writtenConventions: FR_CH_WRITTEN,

  orthography: {
    standardised: true,
    locale: "fr-CH",
    convention: "French spelling (the same standard in Switzerland and France)",
    note: "French has a standard spelling, so a spelling can be wrong. Romandie writes it like France; the differences are words and numbers, not spelling.",
    polite: /(?<!\p{L})(?:vous|votre|vos)(?!\p{L})/iu,
    // What `polite` finds, and the second person singular, for a register label.
    address: { polite: "vous", familiar: "tu" },
  },

  speech: {
    lang: "fr-CH",
    // A Swiss French voice first; any French voice reads the same spelling.
    voices: [
      { lang: "fr-ch", claim: "target" },
      { lang: "fr", claim: "target" },
    ],
    vowels: "aeiouyàâéèêëîïôùûüœ",
    // French writes single vowels with several letters («eau», «ou», «ai»).
    adjacentVowelsMerge: true,
    fillers: ["euh", "ben", "bah", "hein", "bon"],
    grammarCode: "fr",
    bridgeGrammarCode: null,
    // The full recogniser first: 8.3 % against 9.5 % on the same 100 French
    // utterances (`lib/speech/measured.json`, set fr-ch, 2026-12-17).
    recogniser: "accurate",
  },

  capabilities: {
    // French recognition returns French. 8.3 % word error rate, MEASURED on
    // 2026-12-17 with `pnpm run speech:eval` (`lib/speech/measured.json`,
    // set fr-ch, recogniser groq#2): 100 utterances of the FLEURS fr_fr test
    // set (CC BY 4.0), the first in archive order, read by native speakers
    // of France French, numerals and spelling not normalised. Not Swiss
    // speakers and not learners: a learner's take will do worse.
    recognition: { available: true, returnsSpokenVariety: true, wer: 8.3 },
    tts: true,
    licensedAudio: false,
  },
};
