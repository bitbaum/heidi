import type { RegionalWord, VarietyRule, WrittenConvention, WrittenConventions } from "../pack.ts";

/**
 * SWISS ITALIAN, AS SWITZERLAND WRITES IT (`it-CH`).
 *
 * The decision for the course (2026-12-16): Standard Italian as it is used in
 * Ticino and Italian-speaking Graubünden, with the Swiss words (elvetismi)
 * marked as such, and no dialect lines. So this file holds two things, each
 * from a source that was opened and is cited by section:
 *
 * 1. HOW SWISS OFFICIAL ITALIAN WRITES numbers, francs, times, quotation marks
 *    and letters: the Federal Chancellery's own rules, «Istruzioni della
 *    Cancelleria federale per la redazione dei testi ufficiali in italiano»
 *    (8 May 2023, as of 15 December 2025), cited by numero marginale (n.).
 *    They are written for federal texts, and their preface recommends them for
 *    other official texts and correspondence; a rule here says no more than
 *    that. Where Italy writes the same thing differently (a colon in a time),
 *    the Italy form is a TIP, never an error: `dispreferred`.
 *
 * 2. THE SWISS WORDS a newcomer meets, beside the word Italy uses: from the
 *    Federal Chancellery presentation of the Osservatorio linguistico della
 *    Svizzera italiana (Pandolfi & Casoni 2009, which lists the elvetismi the
 *    Zingarelli dictionary records), Treccani's Enciclopedia dell'Italiano
 *    (Moretti 2011), the federal portal ch.ch, and — secondary, marked as
 *    such — the Italian Wikipedia. An Italy word is `elsewhere`, never wrong:
 *    a Ticinese reader understands «patente», and Italy's Italian is spoken
 *    across the border every day.
 *
 * WHAT IS NOT HERE, ON PURPOSE. Dialect (Ticinese, the Lombard dialects of the
 * valleys): the course teaches none, and nothing here flags a dialect word,
 * because nothing here could say which valley it came from. Words a newcomer
 * might hear but no source above writes down (the shop's «giornale», a
 * «bucalettere» for a letterbox) are left out until one does.
 */

export type ItSourceId = "istruzioni" | "postille" | "pandolfi-casoni" | "moretti" | "wikipedia" | "ch-ch";

export const IT_CH_SOURCES: Record<ItSourceId, { title: string; url: string }> = {
  istruzioni: {
    title: "Cancelleria federale: Istruzioni della Cancelleria federale per la redazione dei testi ufficiali in italiano (8 maggio 2023, stato 15 dicembre 2025)",
    url: "https://www.bk.admin.ch/dam/it/sd-web/gSEkvTH4mFka/istruzioni_dellacancelleriafederaleperlaredazionedeitestiufficia.pdf",
  },
  postille: {
    title: "Cancelleria federale: Postille alle Istruzioni (stato 1° giugno 2025)",
    url: "https://www.bk.admin.ch/dam/it/sd-web/yxF4XoRzinG0/Postille.pdf",
  },
  "pandolfi-casoni": {
    title: "Pandolfi & Casoni: Aspetti dell'italiano in Svizzera (OLSI per la Cancelleria federale, 2009)",
    url: "https://www.bk.admin.ch/dam/it/sd-web/wUwCoSQs19m1/objekt_26340.pdf",
  },
  moretti: {
    title: "Moretti: Svizzera, italiano di (Enciclopedia dell'Italiano, Treccani 2011)",
    url: "https://www.treccani.it/enciclopedia/italiano-di-svizzera_%28Enciclopedia-dell%27Italiano%29/",
  },
  wikipedia: {
    title: "Wikipedia: Lingua italiana in Svizzera (secondary: a sourced overview, not an authority; read 2026-12-16)",
    url: "https://it.wikipedia.org/wiki/Lingua_italiana_in_Svizzera",
  },
  "ch-ch": {
    title: "ch.ch: Ottenere la licenza di condurre (federal portal)",
    url: "https://ch.ch/it/veicoli-e-traffico/licenze-di-condurre/ottenere-la-licenza-di-condurre",
  },
};

/** How Swiss official Italian writes: what Switzerland writes, and where that is written down. */
export const IT_CH_CONVENTIONS: readonly WrittenConvention[] = [
  {
    id: "it-clock",
    topic: "time",
    right: ["alle ore 9.30", "alle ore 20.00"],
    wrong: ["alle ore 9:30", "alle ore 20:00"],
    source: "istruzioni",
    at: "n. 7 (1.3 Ora)",
    quote: "L'ora si scrive in cifre (riferite all'intervallo 00–24) ponendo un punto tra le ore e i minuti.",
  },
  {
    id: "it-francs",
    topic: "money",
    right: ["12.50 franchi", "fr. 12.50"],
    wrong: ["12,50 franchi", "fr. 12,50"],
    source: "istruzioni",
    at: "n. 18 (1.5.2 Frazioni)",
    quote: "Le frazioni di unità monetarie sono invece precedute da un punto.",
  },
  {
    id: "it-francs-round",
    topic: "money",
    right: ["fr. 300.–"],
    source: "istruzioni",
    at: "n. 48 (1.12.3 Unità monetarie)",
    quote: "Nelle tabelle, nelle note e tra parentesi l'abbreviazione è invece anteposta al valore numerico: (fr. 300.–).",
  },
  {
    id: "it-francs-in-text",
    topic: "money",
    right: ["Il prezzo di mercato è di 12.50 franchi."],
    source: "istruzioni",
    at: "n. 47 (1.12.3 Unità monetarie)",
    quote: "Nel corpo del testo la denominazione delle unità monetarie è scritta per esteso […] e segue il valore numerico.",
  },
  {
    id: "it-decimal",
    topic: "numbers",
    right: ["3,5 milioni di franchi", "il 4,3 per cento"],
    wrong: ["3.5 milioni di franchi", "il 4.3 per cento"],
    source: "istruzioni",
    at: "n. 17 (1.5.2 Frazioni)",
    quote: "I numeri frazionari sono scritti in cifre con la virgola.",
  },
  {
    id: "it-thousands",
    topic: "numbers",
    right: ["100 000 franchi", "8 717 105 abitanti", "1000"],
    wrong: ["100.000 franchi", "8.717.105 abitanti", "1.000"],
    source: "istruzioni",
    at: "n. 19–20 (1.5.3 Mille e oltre)",
    quote: "I numeri con più di quattro cifre si scrivono unendo le cifre a gruppi di tre […] senza segni di separazione tra un gruppo e l'altro, ma inserendo uno spazio protetto.",
  },
  {
    id: "it-quotes",
    topic: "quotes",
    right: ["il progetto «Ripartizione dei compiti»"],
    wrong: ["il progetto \"Ripartizione dei compiti\""],
    source: "istruzioni",
    at: "n. 22 (1.6 Virgolette)",
    quote: "Solitamente si usano le «virgolette basse» (francesi).",
  },
  {
    id: "it-letter-open",
    topic: "letters",
    right: ["Gentile Signora Rossi,", "Egregio Signor Rossi,", "Gentili Signore e Signori,"],
    source: "istruzioni",
    at: "n. 122 (4.2 Formule di apertura)",
    quote: "Dopo il vocativo di apertura (che non va abbreviato ed è seguito dalla virgola), la prima riga della lettera inizia con la lettera minuscola.",
  },
  {
    id: "it-letter-close",
    topic: "letters",
    right: ["Cordiali saluti", "In attesa di una Sua risposta, Le porgo i miei più cordiali saluti."],
    source: "istruzioni",
    at: "n. 123 (4.3 Formule di chiusura)",
    quote: "Nella corrispondenza con i privati, l'appellativo può ma non deve essere ripetuto nella formula di chiusura.",
  },
  {
    id: "it-letter-capital",
    topic: "letters",
    right: ["La ringraziamo della Sua lettera", "Le porgiamo i nostri saluti"],
    wrong: ["la ringraziamo della sua lettera", "le porgiamo i nostri saluti"],
    source: "istruzioni",
    at: "n. 126 (4.5 Maiuscola reverenziale)",
    quote: "Le forme di cortesia e di rispetto usate nella corrispondenza impongono l'uso dell'iniziale maiuscola.",
  },
];

/** A Swiss word, the one Italy uses, and who writes the Swiss one down. */
export type ItSwissWord = {
  swiss: string;
  italy: string;
  /** What it means, in English, for the learner. */
  meaning: string;
  category: "everyday" | "transport" | "health" | "administration" | "school" | "work";
  source: ItSourceId;
  at: string;
};

/**
 * The elvetismi a newcomer meets outside a ministry. Left out: the terms of
 * federal law and politics (avamprogetto, consiglio di Stato, patriziato),
 * which name Swiss institutions rather than offering a second word for an
 * everyday thing, and anything no source above records.
 */
export const IT_CH_WORDS: readonly ItSwissWord[] = [
  { swiss: "azione", italy: "offerta speciale", meaning: "special offer (in a shop)", category: "everyday", source: "pandolfi-casoni", at: "slide 15 (Zingarelli 2005); slide 18" },
  { swiss: "Natel", italy: "cellulare", meaning: "mobile phone", category: "everyday", source: "pandolfi-casoni", at: "slide 16 (Zingarelli 2005); slide 18" },
  { swiss: "ribasso", italy: "sconto", meaning: "discount", category: "everyday", source: "wikipedia", at: "L'influsso del tedesco e del francese, tabella" },
  { swiss: "ritorno", italy: "resto", meaning: "change (money given back)", category: "everyday", source: "wikipedia", at: "L'influsso del tedesco e del francese, tabella" },
  { swiss: "riservare", italy: "prenotare", meaning: "to book, reserve", category: "everyday", source: "wikipedia", at: "L'influsso del tedesco e del francese, tabella («presente anche in Italia»)" },
  { swiss: "autopostale", italy: "corriera", meaning: "PostBus, the yellow regional bus", category: "transport", source: "pandolfi-casoni", at: "slide 15 (Zingarelli 2005)" },
  { swiss: "vignetta", italy: "contrassegno", meaning: "motorway sticker", category: "transport", source: "moretti", at: "Lessico (ticinesismi)" },
  { swiss: "licenza di condurre", italy: "patente di guida", meaning: "driving licence", category: "transport", source: "ch-ch", at: "Ottenere la licenza di condurre" },
  { swiss: "cassa malati", italy: "assicurazione malattia", meaning: "health insurer", category: "health", source: "moretti", at: "Lessico" },
  { swiss: "cancelleria", italy: "segreteria", meaning: "the (municipal) office, secretariat", category: "administration", source: "pandolfi-casoni", at: "slide 15 (Zingarelli 2005)" },
  { swiss: "attinenza", italy: "cittadinanza", meaning: "a Swiss citizen's place of origin", category: "administration", source: "pandolfi-casoni", at: "slides 14–15 (Zingarelli 2005: «origine, cittadinanza di un comune»)" },
  { swiss: "NPA", italy: "CAP", meaning: "postcode", category: "administration", source: "wikipedia", at: "L'influsso delle istituzioni pubbliche" },
  { swiss: "nota", italy: "voto", meaning: "school mark", category: "school", source: "moretti", at: "Lessico (scuola)" },
  { swiss: "classatore", italy: "raccoglitore", meaning: "ring binder", category: "school", source: "moretti", at: "Lessico (scuola)" },
  { swiss: "mappetta", italy: "cartellina", meaning: "folder", category: "school", source: "moretti", at: "Lessico (scuola)" },
  { swiss: "trattanda", italy: "punto all'ordine del giorno", meaning: "agenda item", category: "work", source: "moretti", at: "Lessico (ticinesismi)" },
];

const cite = (source: ItSourceId, at: string) => `${IT_CH_SOURCES[source].title.split(":")[0]}, ${at}`;

/**
 * What the checker says about Italian written the Italy way, beside the Swiss
 * official way. Every rule is a tip (`dispreferred`): the Istruzioni are rules
 * for official texts, and an Italy form is understood everywhere in Ticino.
 */
export const IT_CH_RULES: readonly VarietyRule[] = [
  {
    match: /(?<!\d)(?:[01]?\d|2[0-4]):[0-5]\d(?!\d)/u,
    display: "ore 14:30",
    severity: "dispreferred",
    reason: `Swiss official Italian writes a time with a point: alle ore 14.30 (${cite("istruzioni", "n. 7")}).`,
    suggest: "14.30",
    fix: { from: ":", to: "." },
  },
  {
    match: /(?:fr\.|CHF)\s?\d+,\d{2}(?!\d)|\d+,\d{2}\s?(?:fr\.|CHF|franchi)/iu,
    display: "fr. 12,50",
    severity: "dispreferred",
    reason: `Francs and centesimi take a point: 12.50 franchi, fr. 12.50 (${cite("istruzioni", "n. 18")}).`,
    suggest: "fr. 12.50",
  },
  {
    match: /(?<![\d.])\d{1,3}(?:\.\d{3})+(?![\d.])/u,
    display: "100.000",
    severity: "dispreferred",
    reason: `Thousands are grouped with a (non-breaking) space, not a point: 100 000 (${cite("istruzioni", "n. 19")}).`,
    suggest: "100 000",
  },
  {
    match: "patente di guida",
    severity: "dispreferred",
    origin: "Italy",
    reason: `Understood, but the Swiss term is «licenza di condurre» (${cite("ch-ch", "Ottenere la licenza di condurre")}).`,
    suggest: "licenza di condurre",
  },
  {
    match: "codice di avviamento postale",
    severity: "dispreferred",
    origin: "Italy",
    reason: `In Switzerland the postcode is the «numero postale di avviamento» (NPA) (${cite("wikipedia", "L'influsso delle istituzioni pubbliche")}).`,
    suggest: "NPA",
  },
];

/** Everything above as the pack contract's `WrittenConventions`. */
export const IT_CH_WRITTEN: WrittenConventions = {
  conventions: IT_CH_CONVENTIONS,
  words: IT_CH_WORDS.map((w): RegionalWord => ({ regional: w.swiss, elsewhere: w.italy, category: w.category, source: w.source, at: w.at })),
  sources: IT_CH_SOURCES,
};
