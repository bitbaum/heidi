import type { VarietyRule, WrittenConventions } from "../pack.ts";

/**
 * SWISS STANDARD GERMAN, AS SWITZERLAND WRITES IT (A09).
 *
 * The owner's requirement (2026-12-16): the High German course is Swiss
 * Standard German in every convention — from how an e-mail opens and closes,
 * through the words, to the absence of ß. Germany's German labelled Swiss is
 * the same failure as Bernese labelled Zurich, and the learner cannot see it.
 *
 * EVERY ENTRY CITES WHERE IT IS WRITTEN DOWN, with the section, and nothing
 * here is from memory. The sources are the Swiss Federal Chancellery's own
 * house rules for German, which are the closest thing Switzerland has to an
 * official statement of its written conventions:
 *
 * - Schreibweisungen (2nd ed. 2013, corrected 2015), cited by Randziffer (Rz.).
 * - Rechtschreibleitfaden (4th ed. 2017).
 * - Merkblatt Behördenbriefe, long version (as of 15 August 2012).
 *
 * They are written for the federal administration; where the Schreibweisungen
 * say a form is not allowed «für amtliche Texte», the rule here says so too
 * rather than claiming more. The Helvetism list is the guide's own (Rz. 362),
 * which it calls «weder vollständig noch exklusiv»: the Germany-side words
 * «kommen teilweise auch in schweizerischen Texten vor». So a Germany word is
 * `dispreferred` here — a tip with the Swiss form, never an error — except
 * where the Zurich course already holds it as foreign (`gsw-zh.ts`).
 *
 * HOW IT IS USED. These rules join the course's pack rules, so the one checker
 * (`variety/check.ts`) applies them to model output (blocking at `foreign`),
 * to a learner's writing (showing everything), and the course's own lines
 * are tested to pass even the tips (`de-ch-conventions.test.ts`).
 */

export type ConventionSource = { id: SourceId; title: string; url: string; edition: string };
export type SourceId = "schreibweisungen" | "rechtschreibleitfaden" | "behoerdenbriefe" | "helvetismen";

export const CONVENTION_SOURCES: Record<SourceId, ConventionSource> = {
  schreibweisungen: {
    id: "schreibweisungen",
    title: "Schweizerische Bundeskanzlei: Schreibweisungen. Weisungen der Bundeskanzlei zur Schreibung und zu Formulierungen in den deutschsprachigen amtlichen Texten des Bundes",
    url: "https://www.bk.admin.ch/dam/de/sd-web/YVHazXZRkqKn/schreibweisungen.pdf",
    edition: "2., aktualisierte Auflage 2013 (korrigierte Ausgabe 2015)",
  },
  rechtschreibleitfaden: {
    id: "rechtschreibleitfaden",
    title: "Schweizerische Bundeskanzlei: Leitfaden zur deutschen Rechtschreibung",
    url: "https://www.bk.admin.ch/dam/de/sd-web/GApRW2tzdhqZ/rechtschreibleitfaden-2017.pdf",
    edition: "4. Auflage 2017",
  },
  helvetismen: {
    id: "helvetismen",
    title: "Wikipedia: Liste von Helvetismen (secondary: a sourced list, not an authority; entries it marks dialectal, colloquial, dated or regional are left out)",
    url: "https://de.wikipedia.org/wiki/Liste_von_Helvetismen",
    edition: "read 2026-12-16",
  },
  behoerdenbriefe: {
    id: "behoerdenbriefe",
    title: "Schweizerische Bundeskanzlei: Merkblatt Behördenbriefe (Langfassung)",
    url: "https://www.bk.admin.ch/dam/de/sd-web/XWeMahlRYRh8/merkblatt-behoerdenbriefe-langfassung.pdf",
    edition: "Stand 15. August 2012",
  },
};

export type ConventionTopic = "spelling" | "quotes" | "numbers" | "money" | "time" | "date" | "letters";

/** One convention as a learner is taught it: what Switzerland writes, and where that is written down. */
export type Convention = {
  id: string;
  topic: ConventionTopic;
  /** The rule in English, for the learner. */
  rule: string;
  /** Written the Swiss way. */
  right: readonly string[];
  /** The way it is written in Germany, or the outdated way. */
  wrong?: readonly string[];
  source: SourceId;
  /** Section of the source: a Randziffer or a heading. */
  at: string;
  /** The source's own words, short. */
  quote: string;
};

export const CONVENTIONS: readonly Convention[] = [
  {
    id: "no-eszett",
    topic: "spelling",
    rule: "Switzerland does not write ß. Write ss instead: Strasse, Grüsse, gross, schliessen.",
    right: ["Strasse", "Freundliche Grüsse", "gross"],
    wrong: ["Straße", "Freundliche Grüße", "groß"],
    source: "rechtschreibleitfaden",
    at: "Einleitung, Abweichungen vom amtlichen Regelwerk",
    quote: "Dieser Buchstabe wurde in der Schweiz seit den 1950er-Jahren langsam verdrängt und wird seit den 1970er-Jahren nicht mehr geschrieben. Man schreibt stattdessen Doppel-s: ss.",
  },
  {
    id: "guillemets",
    topic: "quotes",
    rule: "Quotation marks are « », pointing outwards, with a space before « and after » (none before a following punctuation mark). Germany's » « is not allowed in Swiss official texts.",
    right: ["Die Stiftung «Zukunft für Schweizer Fahrende»."],
    wrong: ["Die Stiftung »Zukunft für Schweizer Fahrende«.", "Die Stiftung „Zukunft für Schweizer Fahrende“."],
    source: "schreibweisungen",
    at: "Rz. 202",
    quote: "Die in Deutschland übliche Schreibung » « ist in der Schweiz für amtliche Texte nicht zulässig.",
  },
  {
    id: "thousands",
    topic: "numbers",
    rule: "Group digits in threes with a (non-breaking) space: 22 333, 1 222 333. A four-digit number stays together: 1234. Not with points or commas; the apostrophe (1'000) is the older way.",
    right: ["1234", "22 333", "1 222 333"],
    wrong: ["1.234", "22.333", "1,222,333"],
    source: "schreibweisungen",
    at: "Rz. 512",
    quote: "Die früher gebräuchliche Schreibung mit Apostroph sollte nicht mehr angewendet werden […]. Nicht korrekt ist die Gliederung mit Punkten oder Kommas.",
  },
  {
    id: "decimal",
    topic: "numbers",
    rule: "Decimals take a comma (88,5 m), but money takes a point between the unit and the subunit.",
    right: ["88,5 m", "Fr. 15.40"],
    wrong: ["88.5 m"],
    source: "schreibweisungen",
    at: "Rz. 514",
    quote: "Dezimalstellen werden durch das Dezimalkomma abgetrennt. Bei Geldbeträgen ist zwischen der Währungseinheit und der Untereinheit anstelle des Dezimalkommas der Dezimalpunkt zu setzen.",
  },
  {
    id: "francs",
    topic: "money",
    rule: "Francs and Rappen are separated by a point: Fr. 15.40. With no Rappen, a dash replaces the zeros: Fr. 20.–. Written after the amount, the unit needs no dash: 20 Franken.",
    right: ["Fr. 15.40", "Fr. 20.–", "20 Franken"],
    wrong: ["Fr. 15,40", "15,40 Fr."],
    source: "schreibweisungen",
    at: "Rz. 543",
    quote: "Zwischen Franken- und Rappenzahl steht ein Punkt. Fehlt die Rappenangabe, so steht anstelle der Nullen ein Gedankenstrich.",
  },
  {
    id: "clock",
    topic: "time",
    rule: "Times use the 24-hour clock with a point, never a colon: 7 Uhr, 7.33 Uhr, 14.30 Uhr. Leave out the leading zero before 10 (07.33 only in lists).",
    right: ["7 Uhr", "7.33 Uhr", "14.30 Uhr"],
    wrong: ["14:30 Uhr", "7:33 Uhr"],
    source: "schreibweisungen",
    at: "Rz. 533",
    quote: "Zwischen den Stunden und den Minuten steht ein Punkt (kein Doppelpunkt).",
  },
  {
    id: "date",
    topic: "date",
    rule: "Dates go day, month, year. In running text the month is written out: 2. September 2006; shortened: 2. Sept. 2006, the year always with four digits.",
    right: ["2. September 2006", "2. Sept. 2006"],
    source: "schreibweisungen",
    at: "Rz. 534–536",
    quote: "In Texten ist die Reihenfolge für Daten: Tag / Monat / Jahr. Bei Datumsangaben im Fliesstext ist der Monatsname immer auszuschreiben.",
  },
  {
    id: "letter-pair",
    topic: "letters",
    rule: "A polite letter or e-mail opens «Sehr geehrte Frau Kunz» / «Sehr geehrter Herr Kunz» and closes «Freundliche Grüsse». Opening and closing must match in tone.",
    right: ["Sehr geehrte Frau Kunz", "Freundliche Grüsse"],
    source: "behoerdenbriefe",
    at: "Anrede und Grussformel",
    quote: "Mit der höflichen Anrede «Sehr geehrte Frau Kunz» und der Grussformel «Freundliche Grüsse» können Sie kaum fehlgehen.",
  },
  {
    id: "letter-close-friendly",
    topic: "letters",
    rule: "To someone you know well, or are on «du» with: «Lieber Herr Sutter», or «Sehr geehrte Frau Präsidentin, liebe Monika».",
    right: ["Lieber Herr Sutter", "Sehr geehrte Frau Präsidentin, liebe Monika"],
    source: "behoerdenbriefe",
    at: "Anrede und Grussformel",
    quote: "In solchen Fällen sind Anreden wie «Lieber Herr Sutter» oder «Sehr geehrte Frau Präsidentin, liebe Monika» angebracht.",
  },
  {
    id: "letter-outdated",
    topic: "letters",
    rule: "Old formulas such as «Wir versichern Sie unserer vorzüglichen Hochachtung» are outdated; «Herr Pfister» alone, without «Sehr geehrter», sounds authoritarian.",
    right: ["Freundliche Grüsse"],
    wrong: ["Wir versichern Sie unserer vorzüglichen Hochachtung", "Herr Pfister,"],
    source: "behoerdenbriefe",
    at: "Anrede und Grussformel",
    quote: "«Wir versichern Sie unserer vorzüglichen Hochachtung» und vergleichbare Formeln sind überholt. Autoritär und überheblich tönt die Anrede «Herr Pfister».",
  },
];

/** A word Switzerland writes, and the one used in Germany instead. */
export type SwissWord = {
  swiss: string;
  germany: string;
  /** Inflected Germany forms to catch as well (a whole-word match finds only the form given). */
  germanyForms?: readonly string[];
  category: "everyday" | "work" | "administration" | "transport" | "health" | "food" | "home" | "school";
  source: SourceId | "zurich-course";
  at: string;
};

/**
 * The Federal Chancellery's own examples (Schreibweisungen Rz. 362), the ones
 * a learner meets outside a ministry. Left out: terms of treaties and law
 * (Depositar, Vernehmlassung, Mutation in its HR sense), where a learner is
 * better served by the Zurich course's everyday words.
 */
export const SWISS_WORDS: readonly SwissWord[] = [
  { swiss: "Ferien", germany: "Urlaub", category: "work", source: "schreibweisungen", at: "Rz. 362" },
  { swiss: "Spital", germany: "Krankenhaus", germanyForms: ["Krankenhauses", "Krankenhäuser", "Krankenhäusern"], category: "health", source: "schreibweisungen", at: "Rz. 362" },
  { swiss: "parkieren", germany: "parken", germanyForms: ["parkt", "parkte", "geparkt"], category: "transport", source: "schreibweisungen", at: "Rz. 362" },
  { swiss: "innert", germany: "binnen", category: "administration", source: "schreibweisungen", at: "Rz. 362" },
  { swiss: "Traktandenliste", germany: "Tagesordnung", category: "work", source: "schreibweisungen", at: "Rz. 362" },
  { swiss: "Traktandum", germany: "Tagesordnungspunkt", category: "work", source: "schreibweisungen", at: "Rz. 362" },
  { swiss: "Helikopter", germany: "Hubschrauber", category: "transport", source: "schreibweisungen", at: "Rz. 362" },
  { swiss: "Lastwagen", germany: "Lastkraftwagen", germanyForms: ["Lkw", "LKW"], category: "transport", source: "schreibweisungen", at: "Rz. 362" },
  { swiss: "Motorfahrzeug", germany: "Kraftfahrzeug", germanyForms: ["Kfz"], category: "transport", source: "schreibweisungen", at: "Rz. 362" },
  { swiss: "Konsument", germany: "Verbraucher", germanyForms: ["Verbraucherin", "Verbrauchern"], category: "everyday", source: "schreibweisungen", at: "Rz. 362" },
  { swiss: "Redaktor", germany: "Redakteur", germanyForms: ["Redakteurin"], category: "work", source: "schreibweisungen", at: "Rz. 362" },
  { swiss: "speditiv", germany: "zügig", category: "work", source: "schreibweisungen", at: "Rz. 362" },
  // Everyday words from Wikipedia's sourced list (secondary), left out where
  // the page marks them dialectal, colloquial, dated or regional, or where the
  // Germany word is ALSO normal in Swiss writing (Frühstück, Abendessen,
  // Croissant, Entscheidung, Angebot, Hausschuhe: three course lines use it) or means something else here
  // (umziehen: also «sich umziehen»; Personalausweis: a staff badge in Swiss
  // usage). A tip that nags a correct Swiss writer is worse than none.
  { swiss: "Trottoir", germany: "Gehweg", germanyForms: ["Gehwege", "Gehwegen"], category: "transport", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Pneu", germany: "Autoreifen", category: "transport", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Einstellhalle", germany: "Tiefgarage", germanyForms: ["Tiefgaragen"], category: "transport", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Trottinett", germany: "Tretroller", category: "transport", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Vortritt", germany: "Vorfahrt", category: "transport", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Kontrollschild", germany: "Nummernschild", germanyForms: ["Nummernschilder"], category: "transport", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Führerausweis", germany: "Führerschein", germanyForms: ["Führerscheins"], category: "administration", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Billett", germany: "Fahrkarte", germanyForms: ["Fahrkarten"], category: "transport", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Retourbillett", germany: "Rückfahrkarte", germanyForms: ["Rückfahrkarten"], category: "transport", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Perron", germany: "Bahnsteig", germanyForms: ["Bahnsteigs", "Bahnsteige"], category: "transport", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Kondukteur", germany: "Schaffner", germanyForms: ["Schaffnerin"], category: "transport", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Tram", germany: "Strassenbahn", germanyForms: ["Strassenbahnen"], category: "transport", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Glace", germany: "Speiseeis", category: "food", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Poulet", germany: "Hähnchen", category: "food", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Randen", germany: "rote Bete", category: "food", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Thon", germany: "Thunfisch", category: "food", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Zucchetti", germany: "Zucchini", category: "food", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Kartoffelstock", germany: "Kartoffelpüree", category: "food", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Panaché", germany: "Radler", category: "food", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Hahnenwasser", germany: "Leitungswasser", category: "food", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "grillieren", germany: "grillen", germanyForms: ["grillt", "gegrillt"], category: "food", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Coiffeur", germany: "Friseur", germanyForms: ["Friseurin", "Friseure"], category: "everyday", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Detailhandel", germany: "Einzelhandel", category: "work", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Aktion", germany: "Sonderangebot", germanyForms: ["Sonderangebote"], category: "everyday", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Papeterie", germany: "Schreibwarenhandlung", category: "everyday", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Harass", germany: "Getränkekiste", germanyForms: ["Getränkekisten"], category: "everyday", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Reservation", germany: "Reservierung", germanyForms: ["Reservierungen"], category: "everyday", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Abwart", germany: "Hausmeister", germanyForms: ["Hausmeisterin"], category: "home", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Estrich", germany: "Dachboden", category: "home", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Lavabo", germany: "Waschbecken", category: "home", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Pyjama", germany: "Schlafanzug", category: "home", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Storen", germany: "Jalousie", germanyForms: ["Jalousien", "Markise", "Markisen"], category: "home", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Türfalle", germany: "Türklinke", category: "home", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Tumbler", germany: "Wäschetrockner", category: "home", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Spannteppich", germany: "Teppichboden", category: "home", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Renovation", germany: "Renovierung", germanyForms: ["Renovierungen"], category: "home", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Pult", germany: "Schreibtisch", germanyForms: ["Schreibtische"], category: "work", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Leerschlag", germany: "Leerzeichen", category: "work", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Unterbruch", germany: "Unterbrechung", category: "work", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Pikettdienst", germany: "Bereitschaftsdienst", category: "work", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Wissenschafter", germany: "Wissenschaftler", germanyForms: ["Wissenschaftlerin"], category: "work", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Betreibung", germany: "Zwangsvollstreckung", category: "administration", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Sackgeld", germany: "Taschengeld", category: "everyday", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Steueramt", germany: "Finanzamt", category: "administration", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Einwohnerkontrolle", germany: "Einwohnermeldeamt", category: "administration", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Notfallstation", germany: "Notaufnahme", category: "health", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Gebärsaal", germany: "Kreisssaal", category: "health", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Maturand", germany: "Abiturient", germanyForms: ["Abiturientin"], category: "school", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Schulthek", germany: "Schulranzen", category: "school", source: "helvetismen", at: "Liste von Helvetismen" },
  { swiss: "Schulreise", germany: "Klassenfahrt", category: "school", source: "helvetismen", at: "Liste von Helvetismen" },
];

/** «das E-Mail» (Rz. 362): the gender, not the word, is Swiss. */
export const SWISS_GENDERS: readonly { word: string; swiss: string; germany: string; source: SourceId; at: string }[] = [
  { word: "E-Mail", swiss: "das E-Mail", germany: "die E-Mail", source: "schreibweisungen", at: "Rz. 362" },
  { word: "SMS", swiss: "das SMS", germany: "die SMS", source: "helvetismen", at: "Grammatik, Genus" },
  { word: "Tram", swiss: "das Tram", germany: "die Tram", source: "helvetismen", at: "Grammatik, Genus" },
];

const SHORT: Record<SourceId, string> = {
  schreibweisungen: "Federal Chancellery, Schreibweisungen",
  helvetismen: "Wikipedia, Liste von Helvetismen",
  rechtschreibleitfaden: "Federal Chancellery, Rechtschreibleitfaden",
  behoerdenbriefe: "Federal Chancellery, Merkblatt Behördenbriefe",
};
const cite = (s: SourceId, at: string) => `${SHORT[s]}, ${at}`;

/** The conventions the checker can see in text, as rules. */
export const CONVENTION_RULES: readonly VarietyRule[] = [
  {
    match: /[„“]|»[^«»\n]{1,200}«/u,
    display: "„…“ or »…«",
    severity: "foreign",
    reason: `Germany's quotation marks. Switzerland writes « » (${cite("schreibweisungen", "Rz. 202")}).`,
    origin: "Germany",
    suggest: "«…»",
  },
  {
    match: /(?<![\d.,])\d{1,3}(?:(?:\.\d{3})+|(?:,\d{3}){2,})(?![\d.,])/u,
    display: "1.000",
    severity: "foreign",
    reason: `Thousands are not grouped with points in Switzerland; use a space: 22 333 (${cite("schreibweisungen", "Rz. 512")}).`,
    origin: "Germany",
    suggest: "22 333",
  },
  {
    match: /(?<!\d)(?:[01]?\d|2[0-4]):[0-5]\d(?=\s*Uhr)/u,
    display: "14:30 Uhr",
    severity: "foreign",
    reason: `A Swiss time takes a point, never a colon: 14.30 Uhr (${cite("schreibweisungen", "Rz. 533")}).`,
    suggest: "14.30 Uhr",
    fix: { from: ":", to: "." },
  },
  {
    match: /(?:Fr\.|CHF)\s?\d+,\d{2}(?!\d)|\d+,\d{2}\s?(?:Fr\.|CHF|Franken)/u,
    display: "Fr. 15,40",
    severity: "foreign",
    reason: `Francs and Rappen are separated by a point: Fr. 15.40 (${cite("schreibweisungen", "Rz. 543")}).`,
    suggest: "Fr. 15.40",
  },
  {
    match: /(?<![\d'’])\d{1,3}(?:['’]\d{3})+(?![\d'’])/u,
    display: "1'000",
    severity: "dispreferred",
    reason: `Still seen, but the federal style is a space: 22 333 (${cite("schreibweisungen", "Rz. 512")}).`,
    suggest: "22 333",
  },
  {
    match: /vorzüglichen\s+Hochachtung|Hochachtungsvoll/iu,
    display: "Hochachtungsvoll",
    severity: "dispreferred",
    reason: `An outdated closing. Write «Freundliche Grüsse» (${cite("behoerdenbriefe", "Anrede und Grussformel")}).`,
    suggest: "Freundliche Grüsse",
  },
  {
    match: /\bdie\s+(SMS|Tram)\b/u,
    display: "die SMS / die Tram",
    severity: "dispreferred",
    reason: `Switzerland says «das SMS», «das Tram» (${cite("helvetismen", "Grammatik, Genus")}).`,
    origin: "Germany",
  },
  {
    match: /\bdie\s+E-Mail\b/u,
    display: "die E-Mail",
    severity: "dispreferred",
    reason: `Switzerland says «das E-Mail» (${cite("schreibweisungen", "Rz. 362")}).`,
    origin: "Germany",
    suggest: "das E-Mail",
  },
  ...SWISS_WORDS.flatMap((w): VarietyRule[] =>
    [w.germany, ...(w.germanyForms ?? [])].map((form) => ({
      match: form,
      severity: "dispreferred" as const,
      reason: `Used in Germany. Swiss Standard German says «${w.swiss}» (${cite(w.source as SourceId, w.at)}).`,
      origin: "Germany",
      suggest: w.swiss,
    })),
  ),
];

/**
 * Everything above as the pack contract's `WrittenConventions`: what the
 * engine's convention questions and writing lessons read. A Germany word is
 * `elsewhere`, never «wrong» (see the note on Rz. 362 at the top).
 */
export const DE_CH_WRITTEN: WrittenConventions = {
  conventions: CONVENTIONS,
  words: SWISS_WORDS.map((w) => ({ regional: w.swiss, elsewhere: w.germany, category: w.category, source: w.source, at: w.at })),
  sources: { ...CONVENTION_SOURCES, "zurich-course": { title: "Heidi", url: "" } },
};
