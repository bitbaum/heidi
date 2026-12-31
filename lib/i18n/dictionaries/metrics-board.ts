import { BOARD_ENGLISH, type BoardWords } from "@bitbaum/adminkit/metrics";
import { PACK_ENGLISH, type PackWords } from "@bitbaum/adminkit/metrics";
import type { AdminLang } from "../admin-lang.ts";
import { boardRu, packRu, sharingRu } from "./metrics-board.ru.ts";

/**
 * The board's German (`Board` in `@bitbaum/adminkit/metrics/react`): lens, domain and stream
 * names, and every figure's label and reason. Swiss spelling (ss, no ß).
 * Formulas stay in English, as the kit computes them with their months; the
 * owner and investors read them the same way. English is the kit's own;
 * Russian is `metrics-board.ru.ts`.
 */

const DE: BoardWords = {
  readers: "Wer liest",
  lenses: {
    operate: { title: "Firma führen", reader: "Die Woche der Gründerin, des Gründers: Geld rein, Geld raus, Leute, die es nutzen." },
    seed: { title: "Seed-Investor", reader: "Pre-Seed und Seed: Kommen die Leute zurück und zahlen sie, wie schnell wächst es, wie lange reicht das Geld." },
    seriesA: { title: "Series-A-Investor", reader: "Ein wiederholbares Geschäft: Wachstum, gehaltener Umsatz, Marge und was der Burn kauft." },
    growth: { title: "Wachstumsinvestor", reader: "Spätere Runden: Grösse, Wachstum gegenüber dem Vorjahr, Rule of 40, Net Retention, Gewinn." },
    lender: { title: "Kreditgeber", reader: "Venture Debt und Banken: Cash, Runway, stabiler wiederkehrender Umsatz, die Schulden und ihre Auflagen." },
    grantor: { title: "Stiftung", reader: "Stiftungen und öffentliche Geldgeber: erreichte Leute, bleibende Nutzung, Kosten pro Person, Eigenfinanzierung." },
    everything: { title: "Alles", reader: "Jede Kennzahl, die das Kit kennt, nach Bereich." },
  },
  domains: {
    growth: { title: "Umsatz und Wachstum", about: "Wie viel hereinkommt, wie schnell es wächst und wie viel davon sich wiederholt." },
    efficiency: { title: "Marge und Burn", about: "Was das Bereitstellen kostet, was der Betrieb kostet und wie viel Wachstum jede Einheit Burn kauft." },
    retention: { title: "Bindung", about: "Ob zahlende Kundinnen und Kunden bleiben und ob sie mit der Zeit mehr oder weniger zahlen." },
    unit: { title: "Unit Economics", about: "Was es kostet, eine Kundin, einen Kunden zu gewinnen, und was sie wert sind." },
    acquisition: { title: "Marketing und Funnel", about: "Woher die Leute kommen und wie viele davon Kundinnen und Kunden werden." },
    sales: { title: "Verkaufspipeline", about: "Geschäfte mit Organisationen: wie viele, wie gross, wie oft gewonnen, wie lange es dauert." },
    product: { title: "Nutzung", about: "Ob die Leute das Produkt nutzen, zurückkommen und eine Gewohnheit daraus machen." },
    ai: { title: "KI-Kosten", about: "Was die KI-Modelle kosten, pro Person und gemessen am Umsatz." },
    reliability: { title: "Zuverlässigkeit und Technik", about: "Ob das Produkt erreichbar und schnell ist und wie sicher das Team ausliefert." },
    customers: { title: "Support und Zufriedenheit", about: "Wie schnell Leute Hilfe bekommen und ob sie das Produkt empfehlen würden." },
    team: { title: "Team", about: "Die Leute, die die Arbeit machen, und Umsatz und Burn pro Person." },
    capital: { title: "Cash und Schulden", about: "Geld auf der Bank, wie lange es reicht, was geschuldet ist und ob die Auflagen der Kreditgeber erfüllt sind." },
  },
  streams: {
    payments: { title: "Zahlungen", connect: "Jede Zahlung mit dem Zeitraum, für den sie bezahlt." },
    costs: { title: "Kosten", connect: "Kosten nach Kategorie erfassen: Umsatzkosten und Betriebskosten." },
    marketing: { title: "Marketingausgaben", connect: "Marketingkosten auf der Kostenseite erfassen, am besten nach Kanal." },
    cash: { title: "Kontostand", connect: "Den Kontostand eintragen, mindestens einmal im Monat." },
    signups: { title: "Anmeldungen", connect: "Wann jede Person angefangen hat." },
    activity: { title: "Aktivität", connect: "Ein Zeichen von Nutzung pro Person und Tag." },
    visits: { title: "Webanalyse", connect: "Die Besuche der Website anbinden (ein datenschutzfreundliches Analysetool)." },
    service: { title: "Betriebszustand", connect: "Anfragen, Fehler und Antwortzeiten pro Tag zählen (aus den Server-Logs oder vom Hoster)." },
    incidents: { title: "Störungen", connect: "Jeden Ausfall mit Beginn und Ende erfassen (eine Statusseite macht das)." },
    deploys: { title: "Releases", connect: "Jedes Release erfassen und ob es zurückgenommen werden musste." },
    headcount: { title: "Team", connect: "Die Teamgrösse in Vollzeitstellen eintragen (Kostenseite)." },
    loans: { title: "Kredite", connect: "Jeden Kredit eintragen: Kreditgeber, Saldo, Monatsrate und Auflagen (Kostenseite)." },
    deals: { title: "Verkaufspipeline", connect: "Die Geschäfte mit Organisationen anbinden: eröffnet, Wert, abgeschlossen, gewonnen." },
    tickets: { title: "Support", connect: "Das Support-Postfach anbinden: wann jede Anfrage kam und zuerst beantwortet wurde." },
    surveys: { title: "Umfragen", connect: "Fragen «Wie wahrscheinlich empfehlen Sie uns weiter?» und die Antworten übergeben." },
  },
  figures: {
    mrr: { label: "Monatlich wiederkehrender Umsatz (MRR)", about: "Die Grösse des Abo-Geschäfts heute." },
    arr: { label: "Jahresumsatz hochgerechnet (ARR)", about: "Der Massstab, mit dem Investoren und Kreditgeber eine Softwarefirma messen." },
    mrrGrowth: { label: "MRR-Wachstum zum Vormonat", about: "Das Tempo des Geschäfts, Monat für Monat." },
    cmgr3: { label: "Monatliches Wachstum, 3 Monate geglättet", about: "Wachstum über ein Quartal, damit ein guter Monat nicht als Trend gilt." },
    yoyGrowth: { label: "ARR-Wachstum zum Vorjahr", about: "Die Wachstumszahl, die spätere Investoren firmenübergreifend vergleichen." },
    payingCustomers: { label: "Zahlende Kundinnen und Kunden", about: "Wie viele Leute oder Organisationen zahlen." },
    arppu: { label: "Umsatz pro zahlender Person (Monat)", about: "Was eine Kundin, ein Kunde im Monat wert ist; bewegt sich mit Preis und Planmix." },
    revenue: { label: "Umsatz", about: "Der verbuchte Umsatz, die oberste Zeile der Erfolgsrechnung." },
    recurringShare: { label: "Wiederkehrender Anteil am Umsatz", about: "Wiederkehrender Umsatz wird höher bewertet als einmaliger." },
    nonRecurringRevenue: { label: "Einmaliger Umsatz", about: "Der Teil des Umsatzes, der sich nicht von selbst wiederholt." },
    newMrr: { label: "Neuer MRR", about: "Was die Akquise dazugebracht hat." },
    expansionMrr: { label: "Expansions-MRR", about: "Wachstum aus bestehender Kundschaft: Upgrades und mehr Plätze." },
    lostMrr: { label: "Verlorener MRR", about: "Das Leck, dem das Wachstum davonlaufen muss." },
    topCustomerShare: { label: "Anteil der grössten Kundin am MRR", about: "Klumpenrisiko: Umsatz, der an einer Kundin hängt, wird abgewertet." },
    grossMargin: { label: "Bruttomarge", about: "Wie viel von jeder Einheit Umsatz nach dem Bereitstellen bleibt." },
    grossProfit: { label: "Bruttogewinn", about: "Das Geld, das Betrieb und Wachstum bezahlt." },
    cogs: { label: "Umsatzkosten", about: "Was das Bereitstellen des Produkts kostet." },
    opex: { label: "Betriebskosten", about: "Was Betrieb und Wachstum der Firma kosten." },
    operatingMargin: { label: "Betriebsmarge", about: "Gewinn oder Verlust als Anteil am Umsatz." },
    netBurn: { label: "Net Burn", about: "Wie schnell die Firma Geld ausgibt, das sie nicht verdient." },
    burnMultiple: { label: "Burn Multiple", about: "Wie viel Burn eine Einheit neuer Jahresumsatz kostet." },
    ruleOf40: { label: "Rule of 40", about: "Wachstum und Gewinn zusammen; ab einem Jahr Umsatz aussagekräftig." },
    magicNumber: { label: "Vertriebseffizienz (Magic Number)", about: "Wie viel neuen Jahresumsatz jede Einheit Marketing ein Quartal später bringt." },
    logoChurn: { label: "Kundenabwanderung (monatlich)", about: "Wie viele zahlende Kundinnen und Kunden jeden Monat gehen." },
    revenueChurn: { label: "Umsatzabwanderung (monatlich)", about: "Der Anteil des wiederkehrenden Umsatzes, der jeden Monat verloren geht." },
    grr: { label: "Gross Revenue Retention", about: "Gehaltener Umsatz ohne Upsell: der Boden des Geschäfts." },
    nrr: { label: "Net Revenue Retention", about: "Über 100 % heisst: bestehende Kundschaft lässt den Umsatz von selbst wachsen." },
    quickRatio: { label: "SaaS Quick Ratio", about: "Gewonnener MRR für jede Einheit verlorenen MRR." },
    refundRate: { label: "Rückerstattungen", about: "Zurückgegebenes Geld: ein Zeichen enttäuschter oder irrtümlicher Käufe." },
    cac: { label: "Kundengewinnungskosten (CAC)", about: "Was eine neue zahlende Kundin, ein neuer Kunde kostet." },
    ltv: { label: "Kundenwert über die Lebenszeit (LTV)", about: "Der Bruttogewinn, den eine Kundin über ihre ganze Zeit bringt." },
    ltvToCac: { label: "LTV zu CAC", about: "Ob sich das Gewinnen von Kundschaft lohnt." },
    payback: { label: "CAC-Amortisation", about: "Nach wie vielen Monaten eine Kundin zurückgezahlt hat, was ihre Gewinnung kostete." },
    visits: { label: "Besuche der Website", about: "Der Anfang des Funnels." },
    visitToSignup: { label: "Besuch zu Anmeldung", about: "Wie gut die Website aus Besuchen Nutzerinnen und Nutzer macht." },
    signups: { label: "Anmeldungen", about: "Neue Leute, die das Produkt ausprobieren." },
    conversion: { label: "Anmeldung zu zahlend in 30 Tagen", about: "Wie gut das Produkt aus Nutzenden Kundschaft macht." },
    marketingSpend: { label: "Marketingausgaben", about: "Was ausgegeben wurde, um gefunden zu werden." },
    costPerSignup: { label: "Kosten pro Anmeldung", about: "Was eine neue Person kostet, bevor sie zahlt." },
    pipeline: { label: "Offene Pipeline", about: "Umsatz, auf den der Verkauf hinarbeitet." },
    winRate: { label: "Gewinnquote", about: "Wie oft ein abgeschlossenes Geschäft ein gewonnenes ist." },
    salesCycle: { label: "Verkaufszyklus", about: "Wie lange eine Organisation zum Kaufen braucht." },
    dealSize: { label: "Durchschnittliche Geschäftsgrösse", about: "Was eine Organisation im Jahr wert ist." },
    mau: { label: "Monatlich aktive Leute", about: "Wie viele Leute das Produkt nutzen." },
    wau: { label: "Wöchentlich aktive Leute", about: "Nutzung diese Woche." },
    dau: { label: "Täglich aktive Leute", about: "Nutzung heute." },
    stickiness: { label: "Stickiness (DAU / MAU)", about: "Wie sehr das Produkt zur Gewohnheit ist." },
    activation: { label: "Aktivierung", about: "Ob neue Leute weit genug kommen, um wiederzukommen." },
    returnNextMonth: { label: "Im Folgemonat zurück", about: "Frühe Bindung, die Zahl, nach der Seed-Investoren zuerst fragen." },
    peopleServed: { label: "Erreichte Leute, 12 Monate", about: "Reichweite: wie vielen Leuten das Produkt dieses Jahr geholfen hat." },
    aiCostPerActive: { label: "KI-Kosten pro aktiver Person", about: "Was die Nutzung der Modelle durch eine Person kostet." },
    aiCostShare: { label: "KI-Kosten, Anteil am Umsatz", about: "Ob die Modelle die Marge auffressen." },
    aiCost: { label: "KI-Modellkosten", about: "Die Rechnung für die Modelle." },
    availability: { label: "Verfügbarkeit, 30 Tage", about: "Ob das Produkt da ist, wenn Leute kommen." },
    errorRate: { label: "Fehlerquote, 30 Tage", about: "Wie oft etwas kaputt geht." },
    p95: { label: "Antwortzeit (95. Perzentil)", about: "Wie langsam das Produkt für die eine von zwanzig Anfragen mit Pech ist." },
    incidents: { label: "Störungen, 30 Tage", about: "Wie oft das Produkt sichtbar versagt." },
    mttr: { label: "Zeit bis zur Behebung", about: "Wie schnell sich das Team erholt." },
    deployFrequency: { label: "Releases pro Woche", about: "Wie schnell das Team Verbesserungen ausliefert." },
    changeFailure: { label: "Fehlerquote bei Releases", about: "Wie sicher das Team ausliefert." },
    nps: { label: "Net Promoter Score", about: "Ob die Leute das Produkt empfehlen würden." },
    firstReply: { label: "Zeit bis zur ersten Antwort", about: "Wie lange jemand auf Hilfe wartet." },
    ticketsPerActive: { label: "Anfragen pro 100 aktive Leute", about: "Wie oft Leute stecken bleiben." },
    headcount: { label: "Team (Vollzeitstellen)", about: "Die Grösse des Teams." },
    arrPerFte: { label: "ARR pro Person", about: "Wie viel Umsatz jede Person im Team trägt." },
    burnPerFte: { label: "Net Burn pro Person", about: "Was jede Person über das hinaus kostet, was sie einbringt." },
    cash: { label: "Cash", about: "Was die Firma ausgeben kann." },
    runway: { label: "Runway", about: "Wie lange das Geld beim heutigen Burn reicht." },
    selfFunding: { label: "Eigenfinanzierung", about: "Wie viel ihrer eigenen Kosten die Firma schon selbst trägt." },
    debt: { label: "Ausstehende Schulden", about: "Was geschuldet ist." },
    cashToDebt: { label: "Cash zu Schulden", about: "Ob die Schulden heute von der Bank zurückgezahlt werden könnten." },
    debtService: { label: "Schuldendienst pro Monat", about: "Die festen Monatskosten des Kredits." },
    dscr: { label: "Schuldendienstdeckung (DSCR)", about: "Ob der Betrieb die Kreditgeber bezahlt; unter 1 zahlt sie das Cash." },
    covenantHeadroom: { label: "Abstand zu den Auflagen", about: "Wie nah die Firma daran ist, eine Kreditauflage zu verletzen." },
  },
  more: (n) => `${n} weitere`,
  few: (n) => `wenige Fälle (${n})`,
  notYet: "noch nicht",
  formula: "So ist es gerechnet",
  why: "Warum es zählt",
  basedOn: (n) => `aus ${n} Fällen`,
  basis: { measured: "gezählt", derived: "berechnet", assumed: "eingetragen" },
  vsBefore: "gegenüber dem Vormonat",
  units: { months: "Monate", days: "Tage", hours: "Stunden" },
  missingTitle: "Noch nicht gemessen",
  missingLead: "Kennzahlen, für die diesem Geschäft die Daten fehlen. Jede Verbindung unten schaltet sie frei; die erste die meisten.",
  unlocks: (n) => (n === 1 ? "1 Kennzahl" : `${n} Kennzahlen`),
  statements: "Abschlüsse",
  asOf: (date) => `Stand ${date}`,
  bench: {
    title: "Was veröffentlichte Quellen gut nennen",
    lead: "Jede Angabe so, wie ihre Quelle sie macht, in deren Sprache. Misst eine Quelle anders, dient sie nur als Einordnung, und diese Kennzahl wird nicht an ihr gemessen.",
    otherReaders: (n) => (n === 1 ? "1 weitere, für andere Lesende" : `${n} weitere, für andere Lesende`),
    fit: { same: "Gleiches Mass", close: "Ähnlich", differs: "Anders gemessen, nur zur Einordnung" },
    meets: (mark) => `Diese Kennzahl erreicht: ${mark}`,
    short: (mark) => `Nächste Stufe: ${mark}`,
    below: (mark) => `Diese Kennzahl erreicht nicht: ${mark}`,
    source: "Quelle",
    sample: "Stichprobe",
    via: "Gelesen in",
  },
};

const PACK_DE: PackWords = {
  preparedFor: (reader) => `Für: ${reader}`,
  asOf: (date) => `Stand ${date}`,
  definitionsOf: (version) => `Definitionen vom ${version}`,
  print: "Drucken oder als PDF sichern",
  tiesTitle: "Vor dem Versand geprüft",
  tiesAll: (n) => `Alle ${n} Zahlen, die zweimal vorkommen oder sich aus einer anderen ergeben, gehen auf.`,
  tiesFail: (failed, n) => `${failed} von ${n} Prüfungen gehen nicht auf. Erst versenden, wenn sie aufgehen.`,
  tiesLead: "Jede Zahl wird aus den Abschlüssen nachgerechnet und verglichen: ARR gegen MRR, die MRR-Brücke jedes Monats, Umsatz, Burn und Marge gegen die Erfolgsrechnung, Runway gegen Cash und Burn.",
  headlineTitle: "Die Zahlen, die diese Leserin zuerst ansieht",
  figure: "Kennzahl",
  value: "Wert",
  change: "ggü. Vormonat",
  basis: "Grundlage",
  cases: "Fälle",
  notConnected: "nicht gemessen",
  covenantsTitle: "Kreditauflagen, mit Rechenweg",
  covenantsLead: "Jede Auflage aus den erfassten Krediten: die geprüfte Zahl, ihre Grundlagen, die Schwelle und der Abstand. Abstand ist (Ist − Schwelle) ÷ Schwelle; unter null ist die Auflage verletzt.",
  lender: "Kreditgeber",
  test: { minCash: "Mindest-Cash", minRunwayMonths: "Mindest-Runway", minMrr: "Mindest-MRR" },
  threshold: "Schwelle",
  actual: "Ist",
  headroom: "Abstand",
  status: { pass: "Erfüllt", breach: "Verletzt", unknown: "Nicht prüfbar" },
  inputs: "Grundlagen",
  definitionUsed: "Verwendete Definition",
  statementsTitle: "Abschlüsse",
  definitionsTitle: "Definitionen",
  definitionsLead: "Wie jede Kennzahl in diesem Bericht gerechnet ist und wo sie vom üblichen Gebrauch abweicht. Änderungen stehen mit Datum darunter.",
  formula: "So ist es gerechnet",
  departs: "Weicht ab",
  changesTitle: "Änderungen an den Definitionen",
  domainOf: "Bereich",
};

/** The pack's words. The computed details (formulas, departures, inputs) stay in English: they are the kit's, and lenders read them in English. */
export const PACK_WORDS: Record<AdminLang, PackWords> = { de: PACK_DE, en: PACK_ENGLISH, ru: packRu };
export const packWords = (lang: AdminLang): PackWords => PACK_WORDS[lang];

/** The kit names lenses, domains, streams and figures in English itself, so those are empty in `en`. */
export const BOARD_WORDS: Record<AdminLang, BoardWords> = { de: DE, en: BOARD_ENGLISH, ru: boardRu };
export const boardWords = (lang: AdminLang): BoardWords => BOARD_WORDS[lang];

/** `/manage/money/sharing`: read-only keys to the metrics feed. */
export type SharingWords = {
  title: string;
  lead: string;
  back: string;
  makeTitle: string;
  who: string;
  whoHint: string;
  sees: string;
  lasts: string;
  days: (n: number) => string;
  never: string;
  make: string;
  making: string;
  madeTitle: string;
  madeLead: string;
  tryIt: string;
  error: string;
  listTitle: string;
  none: string;
  made: (date: string) => string;
  until: (date: string) => string;
  reads: (n: number, last: string | null) => string;
  revoked: (date: string) => string;
  expired: string;
  revoke: string;
  howTitle: string;
  how: string[];
};

const SHARING_EN: SharingWords = {
  title: "Figures for other people’s software",
  lead: "For a person, send the presentation instead (Investors, at the top). A key here lets a program fetch the figures as JSON, with every formula and status, computed fresh on each read. You choose what they see; you can revoke it any time.",
  back: "Metrics",
  makeTitle: "New key",
  who: "Who is it for",
  whoHint: "Their name, as you will recognize it in the list (e.g. Bank, fund, foundation).",
  sees: "What they see",
  lasts: "Valid for",
  days: (n) => (n === 365 ? "a year" : `${n} days`),
  never: "until revoked",
  make: "Make the key",
  making: "Making…",
  madeTitle: "The key, shown once",
  madeLead: "Copy it now and send it to the reader by a private channel. It is not stored and cannot be shown again; if it is lost, revoke it and make a new one.",
  tryIt: "How the reader fetches the figures",
  error: "The key could not be made: a name is needed.",
  listTitle: "Keys",
  none: "No key yet.",
  made: (d) => `made ${d}`,
  until: (d) => `valid until ${d}`,
  reads: (n, last) => (n === 0 ? "never read" : `read ${n} time${n === 1 ? "" : "s"}, last ${last}`),
  revoked: (d) => `revoked ${d}`,
  expired: "expired",
  revoke: "Revoke",
  howTitle: "What the reader gets",
  how: [
    "Every figure of their view, with the formula in words, how it was reached (counted, computed, entered), the cases it rests on, and why when there is no value.",
    "The profit and loss, the MRR movements and the cohorts, month by month.",
    "Figures the company has no data for say so; none is ever a zero standing in for “unknown”.",
    "One read every ten seconds per key. Nothing is sent to them: they fetch when they want.",
  ],
};

const SHARING_DE: SharingWords = {
  title: "Kennzahlen für fremde Programme",
  lead: "Einem Menschen sendest du besser die Präsentation (oben unter «Investoren»). Ein Schlüssel von hier lässt ein Programm die Kennzahlen als JSON abrufen, mit jeder Formel und jedem Status, bei jedem Abruf frisch gerechnet. Sie wählen, was sie sehen; Sie können ihn jederzeit widerrufen.",
  back: "Kennzahlen",
  makeTitle: "Neuer Schlüssel",
  who: "Für wen",
  whoHint: "Der Name, unter dem Sie sie in der Liste erkennen (z. B. Bank, Fonds, Stiftung).",
  sees: "Was sie sehen",
  lasts: "Gültig",
  days: (n) => (n === 365 ? "ein Jahr" : `${n} Tage`),
  never: "bis zum Widerruf",
  make: "Schlüssel erstellen",
  making: "Wird erstellt…",
  madeTitle: "Der Schlüssel, nur jetzt sichtbar",
  madeLead: "Jetzt kopieren und auf privatem Weg schicken. Er wird nicht gespeichert und kann nicht noch einmal gezeigt werden; geht er verloren, widerrufen und einen neuen erstellen.",
  tryIt: "So ruft die Leserin, der Leser die Kennzahlen ab",
  error: "Der Schlüssel liess sich nicht erstellen: Ein Name fehlt.",
  listTitle: "Schlüssel",
  none: "Noch kein Schlüssel.",
  made: (d) => `erstellt ${d}`,
  until: (d) => `gültig bis ${d}`,
  reads: (n, last) => (n === 0 ? "nie abgerufen" : `${n}-mal abgerufen, zuletzt ${last}`),
  revoked: (d) => `widerrufen ${d}`,
  expired: "abgelaufen",
  revoke: "Widerrufen",
  howTitle: "Was die Leserin, der Leser bekommt",
  how: [
    "Jede Kennzahl ihrer Sicht, mit der Formel in Worten, wie sie zustande kam (gezählt, berechnet, eingetragen), auf wie vielen Fällen sie beruht und warum, wenn es keinen Wert gibt.",
    "Die Erfolgsrechnung, die MRR-Bewegungen und die Kohorten, Monat für Monat.",
    "Kennzahlen, für die die Firma keine Daten hat, sagen das; nie steht eine Null für «unbekannt».",
    "Ein Abruf alle zehn Sekunden pro Schlüssel. Nichts wird ihnen geschickt: Sie holen ab, wann sie wollen.",
  ],
};

export const SHARING_WORDS: Record<AdminLang, SharingWords> = { de: SHARING_DE, en: SHARING_EN, ru: sharingRu };
export const sharingWords = (lang: AdminLang): SharingWords => SHARING_WORDS[lang];
