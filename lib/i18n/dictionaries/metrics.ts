import { ENGLISH, type Words } from "@bitbaum/adminkit/metrics/react";
import type { MetricId } from "@bitbaum/adminkit/metrics";
import type { AdminLang } from "../admin-lang.ts";
import { costsRu, explainRu, metricGroupsRu, metricLabelsRu, metricNotesRu, metricsRu } from "./metrics.ru.ts";

/**
 * The metrics kit's words for Heidi's owner pages, which speak German,
 * English and Russian (`admin-lang.ts`). English is the kit's own; German is
 * here and Russian in `metrics.ru.ts`, so the kit stays free of any app's
 * languages.
 */

const DE: Words = {
  measured: "gemessen",
  derived: "abgeleitet",
  assumed: "angenommen",
  how: "So ist es gerechnet",
  basedOn: (n) => `aus ${n}`,
  vsLastMonth: "gegenüber dem Vormonat",
  monthsUnit: "Monate",
  gained: "MRR dazu",
  lost: "MRR weg",
  net: "Netto",
  month: "Monat",
  table: "Als Tabelle",
  movementsTitle: "Woher MRR kam und wohin sie ging",
  movementsLead: "Dazu: neue, mehr zahlende und zurückgekehrte Kundinnen und Kunden. Weg: weniger zahlende und gekündigte.",
  cohortsTitle: "Wer noch dabei ist",
  cohortsLead: "Leute nach dem Monat, in dem sie anfingen, und der Anteil von ihnen, der in jedem Monat danach aktiv war.",
  cohort: "Angefangen",
  people: "Leute",
  monthN: (n) => (n === 0 ? "Monat 0" : `+${n}`),
  monthName: (key) => `${["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."][Number(key.slice(5, 7)) - 1]} ${key.slice(2, 4)}`,
  pnlTitle: "Erfolgsrechnung, Monat für Monat",
  revenue: "Umsatz",
  costOfRevenue: "Umsatzkosten",
  grossProfit: "Bruttogewinn",
  grossMargin: "Bruttomarge",
  operatingCosts: "Betriebskosten",
  netResult: "Ergebnis",
  categories: {
    "cogs.ai": "KI-Modelle",
    "cogs.payments": "Zahlungsgebühren",
    "cogs.hosting": "Hosting",
    "cogs.other": "Andere Umsatzkosten",
    "opex.marketing": "Marketing",
    "opex.tools": "Werkzeuge",
    "opex.people": "Personal",
    "opex.other": "Andere Betriebskosten",
  },
};

const DE_LABELS: Record<MetricId, string> = {
  mrr: "Monatlich wiederkehrender Umsatz (MRR)",
  arr: "Jahreswert (ARR)",
  mrrGrowth: "MRR-Wachstum zum Vormonat",
  payingCustomers: "Zahlende Kundinnen und Kunden",
  arppu: "Umsatz pro zahlender Person (Monat)",
  revenue: "Umsatz",
  nonRecurringRevenue: "Einmaliger Umsatz",
  cogs: "Umsatzkosten",
  grossMargin: "Bruttomarge",
  opex: "Betriebskosten",
  netBurn: "Netto-Burn",
  runway: "Runway",
  logoChurn: "Kündigungsrate (Monat)",
  grr: "Brutto-Umsatzbindung (GRR)",
  nrr: "Netto-Umsatzbindung (NRR)",
  quickRatio: "SaaS Quick Ratio",
  cac: "Kosten pro neuer zahlender Person (CAC)",
  ltv: "Wert über die ganze Kundendauer (LTV)",
  ltvToCac: "LTV zu CAC",
  payback: "CAC-Amortisation",
  signups: "Neue Leute",
  conversion: "Neu zu zahlend innert 30 Tagen",
  dau: "Täglich aktiv",
  wau: "Wöchentlich aktiv",
  mau: "Monatlich aktiv",
  stickiness: "Bindung (DAU / MAU)",
  ruleOf40: "Rule of 40",
};

const DE_GROUPS = { growth: "Umsatz und Wachstum", margin: "Marge und Burn", retention: "Bindung", unit: "Unit Economics", activity: "Nutzung" };

const DE_NOTES = [
  "„Neue Leute“ ist der Tag, an dem das Konto eröffnet wurde (oder die erste gespeicherte Nachricht, wenn die früher war).",
  "Aktiv heisst: ein Tag mit einer gespeicherten Nachricht oder mit Üben, Lesen, Sprechen, Chat, Spiel oder Stammtisch, die der Server sieht (ab 17. Dezember 2026); Hören bleibt auf dem Gerät und zählt nicht.",
  "Kartengebühren und MWST sind vom Umsatz nicht abgezogen.",
];

export type MetricsWords = { words: Words; labels: Partial<Record<MetricId, string>>; groupTitles: Record<string, string>; notes: readonly string[] };

/** English labels and titles are the kit's own; its notes are the app's facts (`metrics-source.ts`), handed in. */
const METRICS_WORDS: Record<AdminLang, MetricsWords> = {
  de: { words: DE, labels: DE_LABELS, groupTitles: DE_GROUPS, notes: DE_NOTES },
  en: { words: ENGLISH, labels: {}, groupTitles: {}, notes: [] },
  ru: { words: metricsRu, labels: metricLabelsRu, groupTitles: metricGroupsRu, notes: metricNotesRu },
};

export function metricsWords(lang: AdminLang, englishNotes: readonly string[]): MetricsWords {
  return lang === "en" ? { ...METRICS_WORDS.en, notes: englishNotes } : METRICS_WORDS[lang];
}

/** The cost page's words (`/manage/money/costs`). */
export type CostWords = {
  title: string;
  lead: string;
  back: string;
  missingTitle: string;
  missing: Record<"cash" | "cash-stale" | "hosting" | "marketing", (days?: number) => string>;
  unlocks: string;
  cashTitle: string;
  cashLabel: string;
  cashOn: string;
  addTitle: string;
  what: string;
  amount: string;
  amountHint: string;
  how: string;
  monthly: string;
  yearly: string;
  once: string;
  from: string;
  note: string;
  notePlaceholder: string;
  save: string;
  saved: string;
  errors: Record<"amount" | "preset" | "date" | "team" | "loan", string>;
  teamTitle: string;
  teamLead: string;
  teamLabel: string;
  team: string;
  fte: (n: string) => string;
  loanTitle: string;
  loanLead: string;
  lender: string;
  balance: string;
  service: string;
  rate: string;
  covenants: string;
  covenantsLead: string;
  minCash: string;
  minRunway: string;
  minMrr: string;
  optional: string;
  loan: string;
  running: (perMonth: string) => string;
  listTitle: string;
  none: string;
  since: (date: string) => string;
  on: (date: string) => string;
  until: (date: string) => string;
  perMonth: string;
  perYear: string;
  cash: string;
  stop: string;
  remove: string;
  presets: Record<string, { label: string; hint: string }>;
};

const COSTS_EN: CostWords = {
  title: "Costs and cash",
  lead: "Enter a cost once: a repeating one counts every month by itself. Model calls are counted already.",
  back: "Metrics",
  missingTitle: "What to enter next",
  missing: {
    cash: () => "Cash in the bank: no balance entered yet.",
    "cash-stale": (d) => `Cash in the bank: the last balance is ${d} days old.`,
    hosting: () => "Server and hosting: nothing entered, so the margin reads too high.",
    marketing: () => "Marketing: nothing entered in the last 90 days.",
  },
  unlocks: "Makes true:",
  cashTitle: "Cash in the bank",
  cashLabel: "Balance today (CHF)",
  cashOn: "On",
  addTitle: "Add a cost",
  what: "What is it?",
  amount: "Amount (CHF)",
  amountHint: "As you like: 20, 20.50, 1'200",
  how: "How often",
  monthly: "Every month",
  yearly: "Every year",
  once: "Once",
  from: "Since (or on, for a one-off)",
  note: "Name (optional)",
  notePlaceholder: "e.g. Server, Newsletter ad",
  save: "Save",
  saved: "Saved.",
  errors: {
    amount: "That amount could not be read. Type a number, for example 20 or 1'200.",
    preset: "Choose what the cost is.",
    date: "The date is missing or in the future.",
    team: "Type the team size in full-time equivalents, for example 1 or 2.5.",
    loan: "A loan needs the lender's name and a balance; every other amount must be a number, the rate at most 100.",
  },
  teamTitle: "Team",
  teamLead: "People working on the company, in full-time equivalents: two people at half time are 1. Enter it again when it changes.",
  teamLabel: "Full-time equivalents",
  team: "Team",
  fte: (n) => `${n} full-time`,
  loanTitle: "Loans",
  loanLead: "Each loan once; enter it again with the new balance when it changes. A balance of 0 records it repaid.",
  lender: "Lender",
  balance: "Balance owed (CHF)",
  service: "Paid each month, interest and principal (CHF)",
  rate: "Interest rate a year (%)",
  covenants: "The lender's conditions (covenants)",
  covenantsLead: "Only those in the loan agreement. The board shows how far the company is from each.",
  minCash: "Minimum cash (CHF)",
  minRunway: "Minimum runway (months)",
  minMrr: "Minimum MRR (CHF)",
  optional: "optional",
  loan: "Loan",
  running: (x) => `Running costs now: ${x} a month (yearly ones as a twelfth).`,
  listTitle: "Entered",
  none: "Nothing entered yet.",
  since: (d) => `since ${d}`,
  on: (d) => `on ${d}`,
  until: (d) => `until ${d}`,
  perMonth: "a month",
  perYear: "a year",
  cash: "Cash",
  stop: "Stop",
  remove: "Remove",
  presets: {},
};

const COSTS_DE: CostWords = {
  title: "Kosten und Kasse",
  lead: "Jede Ausgabe einmal eintragen: Wiederkehrende zählen jeden Monat von selbst. Modellaufrufe sind schon gezählt.",
  back: "Kennzahlen",
  missingTitle: "Was als Nächstes fehlt",
  missing: {
    cash: () => "Kontostand: noch keiner eingetragen.",
    "cash-stale": (d) => `Kontostand: der letzte ist ${d} Tage alt.`,
    hosting: () => "Server und Hosting: nichts eingetragen, darum ist die Marge zu hoch.",
    marketing: () => "Marketing: in den letzten 90 Tagen nichts eingetragen.",
  },
  unlocks: "Macht richtig:",
  cashTitle: "Geld auf dem Konto",
  cashLabel: "Stand heute (CHF)",
  cashOn: "Am",
  addTitle: "Kosten eintragen",
  what: "Was ist es?",
  amount: "Betrag (CHF)",
  amountHint: "Wie Sie wollen: 20, 20.50, 1'200",
  how: "Wie oft",
  monthly: "Jeden Monat",
  yearly: "Jedes Jahr",
  once: "Einmal",
  from: "Seit (bei einmaligen: am)",
  note: "Name (freiwillig)",
  notePlaceholder: "z. B. Server, Newsletter-Inserat",
  save: "Speichern",
  saved: "Gespeichert.",
  errors: {
    amount: "Der Betrag liess sich nicht lesen. Eine Zahl eingeben, zum Beispiel 20 oder 1'200.",
    preset: "Wählen, was es ist.",
    date: "Das Datum fehlt oder liegt in der Zukunft.",
    team: "Die Teamgrösse in Vollzeitstellen eingeben, zum Beispiel 1 oder 2,5.",
    loan: "Ein Kredit braucht den Namen des Kreditgebers und einen Saldo; alle anderen Beträge müssen Zahlen sein, der Zins höchstens 100.",
  },
  teamTitle: "Team",
  teamLead: "Wer an der Firma arbeitet, in Vollzeitstellen: zwei Leute zu 50 % sind 1. Neu eintragen, wenn es sich ändert.",
  teamLabel: "Vollzeitstellen",
  team: "Team",
  fte: (n) => `${n} Vollzeit`,
  loanTitle: "Kredite",
  loanLead: "Jeden Kredit einmal; mit dem neuen Saldo neu eintragen, wenn er sich ändert. Ein Saldo von 0 heisst: zurückbezahlt.",
  lender: "Kreditgeber",
  balance: "Geschuldeter Saldo (CHF)",
  service: "Monatlich bezahlt, Zins und Amortisation (CHF)",
  rate: "Zins pro Jahr (%)",
  covenants: "Die Auflagen des Kreditgebers (Covenants)",
  covenantsLead: "Nur die aus dem Kreditvertrag. Die Kennzahlen zeigen, wie weit die Firma von jeder entfernt ist.",
  minCash: "Mindestbestand Cash (CHF)",
  minRunway: "Mindest-Runway (Monate)",
  minMrr: "Mindest-MRR (CHF)",
  optional: "freiwillig",
  loan: "Kredit",
  running: (x) => `Laufende Kosten jetzt: ${x} im Monat (jährliche als ein Zwölftel).`,
  listTitle: "Eingetragen",
  none: "Noch nichts eingetragen.",
  since: (d) => `seit ${d}`,
  on: (d) => `am ${d}`,
  until: (d) => `bis ${d}`,
  perMonth: "im Monat",
  perYear: "im Jahr",
  cash: "Kontostand",
  stop: "Beenden",
  remove: "Löschen",
  presets: {
    hosting: { label: "Server und Hosting", hint: "Server, Datenbank, Speicher, Datenverkehr" },
    "ai-other": { label: "KI- oder Stimmdienste", hint: "Nur Abos, die Heidi nicht schon pro Aufruf zählt" },
    "payment-fees": { label: "Zahlungsgebühren", hint: "Karten- und Auszahlungsgebühren, wenn separat verrechnet" },
    tools: { label: "Software und Werkzeuge", hint: "Domains, E-Mail, Design, Buchhaltung, jedes Abo" },
    marketing: { label: "Marketing", hint: "Inserate, gesponserte Beiträge, Anlässe, Druck" },
    people: { label: "Löhne und Freie", hint: "Lohn, Sozialabgaben, Aufträge" },
    other: { label: "Anderes", hint: "Versicherung, Gebühren, Büro, alles andere" },
  },
};

/** The kit names the presets in English itself (`COST_PRESETS`), so `en.presets` is empty. */
export const COST_WORDS: Record<AdminLang, CostWords> = { de: COSTS_DE, en: COSTS_EN, ru: costsRu };

export const costWords = (lang: AdminLang): CostWords => COST_WORDS[lang];

/** "Explain this month" (`/manage/money/metrics`). */
export type ExplainWords = {
  /** How the model is told to write, in the prompt (`@bitbaum/adminkit/metrics, explain.ts`). */
  writeIn: string;
  button: string;
  working: string;
  cost: string;
  checked: (model: string) => string;
  factsOnly: string;
  rejected: (model: string, numbers: string) => string;
  failed: string;
  facts: string;
  error: string;
};

const EXPLAIN_EN: ExplainWords = {
  writeIn: "English",
  button: "Explain this month",
  working: "Asking a free model…",
  cost: "Only when pressed. Free models only: costs Heidi nothing. Up to three tries.",
  checked: (m) => `Written by ${m}. Every number in it was checked against the figures above.`,
  factsOnly: "No model kept to the figures this time, so here are the facts on their own:",
  rejected: (m, n) => `${m} wrote numbers that are in no figure (${n}): not shown.`,
  failed: "A model did not answer.",
  facts: "The facts the model was given",
  error: "The explanation could not be made just now. Try again in a minute.",
};

const EXPLAIN_DE: ExplainWords = {
  writeIn: "German, Swiss spelling (ss, never ß), addressing the founder with «Sie»",
  button: "Diesen Monat erklären",
  working: "Ein freies Modell wird gefragt …",
  cost: "Nur auf Knopfdruck. Nur freie Modelle: kostet Heidi nichts. Höchstens drei Versuche.",
  checked: (m) => `Geschrieben von ${m}. Jede Zahl darin wurde mit den Kennzahlen oben verglichen.`,
  factsOnly: "Diesmal hielt sich kein Modell an die Zahlen, darum hier die Fakten allein:",
  rejected: (m, n) => `${m} schrieb Zahlen, die in keiner Kennzahl stehen (${n}): nicht gezeigt.`,
  failed: "Ein Modell hat nicht geantwortet.",
  facts: "Die Fakten, die das Modell bekam",
  error: "Die Erklärung liess sich gerade nicht erstellen. In einer Minute noch einmal versuchen.",
};

export const EXPLAIN_WORDS: Record<AdminLang, ExplainWords> = { de: EXPLAIN_DE, en: EXPLAIN_EN, ru: explainRu };

export const explainWords = (lang: AdminLang): ExplainWords => EXPLAIN_WORDS[lang];
