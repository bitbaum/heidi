/**
 * MARKET FIGURES AND LISTS PER INDUSTRY, read on 2026-12-31.
 *
 * Every number was read in the document its `url` opens (BFS, SEM, SECO, SIF
 * and fide publish them as PDF or XLSX; the file itself was read, not a search
 * result). `quote` is the sentence or the table cell. Where a figure is a sum
 * of NOGA divisions, `quote` names every addend and `note` says it is a sum.
 *
 * Two things to know before comparing:
 * - STATENT counts jobs («Beschäftigte» at the level of the enterprise), not
 *   people, as of December. The first figure of each industry is its headline.
 * - SECO's shares of foreign workers include cross-border commuters and
 *   short-stay permits, and cover a whole NOGA section, which is often wider
 *   than the industry here; each `note` says how.
 *
 * The BFS allows reproduction with the source named for non-commercial use
 * (imprint of «Sprachen bei der Arbeit», 2026): these are for the back office.
 */

import type { Figure, LeadSource } from "../../kits/crm/segments.ts";
import type { IndustryId } from "../../situations/industries/names.ts";

const SEEN = "2026-12-31";

/** BFS press release of 20.08.2026, table T2 (enterprises by NOGA division). */
const STATENT = { area: "CH", year: 2024, source: "BFS, STATENT", url: "https://dam-api.bfs.admin.ch/hub/api/dam/assets/36734306/master", seen: SEEN } as const;
/** 22nd report on the free movement of persons, 25.06.2026, chart A 1.12. */
const SECO_URL = "https://www.seco.admin.ch/dam/de/sd-web/OApVoo89AUQX/22.%20Observatoriumsbericht%20zum%20FZA_SECO_2026_DE.pdf";
const SECO = { unit: "%", area: "CH", year: 2025, source: "SECO, 22. Observatoriumsbericht (Daten: BFS, ETS)", url: SECO_URL, seen: SEEN } as const;
/** «Sprachen bei der Arbeit», BFS 2026. */
const WORK_LANGUAGES = { unit: "%", area: "CH", year: 2024, url: "https://dam-api.bfs.admin.ch/hub/api/dam/assets/36630116/master", seen: SEEN } as const;
const SEM = { unit: "Personen", year: 2025, source: "SEM, Einbürgerungen", seen: SEEN } as const;

const WITH_COMMUTERS = "Mit Grenzgängern und Kurzaufenthaltern.";

export const INDUSTRY_FIGURES: Partial<Record<IndustryId, readonly Figure[]>> = {
  finance: [
    { label: "Banken", value: 230, unit: "Banken", area: "CH", year: 2024, source: "SNB, in: SIF, Kennzahlen zum Finanzstandort Schweiz 2026", url: "https://www.sif.admin.ch/dam/de/sd-web/iwKtRqzjc946/kennzahlen-sif-2026-de.pdf", quote: "Anzahl Banken in der Schweiz | Total | 2024 => 230", seen: SEEN, note: "Die Raiffeisenbanken zählen zusammen als eine Bank. Dazu 195 Versicherer (2024, FINMA, gleiches Dokument)." },
    { label: "Beschäftigte bei Finanzdienstleistern und Versicherungen", value: 191962, unit: "Beschäftigte", ...STATENT, quote: "2024, Beschäftigte | 64 Erbringung von Finanzdienstleistungen => 127'627 | 65 Versicherungen, Rückversicherungen und Pensionskassen => 64'335", note: "Summe der zwei Abteilungen. 64 umfasst mehr als Banken, 65 auch Pensionskassen. Ohne verbundene Tätigkeiten wie Vermögensverwalter und Makler (66: 89'115)." },
    { label: "Ausländische Arbeitskräfte in Finanz und Versicherung", value: 26, ...SECO, quote: "A 1.12 | Finanz- und Versicherungsdienstleistungen (K) | Total ausländische Arbeitskräfte => 26%", note: `${WITH_COMMUTERS} Unter dem Durchschnitt aller Branchen (35 %).` },
    { label: "Erwerbstätige in Finanz und Versicherung, die bei der Arbeit mehrere Sprachen sprechen", value: 42, ...WORK_LANGUAGES, source: "BFS, Strukturerhebung", quote: "«Information und Kommunikation» und «Erbringung von Finanz- und Versicherungsdienstleistungen» arbeiten den höchsten Anteil Mehrsprachiger (44% bzw. 42%).", note: "Üblicherweise mindestens zwei Sprachen; welche, steht dort nicht. Hochdeutsch und Schweizerdeutsch zählen als eine." },
  ],
  tech: [
    { label: "Unternehmen für Informatik und Informationsdienste", value: 20474, unit: "Unternehmen", ...STATENT, quote: "62 - 63 Informationstechnologische und Informationsdienstleistungen | Unternehmen 2024 => 20'474", note: "Mit Einzelfirmen. Ohne Informatikabteilungen anderer Branchen." },
    { label: "Beschäftigte in Informatik und Informationsdiensten", value: 139414, unit: "Beschäftigte", ...STATENT, quote: "62 - 63 Informationstechnologische und Informationsdienstleistungen | Beschäftigte 2024 => 139'414", note: "Alle Berufe in diesen Firmen, nicht alle Informatikerinnen und Informatiker der Schweiz." },
    { label: "Ausländische Arbeitskräfte in Information und Kommunikation", value: 34, ...SECO, quote: "A 1.12 | Information und Kommunikation (J) | Total ausländische Arbeitskräfte => 34%", note: `${WITH_COMMUTERS} Ganzer Abschnitt J: auch Verlage, Medien und Telekommunikation.` },
    { label: "Erwerbstätige in Information und Kommunikation, die bei der Arbeit mehrere Sprachen sprechen", value: 44, ...WORK_LANGUAGES, source: "BFS, Strukturerhebung", quote: "«Information und Kommunikation» und «Erbringung von Finanz- und Versicherungsdienstleistungen» arbeiten den höchsten Anteil Mehrsprachiger (44% bzw. 42%).", note: "Üblicherweise mindestens zwei Sprachen; welche, steht dort nicht. Hochdeutsch und Schweizerdeutsch zählen als eine. Mit Medien und Telekommunikation." },
  ],
  pharma: [
    { label: "Unternehmen der Pharmaindustrie", value: 343, unit: "Unternehmen", ...STATENT, quote: "21 Herstellung von pharmazeutischen Erzeugnissen | Unternehmen 2024 => 343", note: "Nur Herstellung. Dazu 845 Unternehmen in Chemie und Mineralölverarbeitung (19 - 20)." },
    { label: "Beschäftigte der Pharmaindustrie", value: 57696, unit: "Beschäftigte", ...STATENT, quote: "21 Herstellung von pharmazeutischen Erzeugnissen | Beschäftigte 2024 => 57'696", note: "Dazu 28'040 in Chemie und Mineralölverarbeitung (19 - 20)." },
    { label: "Ausländische Arbeitskräfte in Chemie und Pharma", value: 59, ...SECO, year: 2024, source: "SECO, 22. Observatoriumsbericht (Daten: BFS, Strukturerhebung und Grenzgängerstatistik)", quote: "A3 | Chemie, Pharma (19-21) | Total ausländische Arbeitskräfte => 59%", note: "Mit Grenzgängern. Chemie und Pharma zusammen." },
    { label: "Grenzgängerinnen und Grenzgänger aus dem EU/EFTA-Raum in Chemie und Pharma", value: 23, ...SECO, year: 2024, source: "SECO, 22. Observatoriumsbericht (Daten: BFS, Strukturerhebung und Grenzgängerstatistik)", quote: "A3 | Chemie, Pharma (19-21) | Grenzg. => 23%", note: "Anteil an allen Beschäftigten der Branche; in den 59 % enthalten, nicht dazuzählen." },
  ],
  retail: [
    { label: "Unternehmen im Detailhandel", value: 33562, unit: "Unternehmen", ...STATENT, quote: "47 Detailhandel (ohne Handel mit Motorfahrzeugen) | Unternehmen 2024 => 33'562", note: "Unternehmen, nicht Filialen." },
    { label: "Beschäftigte im Detailhandel", value: 335144, unit: "Beschäftigte", ...STATENT, quote: "47 Detailhandel (ohne Handel mit Motorfahrzeugen) | Beschäftigte 2024 => 335'144", note: "Viele in Teilzeit: 250'065 Vollzeitstellen." },
    { label: "Ausländische Arbeitskräfte im Handel", value: 36, ...SECO, quote: "A 1.12 | Handel (G) | Total ausländische Arbeitskräfte => 36%", note: `${WITH_COMMUTERS} Ganzer Handel: auch Grosshandel und Autogewerbe.` },
    { label: "Grenzgängerinnen und Grenzgänger im Handel", value: 52600, ...SECO, unit: "Personen", source: "SECO, 22. Observatoriumsbericht (Daten: BFS, Grenzgängerstatistik)", quote: "daneben zählen der Handel (52 600; 13 Prozent)", note: "Ganzer Handel, nicht nur Detailhandel. Die 13 % sind der Anteil an allen Grenzgängern. Werte 2025 provisorisch." },
  ],
  logistics: [
    { label: "Unternehmen in Transport, Lagerei und Post", value: 14094, unit: "Unternehmen", ...STATENT, quote: "2024, Unternehmen | 49 Landverkehr => 11'608 | 50 - 51 Schifffahrt und Luftfahrt => 378 | 52 Lagerei => 1'683 | 53 Post-, Kurier- und Expressdienste => 425", note: "Summe der vier Zeilen. Mit Personenverkehr wie Bahn, Bus und Taxi." },
    { label: "Beschäftigte in Transport, Lagerei und Post", value: 261849, unit: "Beschäftigte", ...STATENT, quote: "2024, Beschäftigte | 49 Landverkehr => 147'255 | 50 - 51 Schifffahrt und Luftfahrt => 22'605 | 52 Lagerei => 49'090 | 53 Post-, Kurier- und Expressdienste => 42'899", note: "Summe der vier Zeilen. Mit Personenverkehr." },
    { label: "Ausländische Arbeitskräfte in Verkehr und Lagerei", value: 38, ...SECO, quote: "A 1.12 | Verkehr und Lagerei (H) | Total ausländische Arbeitskräfte => 38%", note: WITH_COMMUTERS },
  ],
  public: [
    { label: "Politische Gemeinden", value: 2110, unit: "Gemeinden", area: "CH", year: 2026, source: "BFS, Amtliches Gemeindeverzeichnis", url: "https://www.agvchapp.bfs.admin.ch/de/state/results?SnapshotDate=01.01.2026", quote: "Gemeindestand am 01.01.2026, basierend auf offiziellem Gemeindestand vom 01.01.2026. (2’110 Einträge)", seen: SEEN, note: "Ohne Kantone, Bund, Bezirke und Schulgemeinden." },
    { label: "Beschäftigte der öffentlichen Verwaltung", value: 492887, unit: "Beschäftigte", ...STATENT, quote: "84 Öffentliche Verwaltung | Beschäftigte 2024 => 492'887", note: "Bund, Kantone und Gemeinden zusammen, auf Ebene der Unternehmen gezählt: 2'527 Einheiten. Viele in Teilzeit: 358'606 Vollzeitstellen." },
    { label: "Ausländische Arbeitskräfte in der öffentlichen Verwaltung", value: 12, ...SECO, quote: "A 1.12 | Öffentliche Verwaltung (O) | Total ausländische Arbeitskräfte => 12%", note: `${WITH_COMMUTERS} Der tiefste Wert aller Branchen.` },
  ],
  hospitality: [
    { label: "Unternehmen im Gastgewerbe", value: 27991, unit: "Unternehmen", ...STATENT, quote: "2024, Unternehmen | 55 Beherbergung => 5'091 | 56 Gastronomie => 22'900", note: "Summe der zwei Zeilen. Beherbergung ist mehr als Hotels." },
    { label: "Beschäftigte im Gastgewerbe", value: 255230, unit: "Beschäftigte", ...STATENT, quote: "2024, Beschäftigte | 55 Beherbergung => 76'499 | 56 Gastronomie => 178'731", note: "Summe der zwei Zeilen. Stand Dezember." },
    { label: "Ausländische Arbeitskräfte im Gastgewerbe", value: 59, ...SECO, quote: "A 1.12 | Gastgewerbe (I) | Total ausländische Arbeitskräfte => 59%", note: `${WITH_COMMUTERS} Der höchste Wert aller Branchen. Das BFS nennt für 2024 aus einer anderen Erhebung (SAKE) 49,2 %.` },
  ],
  construction: [
    { label: "Unternehmen im Baugewerbe", value: 50651, unit: "Unternehmen", ...STATENT, quote: "2024, Unternehmen | 41 - 42 Hoch- und Tiefbau => 10'406 | 43 Vorbereitende Baustellenarbeiten, Bauinstallation und sonstiges Ausbaugewerbe => 40'245", note: "Summe der zwei Zeilen. Vier von fünf gehören zum Ausbau (Maler, Elektro, Sanitär und andere)." },
    { label: "Beschäftigte im Baugewerbe", value: 362391, unit: "Beschäftigte", ...STATENT, quote: "2024, Beschäftigte | 41 - 42 Hoch- und Tiefbau => 108'462 | 43 Vorbereitende Baustellenarbeiten, Bauinstallation und sonstiges Ausbaugewerbe => 253'929", note: "Summe der zwei Zeilen. Der Personalverleih (78) ist eine eigene Zeile und nicht dabei." },
    { label: "Ausländische Arbeitskräfte im Baugewerbe", value: 43, ...SECO, quote: "A 1.12 | Baugewerbe (F) | Total ausländische Arbeitskräfte => 43%", note: `${WITH_COMMUTERS} Das BFS nennt für 2024 aus einer anderen Erhebung (SAKE) 38,0 %.` },
  ],
};

const FEDERAL_TERMS = "«Für die Reproduktion jeglicher Elemente ist die schriftliche Zustimmung der Urheberrechtsträger im Voraus einzuholen.»";
const NO_TERMS = "Auf der Seite stehen keine Bedingungen; vor einem Import beim Verband nachfragen.";

export const INDUSTRY_SOURCES: Partial<Record<IndustryId, readonly LeadSource[]>> = {
  finance: [
    { label: "FINMA: bewilligte Banken, Wertpapierhäuser und Versicherer", url: "https://www.finma.ch/de/finma-public/bewilligte-institute-personen-und-produkte/", covers: "Listen als XLSX und PDF. Banken und Wertpapierhäuser: 274 mit Name, Ort, Zulassung und Kategorie, ohne Adresse und Telefon; Raiffeisenbanken in einer eigenen Liste. Versicherer: Name und Kategorie (gelesen am 2026-12-31).", terms: `${FEDERAL_TERMS} (finma.ch, Rechtliches)` },
  ],
  tech: [
    { label: "swiss made software: Firmen mit dem Label", url: "https://www.swissmadesoftware.org/en/ajax/company-list", covers: "Alphabetische Liste mit Name, teils Beschreibung, Profil und Website, ohne Telefon. Laut Startseite erhielten seit 2007 über 1500 Firmen das Label; wie viele die Liste heute zeigt, ist nicht gezählt (gelesen am 2026-12-31).", terms: "Texte und Grafiken in anderen Publikationen nur mit vorheriger schriftlicher Zustimmung der swiss made software GmbH (Legal notice)." },
  ],
  pharma: [
    { label: "scienceindustries: Mitgliederverzeichnis (Chemie, Pharma, Life Sciences)", url: "https://scienceindustries.ch/en/portrait/member-directory", covers: "Rund 270 Einträge mit Name, Adresse, meist Telefon und Website; einzelne Firmen mehrfach (Standorte). Auch als CSV (gelesen am 2026-12-31).", terms: "Vervielfältigung nur «for your personal, non-commercial use» (Imprint). Für mehr braucht es das Einverständnis des Verbands." },
  ],
  retail: [
    { label: "Swiss Retail Federation: Mitglieder (Auswahl)", url: "https://www.swiss-retail.ch/mitgliedwerden/mitglieder/", covers: "72 Logos von Mitgliedern, eine Auswahl, ohne Namen als Text und ohne Adressen. Laut Startseite vertritt der Verband über 2300 Unternehmen (gelesen am 2026-12-31).", terms: NO_TERMS },
  ],
  logistics: [
    { label: "SPEDLOGSWISS: Mitglieder (Speditionen und Logistik)", url: "https://www.spedlogswiss.com/deCH/verband/mitglieder", covers: "368 Mitglieder mit Name und Ort, meist mit Adresse, Telefon, E-Mail und Website (gelesen am 2026-12-31).", terms: "«Der Inhalt dieser Website ist urheberrechtlich geschützt» (Impressum); zur Nutzung der Adressen steht nichts." },
  ],
  public: [
    { label: "BFS: Amtliches Gemeindeverzeichnis", url: "https://www.agvchapp.bfs.admin.ch/de", covers: "Alle 2110 Gemeinden (Stand 01.01.2026) mit Kanton, Bezirk, BFS-Nummer und Name, auch als XLSX; ohne Adresse, Telefon und Website (gelesen am 2026-12-31).", terms: `${FEDERAL_TERMS} (admin.ch, Rechtliches)` },
  ],
  hospitality: [
    { label: "Schweiz Tourismus: Unterkunftssuche", url: "https://www.myswitzerland.com/de-ch/unterkuenfte/unterkuenfte-suche/", covers: "2435 Hotels unter 3584 Unterkünften, mit Name, teils Sternen und Beschreibung, filterbar nach Region. Nicht alle Hotels der Schweiz, keine Restaurants (gelesen am 2026-12-31).", terms: "Nutzung für öffentliche oder kommerzielle Zwecke «ohne vorherige schriftliche Zustimmung von Schweiz Tourismus untersagt» (AGB)." },
  ],
  construction: [
    { label: "suissetec industrie: Mitgliederliste (Gebäudetechnik)", url: "https://suissetec.ch/files/PDFs/Mandate/Deutsch/Mitgliederliste%20suissetec%20industrie%20Homepage.pdf", covers: "Kurze Liste (4 Seiten PDF, Stand 08.04.2025) von Gebäudetechnikfirmen mit Name, Adresse und Fachgebiet, ohne Telefon. Nur ein kleiner Teil der Branche (gelesen am 2026-12-31).", terms: "Im Dokument stehen keine Bedingungen; vor einem Import beim Verband nachfragen." },
  ],
};

export const LANGUAGE_FIGURES: readonly Figure[] = [
  { label: "Erwerbstätige, die bei der Arbeit üblicherweise Englisch sprechen", value: 24, ...WORK_LANGUAGES, source: "BFS, Strukturerhebung", quote: "Schweizerdeutsch (61%) und Hochdeutsch (36%) sind dabei am stärksten vertreten, gefolgt von Französisch (28%) und Englisch (24%).", note: "Mehrere Sprachen möglich, die Anteile ergeben mehr als 100 %. Nur 4 % sprechen bei der Arbeit ausschliesslich Englisch. 2014 waren es 18,8 %." },
  { label: "Erwerbstätige, die Englisch bei der Arbeit verwenden", value: 38, ...WORK_LANGUAGES, source: "BFS, Erhebung zur Sprache, Religion und Kultur", quote: "Fast vier von zehn Erwerbstätigen (38%) verwenden Englisch bei der Arbeit, und sei es nur einmal im Jahr. Die grosse Mehrheit (88%) nutzt diese Sprache regelmässig, d. h. mindestens einmal pro Woche.", note: "Auch Lesen und Schreiben. Die 88 % beziehen sich auf die 38 %, nicht auf alle Erwerbstätigen." },
  { label: "Menschen mit anderer Hauptsprache, die bei der Arbeit oder Stellensuche sprachliche Schwierigkeiten haben", value: 25, unit: "%", area: "CH", year: 2024, source: "BFS, Erhebung zur Sprache, Religion und Kultur", url: "https://dam-api.bfs.admin.ch/hub/api/dam/assets/34788128/master", quote: "Anteil Personen mit sprachlichen Schwierigkeiten nach Kontext, 2024 | am Arbeitsplatz oder bei der Stellensuche => 25,0", seen: SEEN, note: "Anteil an den Personen ab 15 Jahren, die keine Lokalsprache als Hauptsprache haben, nicht an der ganzen Bevölkerung." },
  { label: "Einbürgerungen im Jahr", value: 41838, ...SEM, area: "CH", url: "https://www.sem.admin.ch/dam/de/sd-web/zKwp6WdPKyDO/einbuergerungen-jahr.xlsx", quote: "2025 | Total 41838 | wohnhaft in der Schweiz 41134 | wohnhaft im Ausland 704 | ordentliche 33460 | erleichterte 8328 | Wiedereinbürgerungen 50", note: "Vollzogene Einbürgerungen ohne Angabe des Alters; nicht die Zahl der Erwachsenen, die sich vorbereiten." },
  { label: "Einbürgerungen im Jahr", value: 11100, ...SEM, area: "ZH", url: "https://www.sem.admin.ch/dam/de/sd-web/ylaWut7yqOvn/einbuergerungen-kanton.xlsx", quote: "Zürich | Total 11100 | wohnhaft in der Schweiz 11011 | wohnhaft im Ausland 89", note: "Vollzogene Einbürgerungen, ohne Angabe des Alters." },
  { label: "Teilnahmen am fide-Test im Jahr", value: 20557, unit: "Teilnahmen", area: "CH", year: 2022, source: "Geschäftsstelle fide, Statistischer Bericht Sprachnachweisverfahren 2022", url: "https://fide-info.ch/doc/3218/Statistischer_Bericht_Sprachnachweisverfahren_2022.pdf", quote: "2022 | Französisch 9798 | Italienisch 678 | Deutsch 10081 | Total 20557", seen: SEEN, note: "Teilnahmen, nicht Personen: Wiederholungen zählen mit. Neuerer Bericht nicht gefunden." },
];
