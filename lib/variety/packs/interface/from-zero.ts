import type { CourseInterface, InterfaceWords } from "../../../i18n/course-interface.ts";
import { overlay } from "../../../i18n/course-interface.ts";
import { LOCALES, type Locale } from "../../../i18n/locales.ts";

/**
 * What every course entered from zero and glossed in English says
 * differently from the Zurich course, whatever the language (Swiss French,
 * Swiss Italian, Romansh):
 *
 *   - the meaning under a heard line is English, not German («In German»
 *     stood over «Hi, you must be Ana!»);
 *   - saying a line aloud has no mark, and the reason given was dialect's;
 *   - recognition writes the language spoken, not Standard German;
 *   - the footer and the landing page name the course, not Swiss German.
 *
 * `{variety}` and its forms are the course's name (`course-words.ts`).
 * French needs the article in front of the name and so is the course's own
 * (`french` below): «le français de Suisse romande», «l’italien de Suisse».
 */
const SHARED: Readonly<Record<Exclude<Locale, "fr">, InterfaceWords>> = {
  en: {
    footer: { tagline: "Understand {variety}, then take part." },
    home: { headline: "Understand {variety}. Then write like someone from here.", eyebrow: "{Variety} · from your first word" },
    situationRun: {
      follow: { german: "In English" },
      turn: {
        speakNote: "You then hear yourself and see the line {varietyIn}. There is no mark.",
        understoodNote: "Sends this one recording to be written down; it is not kept.",
      },
    },
  },
  de: {
    footer: { tagline: "{Variety} verstehen, und dann mitreden." },
    home: { headline: "{Variety} verstehen. Dann schreiben wie jemand von hier.", eyebrow: "{Variety} · ab dem ersten Wort" },
    situationRun: {
      follow: { german: "Auf Englisch" },
      turn: {
        speakNote: "Du hörst dich danach selbst an und siehst den Satz {varietyIn}. Eine Note gibt es nicht.",
        understoodNote: "Schickt diese eine Aufnahme zum Mitschreiben; gespeichert wird sie nicht.",
      },
    },
  },
  gsw: {
    footer: { tagline: "{Variety} verstaa, und dänn mitrede." },
    home: { headline: "{Variety} verstaa. Dänn schriibe wie öpper vo do.", eyebrow: "{Variety} · ab em erschte Wort" },
    situationRun: {
      follow: { german: "Uf Änglisch" },
      turn: {
        speakNote: "Du losisch dich nachher sälber aa und gsehsch de Satz {varietyIn}. E Note gits nöd.",
        understoodNote: "Schickt die eint Uufnahm zum Mitschriibe; gspeicheret wird si nöd.",
      },
    },
  },
  it: {
    footer: { tagline: "Capire {theVariety}, e poi partecipare." },
    home: { headline: "Capire {theVariety}. E poi scrivere come chi è di qui.", eyebrow: "{Variety} · dalla prima parola" },
    situationRun: {
      follow: { german: "In inglese" },
      turn: {
        speakNote: "Poi ti riascolti e vedi la frase {varietyIn}. Non c'è un voto.",
        understoodNote: "Invia questa sola registrazione per essere trascritta; non viene conservata.",
      },
    },
  },
  rm: {
    footer: { tagline: "Chapir il {variety}, e lura far part." },
    home: { headline: "Chapir il {variety}. E lura scriver sco insatgi da qua.", eyebrow: "{Variety} · dal emprim pled" },
    situationRun: {
      follow: { german: "Per englais" },
      turn: {
        speakNote: "Suenter taidlas ti tatez e vesas la frasa {varietyIn}. I na dat nagina nota.",
        understoodNote: "Trametta be questa registraziun per la transcriver; ella na vegn betg conservada.",
      },
    },
  },
  ru: {
    footer: { tagline: "Понимать {variety} — и начать участвовать." },
    home: { headline: "Понимать {variety}. А потом писать как местные.", eyebrow: "{Variety} · с первого слова" },
    situationRun: {
      follow: { german: "По-английски" },
      turn: {
        speakNote: "Потом ты слушаешь себя и видишь фразу {varietyIn}. Оценки нет.",
        understoodNote: "Отправляет эту одну запись на расшифровку; она не сохраняется.",
      },
    },
  },
};

/** The French sentences, with the course's name and its article written out. */
export type FrenchNames = { tagline: string; headline: string; eyebrow: string };

const french = (names: FrenchNames): InterfaceWords => ({
  footer: { tagline: names.tagline },
  home: { headline: names.headline, eyebrow: names.eyebrow },
  situationRun: {
    follow: { german: "En anglais" },
    turn: {
      speakNote: "Tu t'écoutes ensuite et tu vois la phrase {varietyIn}. Il n'y a pas de note.",
      understoodNote: "Envoie ce seul enregistrement pour être transcrit ; il n'est pas conservé.",
    },
  },
});

/** A course from zero: the shared replacements, its French, and its own words over both. */
export function fromZero(names: FrenchNames, own: CourseInterface): CourseInterface {
  const out: Partial<Record<Locale, InterfaceWords>> = {};
  for (const locale of LOCALES) out[locale] = overlay(locale === "fr" ? french(names) : SHARED[locale], own[locale]);
  return out;
}
