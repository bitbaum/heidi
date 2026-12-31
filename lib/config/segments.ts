/**
 * HEIDI'S CUSTOMER TYPES, as the back office's market reads them
 * (`lib/kits/crm/segments.ts`). These are defaults: a workspace can change
 * any field or add a type in `/manage/growth/market` without code.
 *
 * The words are the agreed ones, never new claims: each type's pain,
 * promise and offer come from its sector page (`sectors.ts`) or the
 * positioning the drafts already use (`growth.ts`, POSITIONING), so the
 * market, the mails and the public page say the same thing.
 *
 * Market figures (`FIGURES`) are official numbers read on the page they link
 * to, on the date in `seen`. List sources say what they hold and what their
 * terms allow; a list is imported by the owner, never fetched by a timer.
 */

import type { AdminLang } from "../i18n/admin-lang.ts";
import type { Figure, LeadSource, Profile } from "../kits/crm/segments.ts";
import { INDUSTRY_OFFERS } from "./industry-offers/index.ts";
import { SECTORS, type SectorId } from "./sectors.ts";
import { SITE_URL } from "./site.ts";

const sector = (id: SectorId) => SECTORS.find((s) => s.id === id)!;
const page = (id: string) => `${SITE_URL}/de/organisations/${id}`;

const ZH_TERMS = "Nur zum Eigengebrauch (zh.ch, Nutzungshinweise, Version 4.0 vom 18.01.2024). Für mehr braucht es das Einverständnis des Kantons.";
const ZH_CARE_PAGE = "https://www.zh.ch/de/gesundheit/heime-spitex/pflegeversorgung.html";
const ZH_HOSPITAL_PAGE = "https://www.zh.ch/de/gesundheit/spitaeler-kliniken/spitalplanung.html";

const NO_CLAIMS = ["Kunden, Referenzen oder Pilotbetriebe nennen (es gibt keine)", "Wirkung in Zahlen versprechen", "einen Preis nennen, bevor das Gespräch stattfand"];

/** Where each type's organisations can be listed; each was opened on the date in its `covers`. */
const SOURCES: Partial<Record<string, LeadSource[]>> = {
  care: [
    { label: "Pflegeheimliste Kanton Zürich", url: ZH_CARE_PAGE, covers: "329 Heime mit Trägerschaft, Adresse, Telefon, Betten und Bezirk (gelesen am 2026-12-16).", terms: ZH_TERMS },
  ],
  spitex: [
    { label: "Spitexliste mit Leistungsvereinbarung, Kanton Zürich", url: ZH_CARE_PAGE, covers: "94 Spitex-Organisationen mit einer Leistungsvereinbarung einer Gemeinde, mit Adresse und Telefon (gelesen am 2026-12-16).", terms: ZH_TERMS },
    { label: "Spitexliste ohne Leistungsvereinbarung, Kanton Zürich", url: ZH_CARE_PAGE, covers: "345 private Spitex-Organisationen, mit Adresse und Telefon (gelesen am 2026-12-16).", terms: ZH_TERMS },
  ],
  hospitals: [
    {
      label: "Zürcher Spitalliste 2023, Akutsomatik (Version 2027.1)",
      url: ZH_HOSPITAL_PAGE,
      covers: "26 Spitäler, Kliniken und Geburtshäuser mit Leistungsauftrag, nur mit Namen und Rechtsträger, ohne Adresse (gelesen am 2026-12-17). Psychiatrie und Rehabilitation stehen in eigenen Listen auf derselben Seite.",
      terms: ZH_TERMS,
    },
  ],
};

const SEEN = "2026-12-17";
const ZH_LTP = "https://www.zh.ch/de/gesundheit/heime-spitex/zahlen-fakten-langzeitpflege.html";
const BFS_MM = "https://dam-api.bfs.admin.ch/hub/api/dam/assets/37002105/master";
const SOMED_STAFF = "https://dam-api.bfs.admin.ch/hub/api/dam/assets/37010208/master";
const SPITEX_STAFF = "https://dam-api.bfs.admin.ch/hub/api/dam/assets/37010238/master";
const HOSPITALS = "https://dam-api.bfs.admin.ch/hub/api/dam/assets/37018664/master";
const HOSPITAL_STAFF = "https://www.pxweb.bfs.admin.ch/pxweb/de/px-x-1404010100_103/px-x-1404010100_103/px-x-1404010100_103.px";
const OBSAN_DIPL = "https://ind.obsan.admin.ch/indicator/pflemo/pflege-und-betreuungspersonal-mit-auslaendischem-abschluss";
const ZH_SCHOOLS = "https://www.zh.ch/content/dam/zhweb/bilder-dokumente/themen/bildung/bildungssystem/zahlen/berichte/die_schulen_im_kanton_zuerich_2025_2026.pdf";

/**
 * Sourced figures per type: official statistics, plus one trade body's own
 * count (SARA). Each was read on its page or in its table on
 * 2026-12-17 (BFS tables: the cell named in `quote`); the BFS published its
 * 2025 health figures on 23.11.2026. Where canton and federation count
 * differently, both are named in `note`. The first figure of an area is the
 * one the market leads with (`headline`): how many organisations there are.
 */
export const FIGURES: Partial<Record<string, Figure[]>> = {
  care: [
    { label: "Alters- und Pflegeheime", value: 212, unit: "Betriebe", area: "ZH", year: 2025, source: "Gesundheitsdirektion Kanton Zürich", url: ZH_LTP, quote: "Im Jahr 2025 wurden im Kanton Zürich total 212 statistikpflichtige Betriebe verzeichnet.", seen: SEEN, note: "Die Pflegeheimliste zählt Heime (Standorte), die Statistik Betriebe." },
    { label: "Betten in Alters- und Pflegeheimen", value: 17797, unit: "Betten", area: "ZH", year: 2025, source: "Gesundheitsdirektion Kanton Zürich", url: ZH_LTP, quote: "Diese betrieben per 01.01.2025 insgesamt 17’797 Betten (inkl. Kurzzeitpflege und Akut- und Übergangspflege).", seen: SEEN },
    { label: "Mitarbeitende in Alters- und Pflegeheimen", value: 27044, unit: "Personen", area: "ZH", year: 2025, source: "BFS, SOMED", url: SOMED_STAFF, quote: "Zürich | Ausbildung - Total | Anzahl Personen per Ende Jahr | 2025 => 27044", seen: SEEN, note: "Alle Funktionen, auch Hausdienst und Verwaltung." },
    { label: "Pflegefachpersonen (Tertiärstufe) in Heimen mit ausländischem Abschluss", value: 26.3, unit: "%", area: "ZH", year: 2024, source: "Obsan, Monitoring Pflegepersonal", url: OBSAN_DIPL, quote: "Zürich, Alters- und Pflegeheime, Tertiärstufe: 26.3 % (Vollzeitäquivalente)", seen: SEEN },
    { label: "Alters- und Pflegeheime", value: 1465, unit: "Betriebe", area: "CH", year: 2025, source: "BFS, SOMED", url: "https://dam-api.bfs.admin.ch/hub/api/dam/assets/37010213/master", quote: "Anzahl Betriebe | Schweiz | 2025 => 1465", seen: SEEN },
    { label: "Alters- und Pflegeheime", value: 337, unit: "Betriebe", area: "ROM", year: 2025, source: "BFS, SOMED", url: "https://dam-api.bfs.admin.ch/hub/api/dam/assets/37010213/master", quote: "Anzahl Betriebe | 2025 | Vaud 137, Genève 52, Neuchâtel 48, Valais 47, Fribourg 41, Jura 12", seen: "2026-12-24", note: "Summe der sechs Kantone. Freiburg und Wallis sind zweisprachig; ihre deutschsprachigen Heime sind mitgezählt, die französischsprachigen im Kanton Bern nicht." },
    { label: "Bewohnende Ende Jahr", value: 91973, unit: "Personen", area: "CH", year: 2025, source: "BFS, Medienmitteilung vom 23.11.2026", url: BFS_MM, quote: "Die 91 973 Personen, die Ende 2025 in einem Alters- oder Pflegeheim lebten", seen: SEEN },
    { label: "Mitarbeitende in Alters- und Pflegeheimen", value: 151705, unit: "Personen", area: "CH", year: 2025, source: "BFS, SOMED", url: SOMED_STAFF, quote: "Schweiz | Ausbildung - Total | Anzahl Personen per Ende Jahr | 2025 => 151705", seen: SEEN },
  ],
  spitex: [
    { label: "Spitex-Organisationen", value: 321, unit: "Betriebe", area: "ZH", year: 2025, source: "Gesundheitsdirektion Kanton Zürich", url: ZH_LTP, quote: "Ende Jahr 2025 waren im Kanton Zürich insgesamt 321 Spitex-Institutionen und 267 selbstständig erwerbende Pflegefachpersonen tätig.", seen: SEEN, note: "Gemeinnützig und privat. Ohne die selbstständigen Pflegefachpersonen." },
    { label: "Mitarbeitende der Spitex", value: 18032, unit: "Personen", area: "ZH", year: 2025, source: "BFS, SPITEX", url: SPITEX_STAFF, quote: "Zürich | Ausbildung - Total | Anzahl Personen | 2025 => 18032", seen: SEEN },
    { label: "Private Spitex-Organisationen", value: 1050, unit: "Betriebe", area: "CH", year: 2025, source: "BFS, Medienmitteilung vom 23.11.2026", url: BFS_MM, quote: "Deren Zahl hat sich somit um 24,4% auf 1050 erhöht.", seen: SEEN },
    { label: "Gemeinnützige Spitex-Organisationen", value: 610, unit: "Betriebe", area: "CH", year: 2025, source: "BFS, Medienmitteilung vom 23.11.2026", url: BFS_MM, quote: "Daneben waren 610 gemeinnützige Unternehmen (+0,8%) sowie 1953 selbstständige Pflegefachpersonen (+9,5%) tätig.", seen: SEEN },
    { label: "Mitarbeitende der Spitex", value: 80834, unit: "Personen", area: "CH", year: 2025, source: "BFS, SPITEX", url: SPITEX_STAFF, quote: "Schweiz | Ausbildung - Total | Anzahl Personen | 2025 => 80834", seen: SEEN },
  ],
  hospitals: [
    { label: "Spitäler", value: 39, unit: "Betriebe", area: "ZH", year: 2025, source: "BFS, Krankenhausstatistik", url: HOSPITALS, quote: "Anzahl Spitäler | Zürich | 2025 => 39", seen: SEEN, note: "90 Standorte." },
    { label: "Personal der Spitäler", value: 44180, unit: "Personen", area: "ZH", year: 2025, source: "BFS, Krankenhausstatistik", url: HOSPITAL_STAFF, quote: "Internes Personal per Ende Jahr | Zürich | 2025 => 44180", seen: SEEN },
    { label: "Pflegepersonal der Spitäler", value: 18250, unit: "Personen", area: "ZH", year: 2025, source: "BFS, Krankenhausstatistik", url: HOSPITAL_STAFF, quote: "Internes Personal per Ende Jahr | Pflegepersonal | Zürich | 2025 => 18250", seen: SEEN },
    { label: "Spitalpersonal mit deutschem Pass", value: 6143, unit: "Personen", area: "ZH", year: 2025, source: "BFS, Krankenhausstatistik", url: HOSPITAL_STAFF, quote: "Internes Personal per Ende Jahr | Zürich | Deutschland | 2025 => 6143", seen: SEEN, note: "Staatsangehörigkeit, nicht Herkunft des Diploms." },
    { label: "Spitäler", value: 265, unit: "Betriebe", area: "CH", year: 2025, source: "BFS, Krankenhausstatistik", url: HOSPITALS, quote: "Anzahl Spitäler | Schweiz | 2025 => 265", seen: SEEN },
  ],
  schools: [
    { label: "Schulen der Volksschule", value: 596, unit: "Schulen", area: "ZH", year: 2025, source: "Bildungsdirektion Kanton Zürich, Die Schulen im Kanton Zürich 2025/2026", url: ZH_SCHOOLS, quote: "596 Anzahl Schulen in der Volksschule", seen: SEEN, note: "In 152 Schulgemeinden mit Primarschulen." },
    { label: "Lehrpersonen der Volksschule", value: 20300, unit: "Personen", area: "ZH", year: 2025, source: "Bildungsdirektion Kanton Zürich", url: ZH_SCHOOLS, quote: "20 300 Anzahl Personen, die in der Volksschule unterrichten", seen: SEEN },
  ],
  relocation: [
    { label: "Zugewanderte aus dem Ausland", value: 34556, unit: "Personen", area: "ZH", year: 2025, source: "BFS, STATPOP", url: "https://www.pxweb.bfs.admin.ch/pxweb/de/px-x-0103020200_101/px-x-0103020200_101/px-x-0103020200_101.px", quote: "2025 | Zürich | Ausland | Total => 34556", seen: SEEN, note: "Ausländische Staatsangehörige, ständige Wohnbevölkerung." },
    { label: "Mitglieder des Branchenverbands SARA", value: 37, unit: "Firmen", area: "CH", year: 2026, source: "Swiss Association of Relocation Agents", url: "https://www.sara-relocation.com/", quote: "37 qualified member companies", seen: SEEN, note: "Zahl auf der Startseite, ohne Datum." },
  ],
  employers: [
    { label: "Unternehmen mit 250 und mehr Beschäftigten", value: 500, unit: "Unternehmen", area: "ZH", year: 2024, source: "BFS, STATENT", url: "https://www.pxweb.bfs.admin.ch/pxweb/de/px-x-0602010000_107/px-x-0602010000_107/px-x-0602010000_107.px", quote: "2024 | Zürich | Grosse Unternehmen: 250 oder mehr Beschäftigte => 500", seen: SEEN, note: "Mittlere Unternehmen (50–249): 2142." },
    { label: "Einwohnende mit ausländischem Pass", value: 472000, unit: "Personen", area: "ZH", year: 2025, source: "Statistisches Amt Kanton Zürich", url: "https://www.zh.ch/de/news-uebersicht/medienmitteilungen/2026/02/bevoelkerung-im-kanton-zuerich-waechst-weiter-jedoch-langsamer.html", quote: "Die Zahl der Einwohnenden mit ausländischer Staatsangehörigkeit belief sich Ende 2025 auf rund 472'000", seen: SEEN, note: "Gerundet; 29 % der Bevölkerung." },
  ],
};

type Words = Omit<Profile, "id" | "name" | "figures" | "sources">;

/** The German words each type is written to in. */
const WORDS: Record<string, Words> = {
  care: {
    sizeUnit: "beds",
    audience: "Bildungsverantwortliche, Pflegedienstleitungen und Heimleitungen von Alters- und Pflegeheimen im Kanton Zürich",
    roles: ["Leitung Bildung", "Pflegedienstleitung", "Leitung Pflege und Betreuung", "Heimleitung", "Personal"],
    pain: "Neue Mitarbeitende sprechen Hochdeutsch, aber Bewohnerinnen, Bewohner und das Team sprechen Mundart: im Rapport, bei Schmerzen, am Telefon mit Angehörigen.",
    promise: "Kurze Übungen auf dem Handy, mit denen Mitarbeitende genau diese Situationen auf Zürichdeutsch verstehen lernen. Dazu die wichtigsten Pflege-Situationen auf Hochdeutsch, Französisch und Italienisch, von Anfang an, Hochdeutsch erklärt auf Englisch, Französisch, Italienisch oder Russisch.",
    offer: sector("care").pilot.de,
    avoid: [...NO_CLAIMS, "Dialekt als Einstellungsbedingung darstellen"],
    proof: page("care"),
  },
  spitex: {
    audience: "Geschäftsleitungen, Pflegedienstleitungen und Bildungsverantwortliche von Spitex-Organisationen im Kanton Zürich",
    roles: ["Geschäftsleitung", "Leitung Pflege", "Bildungsverantwortliche", "Personal"],
    pain: "Spitex-Mitarbeitende sind allein bei Klientinnen und Klienten zu Hause. Wer dort die Mundart nicht versteht, hat niemanden, der übersetzt.",
    promise: "Kurze Übungen auf dem Handy, mit denen Mitarbeitende Situationen aus der Pflege auf Zürichdeutsch verstehen lernen. Dazu die wichtigsten Pflege-Situationen auf Hochdeutsch, Französisch und Italienisch, von Anfang an, Hochdeutsch erklärt auf Englisch, Französisch, Italienisch oder Russisch.",
    offer: sector("care").pilot.de,
    avoid: [...NO_CLAIMS, "Spitex-Szenen versprechen (es gibt noch keine; die Pflege-Szenen spielen im Heim)"],
    proof: page("care"),
  },
  hospitals: {
    audience: "Bildung Pflege, Pflegedirektionen und Personalentwicklung von Spitälern und Kliniken im Kanton Zürich",
    roles: ["Bildung Pflege", "Pflegedirektion", "Personalentwicklung", "Personal"],
    pain: "Ausländische Fachpersonen verstehen Hochdeutsch, aber Übergabe, Patientengespräch und Notfall laufen oft in Mundart.",
    promise: "Kurze Übungen auf dem Handy für die Situationen der Station: Aufnahme, Schmerzen, Übergabe, Notfall. Notfall, Eintritt, Austritt und das Gespräch im Team gibt es auch auf Hochdeutsch, Französisch und Italienisch, von Anfang an, Hochdeutsch erklärt auf Englisch, Französisch, Italienisch oder Russisch.",
    offer: sector("hospitals").pilot.de,
    avoid: [...NO_CLAIMS, "Heidi als Ersatz für professionelles Dolmetschen darstellen"],
    proof: page("hospitals"),
  },
  schools: {
    audience: "Schulleitungen und Schulpflegen von Kindergärten und Volksschulen im Kanton Zürich, und die Integrationsstellen der Gemeinden",
    roles: ["Schulleitung", "Schulpflege", "Integrationsstelle der Gemeinde"],
    pain: `${sector("schools").moment.de} ${sector("schools").stake.de}`,
    promise: sector("schools").offer.de,
    offer: sector("schools").pilot.de,
    avoid: NO_CLAIMS,
    proof: page("schools"),
  },
  languageSchools: {
    audience: "Leitungen von Sprachschulen und Anbietern von Deutschkursen in der Deutschschweiz",
    roles: ["Schulleitung", "Leitung Deutschkurse", "Produktmanagement"],
    pain: `${sector("languageSchools").moment.de} ${sector("languageSchools").stake.de}`,
    promise: sector("languageSchools").offer.de,
    offer: sector("languageSchools").pilot.de,
    avoid: [...NO_CLAIMS],
    proof: page("languageSchools"),
  },
  relocation: {
    audience: "Relocation-Agenturen und interne Mobility-Teams, die Fachkräfte in den Raum Zürich holen",
    roles: ["Geschäftsführung", "Leitung Relocation", "Mobility Manager"],
    pain: `${sector("relocation").moment.de} ${sector("relocation").stake.de}`,
    promise: sector("relocation").offer.de,
    offer: sector("relocation").pilot.de,
    avoid: NO_CLAIMS,
    proof: page("relocation"),
  },
  employers: {
    audience: "HR, Personalentwicklung und Teamleitungen von Arbeitgebern mit internationalen Teams im Raum Zürich",
    roles: ["Personalentwicklung", "HR Business Partner", "Teamleitung"],
    pain: `${sector("employers").moment.de} ${sector("employers").stake.de}`,
    promise: sector("employers").offer.de,
    offer: sector("employers").pilot.de,
    avoid: NO_CLAIMS,
    proof: page("employers"),
  },
  partners: {
    audience: "Forschende, Wörterbücher und Projekte, die Schweizer und Liechtensteiner Mundarten dokumentieren",
    roles: ["Projektleitung", "Redaktion"],
    pain: "Ihre Daten erreichen selten die Menschen, die Mundart lernen, und wer Mundart lernt, findet kaum Material mit Quellen.",
    promise: "Heidi ist eine Web-App, mit der Menschen, die neu hier sind, Mundart verstehen lernen. Jede Mundartform nennt ihre Quelle, und wer sie liest, meldet Fehler mit einem Tipp.",
    offer: "Lernende erreichen Ihre Arbeit mit Quellenangabe und Link, und was sie als falsch melden, geben wir Ihnen weiter.",
    avoid: ["Nutzerzahlen, Kunden oder Partner nennen (es gibt keine)", "Daten verwenden, bevor eine Erlaubnis da ist", "eine Gegenleistung versprechen, die wir nicht halten können"],
    proof: `${SITE_URL}/de/dialect/how-we-know`,
  },
};

const NAMES: Record<string, Record<AdminLang, string>> = {
  ...Object.fromEntries(SECTORS.map((s) => [s.id, s.name])),
  spitex: { de: "Spitex", en: "Home care (Spitex)", ru: "Помощь и уход на дому (Spitex)" },
  partners: { de: "Forschung und Partner", en: "Research and partners", ru: "Наука и партнёры" },
};

/** An industry's type is its offer's record (`industry-offers/`): what its public page says, and whom to write to. */
for (const o of INDUSTRY_OFFERS) {
  WORDS[o.id] = {
    audience: o.sell.audience,
    roles: [...o.sell.roles],
    pain: `${o.moment.de} ${o.stake.de}`,
    promise: o.offer.de,
    offer: o.pilot.de,
    avoid: [...NO_CLAIMS, ...(o.sell.avoid ?? [])],
    proof: page(o.id),
  };
  if (o.figures?.length) FIGURES[o.id] = [...o.figures];
  if (o.sources?.length) SOURCES[o.id] = [...o.sources];
}

/** In the order the market shows them: where Heidi starts first, partners last. */
const ORDER = ["care", "spitex", "hospitals", "schools", "languageSchools", "relocation", "employers", ...INDUSTRY_OFFERS.map((o) => o.id), "partners"];

export function segmentDefaults(lang: AdminLang): Profile[] {
  return ORDER.map((id) => ({
    id,
    name: NAMES[id]?.[lang] ?? id,
    ...WORDS[id],
    ...(FIGURES[id]?.length ? { figures: FIGURES[id] } : {}),
    ...(SOURCES[id]?.length ? { sources: SOURCES[id] } : {}),
  }));
}

/** What Heidi is, in one sentence: what the writer is told when it drafts a new customer type. */
export const PRODUCT_LINE = "Heidi ist eine Web-App, mit der Menschen, die neu in der Schweiz oder in Liechtenstein sind, die Sprache ihres Alltags und ihrer Arbeit lernen: Zürichdeutsch verstehen, Schweizer Hochdeutsch, Französisch, Italienisch, Rätoromanisch und Englisch von Anfang an. Ganze Gespräche für den Beruf und den Alltag, Vorbereitung auf Sprachprüfungen und auf die Einbürgerung, kurze Übungen auf dem Handy, und jede Mundartform nennt ihre Quelle.";

/** The type's words for a draft, whatever the workspace stored. */
export const wordsOf = (id: string): Words | undefined => WORDS[id];
