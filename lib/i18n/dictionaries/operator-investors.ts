import type { Interest } from "../../config/investors.ts";
import { brand } from "../../config/brand.ts";
import { adminLang, type AdminLang } from "../admin-lang.ts";
import { ru } from "./operator-investors.ru.ts";

/** `/manage/investors`: sending the presentation, and what goes with it. */
type Words = {
  ready: (name: string) => string;
  readyLead: string;
  message: (name: string, url: string, from: string | null) => string;
  subject: string;
  email: string;
  look: string;
  sendTitle: string;
  sendLead: string;
  who: string;
  whoHint: string;
  interest: string;
  interests: Record<Interest, string>;
  lasts: string;
  days: (n: number) => string;
  never: string;
  failed: string;
  make: string;
  wordsThere: string;
  wordsMissing: string;
  sentTitle: string;
  unreadable: string;
  none: string;
  opened: (n: number, last: string) => string;
  unopened: string;
  until: (date: string) => string;
  closed: string;
  expired: string;
  again: string;
  close: string;
  wordsTitle: string;
  wordsLead: string;
  about: string;
  aboutHint: string;
  ask: string;
  askHint: string;
  save: string;
  saved: string;
  papersTitle: string;
  papersLead: string;
  papers: Record<"presentation" | "numbers", { title: string; body: string }>;
  feed: { title: string; body: string };
};

/** The message is English in every language: so is the presentation it leads to. */
const message: Words["message"] = (name, url, from) =>
  `Hi ${name}, here is the presentation of ${brand.name}. It opens in the browser, no sign-in needed:\n${url}${from ? `\n\n${from}` : ""}`;
const subject = `${brand.name}: the presentation`;

const de: Words = {
  ready: (name) => `Der Link für ${name} ist bereit`,
  readyLead: "Kopiere die Nachricht, oder sende sie direkt. Wer den Link öffnet, sieht die Präsentation sofort, ohne Passwort und ohne Konto.",
  message,
  subject,
  email: "E-Mail",
  look: "Ansehen, wie sie es sehen",
  sendTitle: "Präsentation senden",
  sendLead: "Name eintippen, Link erstellen, senden. Die Präsentation ist auf Englisch und holt ihre Zahlen aus dem Produkt.",
  who: "Für wen?",
  whoHint: "Der Name steht auf der ersten Seite der Präsentation.",
  interest: "Worum geht es?",
  interests: { both: "Investieren oder kaufen", invest: "Investieren", buy: "Kaufen" },
  lasts: "Wie lange gilt der Link?",
  days: (n) => `${n} Tage`,
  never: "bis du ihn schliesst",
  failed: "Es fehlt ein Name.",
  make: "Link erstellen",
  wordsThere: "Dein Text darin",
  wordsMissing: "Noch leer: wer du bist und was du suchst",
  sentTitle: "Wer einen Link hat",
  unreadable: "Die Links liessen sich gerade nicht lesen. Lade die Seite noch einmal.",
  none: "Noch niemand.",
  opened: (n, last) => `${n}-mal geöffnet, zuletzt ${last}`,
  unopened: "noch nicht geöffnet",
  until: (d) => `gültig bis ${d}`,
  closed: "geschlossen",
  expired: "abgelaufen",
  again: "Nochmals senden",
  close: "Link schliessen",
  wordsTitle: "Dein Teil der Präsentation",
  wordsLead: "Zwei Dinge kannst nur du schreiben. Was leer bleibt, kommt in der Präsentation nicht vor. Am besten auf Englisch.",
  about: "Wer dahintersteht",
  aboutHint: "Zwei, drei Sätze: wer du bist, was du vorher gebaut hast, warum gerade du.",
  ask: "Was du suchst",
  askHint: "Zum Beispiel ein Betrag und wofür, oder unter welchen Bedingungen du verkaufen würdest. Alle mit einem Link lesen das.",
  save: "Speichern",
  saved: "Gespeichert. Steht ab sofort in der Präsentation.",
  papersTitle: "Selbst ansehen",
  papersLead: "Beide Seiten stehen auf dieser Website. Wer einen Link von dir hat, sieht beide.",
  papers: {
    presentation: { title: "Die Präsentation", body: "Am Computer auch als Folien im Vollbild («Show as slides»), oder als PDF zum Weiterleiten." },
    numbers: { title: "Die Zahlen", body: "Was von einem Abo übrig bleibt, was eine Person kostet, und 24 Monate zum Durchrechnen." },
  },
  feed: { title: "Kennzahlen für fremde Programme", body: "Technisch: ein Schlüssel, mit dem die Software einer Bank oder eines Fonds die Kennzahlen abruft. Für eine Person brauchst du ihn nicht." },
};

const en: Words = {
  ready: (name) => `The link for ${name} is ready`,
  readyLead: "Copy the message, or send it from here. Whoever opens the link sees the presentation at once, with no password and no account.",
  message,
  subject,
  email: "Email",
  look: "See what they see",
  sendTitle: "Send the presentation",
  sendLead: "Type a name, make the link, send it. The presentation is in English and takes its figures from the product.",
  who: "Who is it for?",
  whoHint: "The name stands on the first page of the presentation.",
  interest: "What is it about?",
  interests: { both: "Investing or buying", invest: "Investing", buy: "Buying" },
  lasts: "How long should the link work?",
  days: (n) => `${n} days`,
  never: "until you close it",
  failed: "A name is missing.",
  make: "Make the link",
  wordsThere: "Your words in it",
  wordsMissing: "Still empty: who you are and what you are looking for",
  sentTitle: "Who has a link",
  unreadable: "The links could not be read just now. Load the page again.",
  none: "Nobody yet.",
  opened: (n, last) => `opened ${n === 1 ? "once" : `${n} times`}, last on ${last}`,
  unopened: "not opened yet",
  until: (d) => `works until ${d}`,
  closed: "closed",
  expired: "run out",
  again: "Send again",
  close: "Close the link",
  wordsTitle: "Your part of the presentation",
  wordsLead: "Two things only you can write. Whatever stays empty is left out of the presentation. Best in English.",
  about: "Who is behind it",
  aboutHint: "Two or three sentences: who you are, what you built before, why you.",
  ask: "What you are looking for",
  askHint: "For example an amount and what it is for, or the terms on which you would sell. Everybody with a link reads this.",
  save: "Save",
  saved: "Saved. It is in the presentation from now on.",
  papersTitle: "Look at it yourself",
  papersLead: "Both pages are on this website. Whoever has a link from you sees both.",
  papers: {
    presentation: { title: "The presentation", body: "On a computer also as full-screen slides («Show as slides»), or as a PDF to pass on." },
    numbers: { title: "The numbers", body: "What is left of a subscription, what one person costs, and 24 months to play through." },
  },
  feed: { title: "Figures for other people’s software", body: "Technical: a key with which a bank’s or a fund’s software reads the figures. You do not need it for a person." },
};

export type InvestorWords = Words;
export const INVESTOR_WORDS: Readonly<Record<AdminLang, Words>> = { de, en, ru: { ...ru, message, subject } };
export const investorWords = (locale: string): Words => INVESTOR_WORDS[adminLang(locale)];
