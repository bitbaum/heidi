/**
 * Liechtenstein German — GROUNDWORK, not a course.
 *
 * Not in `SHIPPED_PACKS` and not in the course registry: nothing here reaches
 * a learner. It is the skeleton a Liechtenstein course grows from, written
 * under the same rules as every dialect form in the repository:
 *
 *   ONE REFERENCE. Liechtenstein is one area with one reference form, the
 *   Oberland's (Vaduz; owner decision 2026-12-14, research §7). The sources
 *   record the Oberland in Schaan, Vaduz's neighbour, so Schaan's form is the
 *   one taught; Unterland (Mauren) and Walser Triesenberg are notes, never
 *   targets. `place-purity.test` holds that: no target of this pack is a form
 *   a source gives only for another place.
 *
 *   ONLY QUOTED CLAIMS. Every form below is in
 *   docs/research/liechtenstein-german-2026-12-14.md with the opened page it
 *   was quoted from (`GSW_LI_GROUNDWORK.forms`, one row per form, with its
 *   source and the row of that doc). None is derived by a sound rule: the
 *   rules in the research predict many more forms, and a predicted form is
 *   unknown until a person confirms it (dialects-and-scale §4.1).
 *
 *   ATTESTED, NOT CONFIRMED. Each form is printed in a source; no speaker of
 *   the Oberland has confirmed any of them yet, so every row says
 *   `native: "pending"`. What the research could not confirm is listed in
 *   `unverified` and is used nowhere.
 *
 * The prose fields (`rule`, `cue`, `reason`) are for maintainers and the
 * model, like every pack's; they never reach a page.
 */

import type { VarietyPack } from "../pack.ts";

export type LiechtensteinForm = {
  /** The Standard German word, as the source glosses it. */
  meaning: string;
  /** The form as the source writes it. */
  form: string;
  /** Where the source puts it: the reference place, or the valley (Ober- and Unterland alike). */
  scope: "Schaan" | "Oberland" | "valley" | "Liechtenstein";
  /** An id of `lib/research/sources.ts`. */
  source: string;
  /** The row of the research doc the quote stands in. */
  research: string;
  status: "attested";
  native: "pending";
};

const form = (meaning: string, text: string, scope: LiechtensteinForm["scope"], source: string, research: string): LiechtensteinForm => ({
  meaning,
  form: text,
  scope,
  source,
  research,
  status: "attested",
  native: "pending",
});

/**
 * The forms the skeleton teaches, each with the source it was read in. The
 * course's targets below are looked up here, so a target without a row fails
 * the test.
 */
const FORMS: readonly LiechtensteinForm[] = [
  form("Kind", "Khind", "valley", "srf-liechtensteinerisch", "§2.1 F1"),
  form("Milch", "Melch", "valley", "srf-liechtensteinerisch", "§2.1 F2"),
  form("Stube", "Stoba", "valley", "srf-liechtensteinerisch", "§2.1 F2"),
  form("Schüssel", "Schössla", "valley", "srf-liechtensteinerisch", "§2.1 F2"),
  form("Staub", "Stoob", "valley", "srf-liechtensteinerisch", "§2.1 F3"),
  form("glauben", "globe", "valley", "srf-liechtensteinerisch", "§2.1 F3"),
  form("bleich", "blääch", "valley", "hlfl-sprache", "§2.1 F4"),
  form("Auge", "Oog", "valley", "hlfl-sprache", "§2.1 F4"),
  form("Heu", "Höö", "valley", "hlfl-sprache", "§2.1 F4"),
  form("Stein", "Schtaa", "Schaan", "wikipedia-liechtensteinische-mundarten", "§2.1 F6"),
  form("Blume", "Bluama", "Schaan", "wikipedia-liechtensteinische-mundarten", "§2.1 F9"),
  form("Riemen", "Riama", "Schaan", "wikipedia-liechtensteinische-mundarten", "§2.1 F9"),
  form("nirgends", "niena", "Oberland", "hlfl-sprache", "§2.1 F9"),
  form("Durst", "Dorscht", "Oberland", "hlfl-sprache", "§2.1 F10"),
  form("Fürst", "Förscht", "Oberland", "hlfl-sprache", "§2.1 F10"),
  form("morgen", "morn", "Oberland", "srf-liechtensteinerisch", "§2.1 F11"),
  form("Boden", "Boda", "Oberland", "hlfl-sprache", "§2.1 F12"),
  form("Fahrrad", "Rad", "Liechtenstein", "srf-liechtensteinerisch", "§2.2 W4"),
  form("Gemeindepräsident", "Gemeindevorsteher", "Liechtenstein", "srf-liechtensteinerisch", "§2.2 W3"),
];

const target = (meaning: string): string => {
  const row = FORMS.find((f) => f.meaning === meaning);
  if (!row) throw new Error(`gsw-li: no sourced form for «${meaning}»`);
  return row.form;
};

export const LIECHTENSTEIN_GERMAN: VarietyPack = {
  tag: "gsw-LI",
  name: "Liechtenstein German",
  endonym: "Liechtensteinerisch",
  region: "Liechtenstein",

  bridges: [{ tag: "de", name: "Standard German", relation: "sibling" }],

  learner: {
    who: "An adult with Standard German who lives or works in Liechtenstein and wants to follow the Oberland dialect around them.",
    priority: ["listening", "speaking", "reading", "texting"],
    because: "As in the Zurich course: understanding comes first, and the reference is the one form taught (Oberland, Vaduz).",
  },

  /**
   * Standard German → the Oberland form, each a quoted example of a feature
   * the research names. The feature is the rule; the example is not a
   * licence to apply it to other words.
   */
  correspondences: [
    { bridge: "Kind", target: target("Kind"), rule: "initial k before a vowel stays an aspirated k, never Swiss ch- (HLFL «Sprache»; SRF)", cue: "Listen for k where a Zurich speaker says ch." },
    { bridge: "Milch", target: target("Milch"), rule: "i, u, ü lowered to e, o, ö on both sides of the Rhine (SRF)", cue: "Listen for e, o, ö where German has i, u, ü." },
    { bridge: "Stube", target: target("Stube"), rule: "the same lowering, and unstressed endings towards -a (SRF)", cue: "Listen for o and a final -a." },
    { bridge: "Staub", target: target("Staub"), rule: "old au becomes oo (SRF)", cue: "Listen for a long o where German has au." },
    { bridge: "Auge", target: target("Auge"), rule: "Middle High German ei, ou, öu become single vowels in the Rhine valley (HLFL «Sprache»)", cue: "Listen for one long vowel where German has a diphthong." },
    { bridge: "Stein", target: target("Stein"), rule: "Middle High German ei is aa in Schaan, the Oberland (German Wikipedia table)", cue: "Listen for a long a." },
    { bridge: "Blume", target: target("Blume"), rule: "ue before a nasal stays a diphthong in the Oberland (HLFL «Sprache»; German Wikipedia table)", cue: "Listen for ua." },
    { bridge: "Durst", target: target("Durst"), rule: "u before r and a consonant is lowered to o in the Oberland (HLFL «Sprache»)", cue: "Listen for o before r." },
    { bridge: "morgen", target: target("morgen"), rule: "the Oberland says it as Swiss German does (SRF)", cue: "The Unterland says it differently; the Oberland form is taught." },
    { bridge: "Boden", target: target("Boden"), rule: "open syllables lengthened only partly in the Oberland (HLFL «Sprache»)", cue: "A short vowel here." },
  ],

  /**
   * Forms a Swiss German model would write that the sources say Liechtenstein
   * does not. `foreign`: they belong to an identifiable other variety.
   */
  rules: [
    {
      match: /\bChind\b/giu,
      severity: "foreign",
      origin: "Swiss German",
      suggest: target("Kind"),
      reason: "Swiss German ch- for initial k; Liechtenstein keeps k (HLFL «Sprache»: «Kind vs. Chind»).",
      sources: ["hlfl-sprache", "srf-liechtensteinerisch"],
    },
    {
      match: /\bVelo\b/giu,
      severity: "foreign",
      origin: "Swiss German",
      suggest: target("Fahrrad"),
      reason: "Liechtenstein says Rad, as Vorarlberg does, not the Swiss Velo (SRF).",
      sources: ["srf-liechtensteinerisch"],
    },
    {
      match: /\bGemeindepräsident\w*/giu,
      severity: "foreign",
      origin: "Swiss German",
      suggest: target("Gemeindepräsident"),
      reason: "A Liechtenstein municipality is led by a Gemeindevorsteher, as in Vorarlberg (SRF).",
      sources: ["srf-liechtensteinerisch"],
    },
  ],

  orthography: {
    standardised: false,
    locale: "de-LI",
    convention: "The spellings of the sources (the German Wikipedia table writes Dieth-Schreibung)",
    note: "No standard spelling; a variant is not an error. Forms are written as the source that gives them writes them.",
  },

  speech: {
    // No platform ships a Liechtenstein voice; nothing is claimed for one.
    lang: "de-LI",
    voices: [],
    // The vowels the sources write, with Dieth's ò and è (Schtòò, Schtèi).
    vowels: "aeiouäöüòè",
    adjacentVowelsMerge: true,
    // None recorded in any source opened; none invented.
    fillers: [],
    grammarCode: null,
    bridgeGrammarCode: null,
  },

  capabilities: {
    // No recogniser for Liechtenstein's dialects was found (research §3.3, §8).
    recognition: { available: false, returnsSpokenVariety: false },
    tts: false,
    // One of the 51 Commons recordings was checked (CC0); the other 50 are
    // UNVERIFIED (research §3.3), so the claim waits.
    licensedAudio: false,
  },
};

/**
 * What the groundwork holds besides the pack: the reference, every form with
 * its source, and what the research could not confirm. `shipped` is false and
 * a test keeps it so until the owner decides otherwise.
 */
export const GSW_LI_GROUNDWORK = {
  area: "liechtensteinerisch",
  /** Where the taught form is from: the Oberland, recorded in Schaan. */
  reference: { region: "Oberland", town: "Vaduz", recordedIn: "Schaan" },
  /** Places whose forms are notes and never targets. */
  notes: ["Mauren", "Triesenberg"],
  forms: FORMS,
  /**
   * Claims the research could not confirm from an opened source. Used nowhere
   * until one is opened.
   */
  unverified: [
    "«Hoi» as the usual greeting (search snippets only; the blog URL returned 404)",
    "«gsi» for gewesen",
    "Käsknöpfle as a national dish",
    "the meanings of the Guggamusik band names",
    "the licences of 50 of the 51 Commons recordings",
    "whether CC BY 4.0 at REDE covers the scanned VALTS maps",
  ],
  shipped: false,
} as const;
