import type { AdminLang } from "../admin-lang.ts";
import { ru } from "./digest.ru.ts";
import { operatorWords, wordsLocale } from "./operator.ts";

/**
 * The weekly mail to admins (`lib/mail/digest-mail.ts`) and the page that
 * turns it off, in the back office's languages (Russian: `digest.ru.ts`). Only
 * what the back office's own words (`operator.ts`) do not already say: the
 * section titles, the labels of the four numbers and «davor {n}» are read
 * from there, so the mail and the Overview cannot drift apart.
 */
const de = {
  subject: "Heidi diese Woche",
  heading: "Heidi diese Woche",
  preheader: (n: number) => (n === 0 ? "Nichts wartet auf dich. Dazu die Zahlen der letzten sieben Tage." : n === 1 ? "1 Sache ist für dich vorbereitet." : `${n} Sachen sind für dich vorbereitet.`),
  more: (n: number) => (n === 1 ? "und 1 weitere" : `und ${n} weitere`),
  button: "Heidi verwalten",
  reason: "Du bekommst diese Mail einmal pro Woche, am Montagmorgen, weil du Heidi verwaltest.",
  unsubscribe: "Wochenmail abbestellen",
  page: {
    title: "Wochenmail beenden",
    body: "Mit einem Tipp hört die wöchentliche Mail auf. An deinem Zugang ändert sich nichts.",
    button: "Nicht mehr senden",
    doneTitle: "Erledigt",
    doneBody: "Du bekommst die wöchentliche Mail nicht mehr.",
  },
};

type Words = typeof de;

const en: Words = {
  subject: "Heidi this week",
  heading: "Heidi this week",
  preheader: (n: number) => (n === 0 ? "Nothing is waiting for you. With it, the numbers of the last seven days." : n === 1 ? "1 thing is prepared for you." : `${n} things are prepared for you.`),
  more: (n: number) => (n === 1 ? "and 1 more" : `and ${n} more`),
  button: "Manage Heidi",
  reason: "You get this mail once a week, on Monday morning, because you manage Heidi.",
  unsubscribe: "Stop the weekly mail",
  page: {
    title: "Stop the weekly mail",
    body: "One tap and the weekly mail stops. Nothing about your access changes.",
    button: "Stop sending it",
    doneTitle: "Done",
    doneBody: "You no longer get the weekly mail.",
  },
};

export type DigestWords = Words;
export const DIGEST_WORDS: Readonly<Record<AdminLang, Words>> = { de, en, ru };
export const digestWords = (locale: string): Words => DIGEST_WORDS[wordsLocale(locale)];
/** Both catalogues a digest is written from, for one reader. */
export const digestCopy = (locale: string) => ({ lang: wordsLocale(locale), words: digestWords(locale), operator: operatorWords(locale) });
