import type { LadderPack } from "../ladder.ts";

/**
 * Standard German for health and care, beyond the body verbs: symptoms,
 * conditions, and death — the words a nurse, a carer or a patient needs in
 * the right register.
 *
 * Owner, 2026-12-13: "go really deep on everything healthcare related …
 * different words, different phrases". A ladder is here only where the
 * German Wiktionary was opened and names the rungs (its labels
 * «umgangssprachlich», «gehoben», «verhüllend», «derb», «Medizin»); a form
 * whose entry could not be opened stays `checked: false` and is not asked.
 *
 * WHY DEATH IS HERE. In a care home the word matters more than anywhere:
 * «abkratzen» from a colleague, «verstorben» to the family. The ladder is
 * the difference between those two sentences.
 *
 * No diagnosis, no dosage, no clinical advice, as in the situation packs:
 * this is the language around the care, not the care.
 */
export const DE_HEALTH: LadderPack = {
  id: "de-health",
  variety: "de",
  accessed: "2026-12-13",
  provenance: { nativeReviewed: false },
  ladders: [
    {
      id: "headache",
      area: "symptoms",
      title: { en: "a headache", de: "Kopfschmerzen", fr: "le mal de tête", it: "il mal di testa", ru: "головная боль" },
      entries: [
        {
          form: "Kopfweh haben",
          style: "casual",
          kind: "phrase",
          gloss: { en: "to have a headache (everyday)" },
          note: { en: "Very common in Switzerland and in the south; the dictionary marks it «umgangssprachlich»." },
          source: "wiktionary-de",
          locator: "Kopfweh: [1] umgangssprachlich",
          checked: true,
        },
        {
          form: "Kopfschmerzen haben",
          style: "neutral",
          kind: "phrase",
          gloss: { en: "to have a headache" },
          example: { target: "Ich habe seit gestern starke Kopfschmerzen.", gloss: { en: "I've had a bad headache since yesterday." } },
          source: "wiktionary-de",
          locator: "Kopfweh: Synonyme: Kopfschmerz; medizinisch: Kephalalgie",
          checked: true,
        },
      ],
    },
    {
      id: "diarrhea",
      area: "symptoms",
      title: { en: "diarrhea", de: "Durchfall", fr: "la diarrhée", it: "la diarrea", ru: "диарея" },
      entries: [
        {
          form: "Durchfall haben",
          style: "neutral",
          kind: "phrase",
          gloss: { en: "to have diarrhea" },
          example: { target: "Ich habe seit zwei Tagen Durchfall.", gloss: { en: "I've had diarrhea for two days." } },
          source: "wiktionary-de",
          locator: "Durchfall: [1]",
          checked: true,
        },
        {
          form: "Diarrhö",
          style: "medical",
          kind: "noun",
          gloss: { en: "diarrhoea (on a report or a form)" },
          note: { en: "You read it; you rarely say it. Also spelled «Diarrhoe»." },
          source: "wiktionary-de",
          locator: "Diarrhö: [1] Medizin: Durchfall",
          checked: true,
        },
      ],
    },
    {
      id: "die",
      area: "end-of-life",
      title: { en: "to die", de: "sterben", fr: "mourir", it: "morire", ru: "умереть" },
      entries: [
        {
          form: "abkratzen",
          style: "coarse",
          kind: "verb",
          gloss: { en: "to croak, to kick the bucket" },
          note: { en: "«derb». Never about a resident, a patient or anyone's relative." },
          source: "wiktionary-de",
          locator: "abkratzen: [2] derb: sein Leben verlieren",
          checked: true,
        },
        {
          form: "sterben",
          style: "neutral",
          kind: "verb",
          gloss: { en: "to die" },
          source: "wiktionary-de",
          locator: "sterben: [1] von Lebewesen: aufhören zu leben",
          checked: true,
        },
        {
          form: "versterben",
          style: "polite",
          kind: "verb",
          gloss: { en: "to pass away" },
          example: { target: "Ihre Mutter ist heute Nacht verstorben.", gloss: { en: "Your mother passed away during the night." } },
          note: { en: "«gehoben»: what you say to the family, and what notices and reports write." },
          source: "wiktionary-de",
          locator: "versterben: [1] gehoben",
          checked: true,
        },
        {
          form: "entschlafen",
          style: "euphemism",
          kind: "verb",
          gloss: { en: "to pass away peacefully (in one's sleep)" },
          note: { en: "«gehoben, verhüllend»: gentle and formal, mostly written in death notices." },
          source: "wiktionary-de",
          locator: "entschlafen: [1] gehoben, verhüllend: sanft sterben, im Schlaf sterben",
          checked: true,
        },
      ],
    },
    {
      id: "pregnant",
      area: "conditions",
      title: { en: "pregnant", de: "schwanger", fr: "enceinte", it: "incinta", ru: "беременная" },
      entries: [
        {
          form: "schwanger sein",
          style: "neutral",
          kind: "phrase",
          gloss: { en: "to be pregnant" },
          example: { target: "Sind Sie schwanger?", gloss: { en: "Are you pregnant?" } },
          note: { en: "Asked plainly at the doctor's, before an X-ray and before many medicines." },
          source: "wiktionary-de",
          locator: "schwanger: [1]",
          checked: true,
        },
        {
          form: "in anderen Umständen sein",
          style: "euphemism",
          kind: "phrase",
          gloss: { en: "to be expecting" },
          source: "wiktionary-de",
          locator: "schwanger, Synonyme: «verhüllend: in anderen Umständen»",
          checked: true,
        },
      ],
    },
  ],
};
