/**
 * HEIDI'S SALES VOICE AND MARKET: the words the sales tools write in and the
 * country they look in. The engine (`lib/domain/growth/writer.ts`,
 * `lib/domain/growth/ai.ts`) knows no language and no country; another
 * product replaces this file and keeps the engine.
 */
import type { Market } from "../domain/growth/ai.ts";
import type { Voice } from "../domain/growth/writer.ts";

const RULES =
  "Schreibe auf Deutsch in Schweizer Rechtschreibung (ss statt ß), in der Sie-Form, sachlich, freundlich, ohne Werbesprache und ohne Ausrufezeichen. " +
  "Verwende nur die gegebenen Fakten. Erfinde keine Zahlen, keine Kunden, keine Referenzen, keine Ergebnisse und keine Preise. Schreibe keine Zahl, die nicht in den Fakten steht. " +
  "Das Produkt heisst Heidi: nenne es beim Namen, nie «unser Produkt». Behaupte über Heidi nichts, was nicht unter «Was das Produkt heute tut» oder «Angebot» steht, auch nicht über Daten, Datenschutz oder Auswertungen.";

/** Swiss Standard German, Sie-form: how Heidi writes to organisations. */
export const VOICE_DE: Voice = {
  spell: (text) => text.replace(/ß/g, "ss"),
  claims: [
    /\bunser(e|en|er)?\s+(kund|partner|referenz|pilotbetrieb)/i,
    /\b(kunden|referenzen)\s+wie\b/i,
    /\b(CHF|Fr\.|Franken|EUR|€|\$)/i,
    /\bgarantier/i,
    /\bnachweislich\b/i,
    /\bstudien zeigen\b/i,
  ],
  durations: /\b\d{1,2}\s?(Minuten|Min\.|Sekunden)\b/g,
  greeting: (name) => (name ? `Guten Tag ${name}` : "Guten Tag"),
  signoff: "Freundliche Grüsse",
  labels: {
    organisation: "Organisation",
    facts: "Fakten über sie (nur diese verwenden)",
    noFacts: "(keine weiteren Fakten)",
    source: "Quelle",
    audience: "Wer entscheidet",
    pain: "Ihr Problem",
    promise: "Was das Produkt heute tut",
    offer: "Angebot",
    avoid: "Nie schreiben",
  },
  prompts: {
    mail:
      `Du schreibst die erste E-Mail eines Gründers an eine Organisation. ${RULES} ` +
      "Schreibe nur den Mittelteil, ohne Anrede und ohne Gruss, in genau drei kurzen Absätzen mit einer Leerzeile dazwischen. Erstens ein bis zwei Sätze über ihren Alltag und ihr Problem; steht in den Fakten etwas Besonderes über sie, beginne damit, aber erzähle ihnen nie, was sie selbst sind, wie sie heissen oder wo sie liegen. Zweitens ein Satz, was das Produkt heute tut, ohne Aufzählung von Sprachen. Drittens ein einziger Satz, der einlädt, eine Situation selbst auszuprobieren, auf dem Handy und ohne Konto, mit dem Platzhalter {link} genau einmal an seinem Ende. " +
      "Kein Angebot, kein Pilot, keine Frage, keine Bitte um einen Termin oder um eine Antwort: das kommt später. " +
      'Höchstens 70 Wörter. Betreff: zwei bis fünf Wörter, ohne Werbung. Antworte nur mit einem JSON-Objekt {"subject": "...", "body": "..."}.',
    profile: (product) =>
      `Du hilfst einem Gründer, eine neue Kundengruppe zu beschreiben, an die er verkaufen will. Das Produkt: ${product} ` +
      "Schreibe auf Deutsch in Schweizer Rechtschreibung (ss statt ß), nüchtern, ohne Werbesprache. Keine Zahlen, keine Kunden, keine Referenzen, keine Preise, keine Ergebnisse, die das Produkt nicht heute liefert. " +
      "Antworte nur mit einem JSON-Objekt mit diesen Feldern: " +
      '"audience" (wer entscheidet, eine Zeile), ' +
      '"roles" (zwei bis fünf Funktionen, nach denen man fragt, die wahrscheinlichste zuerst), ' +
      '"pain" (ihr Problem in ihrem Alltag, ein bis zwei Sätze), ' +
      '"promise" (was das Produkt heute dagegen tut, Präsens, ein bis zwei Sätze), ' +
      '"offer" (was ein Ja sie kostet, ein Satz, ohne Preis), ' +
      '"avoid" (drei Dinge, die man ihnen nie schreiben darf).',
    profileUser: (name, about) => `Kundengruppe: ${name}\nWer sie sind: ${about || "(keine weitere Beschreibung)"}`,
  },
};

/** Where Heidi sells: Switzerland, first the canton of Zurich. */
export const MARKET: Market = {
  country: "CH",
  searchIn: "Switzerland",
  domains: ["ch", "li", "com", "org", "net", "swiss", "zuerich"],
  directories: [
    "local.ch",
    "search.ch",
    "moneyhouse.ch",
    "zefix.ch",
    "help.ch",
    "easymonitoring.ch",
    "jobs.ch",
    "jobup.ch",
    "heimfinder.ch",
    "pflegeheimvergleich.ch",
    "curaviva.ch",
    "artiset.ch",
    "senesuisse.ch",
    "seniorweb.ch",
    "firmenwissen.",
    "gelbeseiten.",
  ],
  commonWords: new Set(
    "regional regionale regionales alters altersheim alterszentrum alterswohnheim pflegeheim pflegezentrum pflege wohnheim wohnen wohnzentrum zentrum heim haus residenz seniorenzentrum senioren seniorenresidenz stiftung verein genossenschaft gemeinde stadt kanton gesundheitszentrum gesundheit spital spitex klinik kliniken schule schulen sprachschule sprachen relocation services service group gruppe betreuung zuerich zurich winterthur schweiz suisse swiss".split(
      " ",
    ),
  ),
};
