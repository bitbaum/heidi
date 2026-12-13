import type { LadderPack } from "../ladder.ts";

/**
 * French: the body, and the polite way to say each thing. The first ladder
 * pack in a second language, for the Swiss French course (`fr-ch` in
 * `lib/course/catalogue.ts`). The concept ids are the German packs' ids, so
 * the same page and the same question kinds serve it.
 *
 * Every form here was looked up in the French Wiktionary on 2026-12-13 and
 * its label is quoted in `locator`. A form whose entry could not be read (the
 * site refused too many requests: «chier», «vomir», «roter») is left out,
 * not guessed. Mapping French labels onto our steps:
 *   «populaire», «vulgaire» → coarse; «familier» → casual; «enfantin» → child;
 *   no label → neutral; «soutenu» → polite; «médecine» → medical.
 * «Populaire» is a social register more than a rudeness mark; the note on
 * «péter» says so instead of choosing silently.
 *
 * Not yet read by a native speaker from Romandie: Swiss usage can differ
 * from the dictionary's (which mostly describes France).
 */
export const FR_BODY: LadderPack = {
  id: "fr-body",
  variety: "fr",
  accessed: "2026-12-13",
  provenance: { nativeReviewed: false },
  ladders: [
    {
      id: "urinate",
      area: "body-functions",
      title: { en: "to pee", de: "Wasser lassen", fr: "uriner", it: "urinare", ru: "мочиться" },
      entries: [
        { form: "pisser", style: "coarse", kind: "verb", gloss: { en: "to piss", de: "pissen" }, source: "wiktionary-fr", locator: "pisser: [1] populaire, vulgaire", checked: true },
        { form: "faire pipi", style: "child", kind: "phrase", gloss: { en: "to go wee-wee", de: "Pipi machen" }, source: "wiktionary-fr", locator: "faire pipi: enfantin", checked: true },
        { form: "uriner", style: "neutral", kind: "verb", gloss: { en: "to urinate", de: "urinieren" }, source: "wiktionary-fr", locator: "uriner: [1] (no label)", checked: true },
      ],
    },
    {
      id: "defecate",
      area: "body-functions",
      title: { en: "to poop", de: "Stuhlgang haben", fr: "aller à la selle", it: "defecare", ru: "ходить в туалет по-большому" },
      entries: [
        { form: "faire caca", style: "child", kind: "phrase", gloss: { en: "to go poo-poo", de: "Kaka machen" }, source: "wiktionary-fr", locator: "faire caca: enfantin", checked: true },
        { form: "aller à la selle", style: "polite", kind: "phrase", gloss: { en: "to have a bowel movement", de: "Stuhlgang haben" }, source: "wiktionary-fr", locator: "aller à la selle: soutenu", checked: true },
      ],
    },
    {
      id: "fart",
      area: "body-functions",
      title: { en: "to fart", de: "einen Wind lassen", fr: "avoir des gaz", it: "scoreggiare", ru: "пукать" },
      entries: [
        {
          form: "péter",
          style: "coarse",
          kind: "verb",
          gloss: { en: "to fart", de: "furzen" },
          note: { en: "The dictionary labels it «populaire»: everyday among friends, not for a doctor." },
          source: "wiktionary-fr",
          locator: "péter: [1] intransitif, populaire",
          checked: true,
        },
        { form: "avoir des gaz", style: "neutral", kind: "phrase", gloss: { en: "to have wind", de: "Blähungen haben" }, source: "wiktionary-fr", locator: "avoir des gaz: (no label)", checked: true },
        { form: "flatulence", style: "medical", kind: "noun", gloss: { en: "flatulence", de: "Flatulenz" }, source: "wiktionary-fr", locator: "flatulence: lexique médecine", checked: true },
      ],
    },
    {
      id: "die",
      area: "end-of-life",
      title: { en: "to die", de: "sterben", fr: "mourir", it: "morire", ru: "умирать" },
      entries: [
        { form: "crever", style: "casual", kind: "verb", gloss: { en: "to croak", de: "abkratzen" }, source: "wiktionary-fr", locator: "crever: Sens mourir, familier", checked: true },
        { form: "mourir", style: "neutral", kind: "verb", gloss: { en: "to die", de: "sterben" }, source: "wiktionary-fr", locator: "mourir: [1] (no label)", checked: true },
        { form: "décéder", style: "polite", kind: "verb", gloss: { en: "to pass away", de: "versterben" }, source: "wiktionary-fr", locator: "décéder: administration, soutenu", checked: true },
      ],
    },
  ],
};
