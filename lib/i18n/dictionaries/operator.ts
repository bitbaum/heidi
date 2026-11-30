import { mailLanguage } from "../../auth/mail-copy.ts";
import { DEFAULT_LOCALE, type Locale } from "../locales.ts";

/**
 * The back office's words, German and English. German for a reader of the
 * German or the dialect site, English for everybody else until the other
 * catalogues exist. Plain words: nothing a person who runs a product but does
 * not build it would have to look up.
 */
const de = {
  eyebrow: "Heidi verwalten",
  screens: { "": "Übersicht", inbox: "Anfragen", people: "Team", health: "Zustand", money: "Geld", quality: "Qualität" },
  leads: {
    "": "Was heute auf dich wartet, schon vorbereitet. Darunter, wie es läuft.",
    inbox: "Was Organisationen geschrieben haben. Die Antwort ist vorbereitet: lesen, anpassen, senden.",
    health: "Ob alles funktioniert.",
  },
  welcome: "Du bist drin. Zurück hierher kommst du über «Verwalten» im Kontomenü: der runde Knopf oben rechts.",
  prepared: "Für dich vorbereitet",
  nothing: "Nichts wartet auf dich.",
  nothingAct: "Jemanden einladen, der die Sätze gegenliest",
  more: "Alle {n} ansehen",
  sevenDays: "Letzte 7 Tage",
  before: "davor {n}",
  trends: { visitors: "Besuche auf der Startseite", chatted: "Menschen, die Heidi gefragt haben", accounts: "Neue Konten", requests: "Anfragen von Organisationen" },
  draft: "Vorbereiteter Text",
  act: {
    request: (org: string) => `${org} hat einen Pilot angefragt.`,
    requestDetail: "Die Antwort ist geschrieben. Lies sie durch und sende sie.",
    requestDo: "Antwort ansehen und senden",
    noReaders: "Noch niemand, der mit dem Dialekt aufgewachsen ist, hat die Sätze gegengelesen.",
    noReadersDetail: "Eine Nachricht für Freunde und Familie ist vorbereitet.",
    noReadersDo: "Nachricht ansehen",
    disputed: (n: number) => (n === 1 ? "Bei 1 Satz sagen Leute von hier: so sagt man das nicht." : `Bei ${n} Sätzen sagen Leute von hier: so sagt man das nicht.`),
    disputedDo: "Sätze ansehen",
    noTest: "Noch nie gemessen: Versteht Heidi, was Leute schreiben?",
    noTestDetail: "Zehn echte Sätze, etwa vier Minuten. Das Ergebnis kannst du Interessierten zeigen.",
    noTestDo: "Test starten",
    mail: "Heidi kann keine E-Mails senden.",
    mailDetail: "Anmeldelinks, Erinnerungen und deine Antworten kommen nicht an.",
    database: "Der Website fehlt etwas, das sie braucht.",
    healthDo: "Ansehen",
    alone: "Nur du kannst Heidi verwalten.",
    aloneDetail: "Lade eine zweite Person ein, damit der Zugang nie verloren geht.",
    aloneDo: "Jemanden einladen",
  },
  inbox: {
    none: "Noch keine Anfrage. Sie kommen über das Formular auf den Seiten für Organisationen.",
    open: "Offen",
    done: "Erledigt",
    people: (n: string) => `${n} Personen`,
    replyTo: (address: string) => `Antwort an ${address}`,
    send: "Antwort senden",
    sent: (date: string) => `Beantwortet am ${date}`,
    markDone: "Ohne Antwort erledigen",
    reopen: "Wieder öffnen",
    yourReply: "Deine Antwort",
    sendFailed: "Die Antwort konnte nicht gesendet werden. Unter «Zustand» siehst du, ob E-Mail funktioniert.",
    justSent: "Gesendet. Die Anfrage ist erledigt.",
  },
  health: {
    good: "Alles funktioniert.",
    bad: (n: number) => (n === 1 ? "1 Sache funktioniert nicht." : `${n} Sachen funktionieren nicht.`),
    rows: {
      site: ["Website", "Erreichbar", "Nicht erreichbar"],
      database: ["Gespeicherte Daten", "Alles da", "Es fehlt etwas: Konten oder Fortschritt können betroffen sein"],
      mail: ["E-Mail", "Wird gesendet", "Wird nicht gesendet: Anmeldelinks und Antworten kommen nicht an"],
      chat: ["Chat", "Antwortet", "Hat zuletzt nicht immer geantwortet"],
    },
    freeModels: "Der Chat läuft mit einem kostenlosen Kontingent. An einem Tag mit vielen Fragen kann es aufgebraucht sein; dann antwortet er bis zum nächsten Tag langsamer oder gar nicht.",
    support: "Angaben für den Support",
    version: "Version",
    errors: "Letzte Fehler",
    noErrors: "Keine aufgezeichnet.",
    models: "Was der Modell-Anbieter meldet →",
  },
};

type Words = typeof de;

const en: Words = {
  eyebrow: "Manage Heidi",
  screens: { "": "Overview", inbox: "Requests", people: "Team", health: "Health", money: "Money", quality: "Quality" },
  leads: {
    "": "What is waiting for you today, already prepared. Below it, how things are going.",
    inbox: "What organisations wrote. The reply is prepared: read it, adjust it, send it.",
    health: "Whether everything works.",
  },
  welcome: "You are in. The way back here is «Manage» in the account menu: the round button at the top right.",
  prepared: "Prepared for you",
  nothing: "Nothing is waiting for you.",
  nothingAct: "Invite somebody to check the lines",
  more: "See all {n}",
  sevenDays: "Last 7 days",
  before: "before that {n}",
  trends: { visitors: "Visits to the home page", chatted: "People who asked Heidi", accounts: "New accounts", requests: "Requests from organisations" },
  draft: "Prepared text",
  act: {
    request: (org: string) => `${org} asked for a pilot.`,
    requestDetail: "The reply is written. Read it through and send it.",
    requestDo: "See the reply and send it",
    noReaders: "Nobody who grew up with the dialect has checked the lines yet.",
    noReadersDetail: "A message for friends and family is prepared.",
    noReadersDo: "See the message",
    disputed: (n: number) => (n === 1 ? "For 1 line, people from here say: we would not say it like that." : `For ${n} lines, people from here say: we would not say it like that.`),
    disputedDo: "See the lines",
    noTest: "Never measured: does Heidi understand what people write?",
    noTestDetail: "Ten real lines, about four minutes. You can show the result to anybody interested.",
    noTestDo: "Start the test",
    mail: "Heidi cannot send email.",
    mailDetail: "Sign-in links, reminders and your replies do not arrive.",
    database: "The site is missing something it needs.",
    healthDo: "Look",
    alone: "Only you can manage Heidi.",
    aloneDetail: "Invite a second person, so access is never lost.",
    aloneDo: "Invite somebody",
  },
  inbox: {
    none: "No request yet. They come in through the form on the pages for organisations.",
    open: "Open",
    done: "Done",
    people: (n: string) => `${n} people`,
    replyTo: (address: string) => `Reply to ${address}`,
    send: "Send the reply",
    sent: (date: string) => `Answered on ${date}`,
    markDone: "Done without a reply",
    reopen: "Open again",
    yourReply: "Your reply",
    sendFailed: "The reply could not be sent. «Health» shows whether email works.",
    justSent: "Sent. The request is done.",
  },
  health: {
    good: "Everything works.",
    bad: (n: number) => (n === 1 ? "1 thing is not working." : `${n} things are not working.`),
    rows: {
      site: ["Website", "Reachable", "Not reachable"],
      database: ["Stored data", "All there", "Something is missing: accounts or progress may be affected"],
      mail: ["Email", "Being sent", "Not being sent: sign-in links and replies do not arrive"],
      chat: ["Chat", "Answering", "Did not always answer lately"],
    },
    freeModels: "The chat runs on a free allowance. On a day with many questions it can be used up; until the next day it then answers slowly or not at all.",
    support: "Details for support",
    version: "Version",
    errors: "Recent errors",
    noErrors: "None recorded.",
    models: "What the model provider reports →",
  },
};

/** The reply to a pilot request (`operator/drafts.ts`), in the two languages requests come in. */
export const REPLY_DRAFT = {
  de: {
    team: (n: string) => ` (${n} Personen)`,
    subject: (org: string) => `Ihr Pilot mit Heidi: ${org}`,
    lines: (name: string, org: string, team: string, from: string) => [
      `Guten Tag ${name}`,
      "",
      `Vielen Dank für Ihre Anfrage für ${org}. Gern richten wir einen Pilot für Ihr Team ein${team}.`,
      "",
      "So läuft er ab: Sie erhalten einen Link, mit dem Ihre Mitarbeitenden auf dem eigenen Handy beginnen, ohne etwas zu installieren. Sie wählen die Situationen aus dem Alltag Ihres Hauses, und jede Person erhält für jede abgeschlossene Situation eine Bestätigung.",
      "",
      "Wann passt Ihnen diese oder nächste Woche ein Gespräch von zwanzig Minuten? Antworten Sie einfach auf diese Mail.",
      "",
      "Freundliche Grüsse",
      from,
    ],
  },
  en: {
    team: (n: string) => ` (${n} people)`,
    subject: (org: string) => `Your pilot with Heidi: ${org}`,
    lines: (name: string, org: string, team: string, from: string) => [
      `Dear ${name}`,
      "",
      `Thank you for your request for ${org}. We would be glad to set up a pilot for your team${team}.`,
      "",
      "This is how it works: you get a link your staff open on their own phones, with nothing to install. You choose the situations from your house's daily routine, and each person gets a certificate for every situation they finish.",
      "",
      "When would a twenty-minute call suit you this week or next? Just reply to this mail.",
      "",
      "Kind regards",
      from,
    ],
  },
} as const;

export type OperatorWords = Words;
/** The language the words are in, for `lang`. */
export const wordsLocale = (locale: string): "de" | "en" => (mailLanguage(locale as Locale) === DEFAULT_LOCALE ? "de" : "en");
export const operatorWords = (locale: string): Words => (wordsLocale(locale) === "de" ? de : en);
