/**
 * Heidi's growth: who we write to, what we say, and what we post.
 *
 * The engine (`lib/domain/growth/`) knows no product; this file is Heidi's
 * filling. The strategy behind it, with every source, is
 * `docs/product/b2b-strategy.md`. Three rules carry over from it:
 *
 *   NOTHING CLAIMED THAT IS NOT TRUE TODAY (`sectors.ts`). No customers, no
 *   outcomes, no figures that are not linked. A mail says what the product
 *   does now and asks a question.
 *   EVERY SIGNAL HAS A SOURCE AND A DATE. The signals below were read on
 *   2026-12-13; a signal goes stale (`gradeOf`) and is then re-checked.
 *   ROLE BEFORE NAME. A name is given only where it was read in public, with
 *   the page it was read on; the owner confirms it before writing.
 */

import { SECTORS } from "./sectors.ts";
import { SITE_URL } from "./site.ts";
import { fill, type MailDraft } from "../domain/growth/compose.ts";
import { tracked } from "../domain/growth/links.ts";
import type { Prospect } from "../domain/growth/pipeline.ts";
import type { ReplyOutcome } from "../domain/growth/replies.ts";
import type { Account } from "../kits/crm/model.ts";
import type { Contact as CrmContact } from "../kits/crm/model.ts";
import type { MarketUnit } from "../kits/crm/market.ts";
import type { Channel, Post } from "../domain/growth/posts.ts";
import { LADDER_PACKS } from "../lexicon/active.ts";
import type { Entry, Ladder } from "../lexicon/ladder.ts";
import { SITUATIONS } from "../situations/active.ts";
import { getDictionary } from "../i18n/index.ts";
import { shortCitation, type SourceId } from "../research/sources.ts";

/**
 * POSITIONING, one record per segment, that every draft reads. The research
 * we learned from (2026-12-13) puts this first for a reason: a mail or post
 * written without it drifts into whatever sounds good that day.
 */
export type Positioning = {
  segment: "care" | "hospitals" | "partners";
  /** Who reads what we write. */
  audience: string;
  /** Their problem, in their room. */
  pain: string;
  /** What Heidi does about it today. Present tense. */
  promise: string;
  /** What we never write, however tempting. */
  avoid: readonly string[];
  /** The offer, taken from the sector page so the two never disagree. */
  offer: string;
  /** Where the reader can see it for themselves. */
  proof: string;
};

const sectorPilot = (id: "care" | "hospitals") => SECTORS.find((s) => s.id === id)!.pilot.de;
const sectorPage = (id: "care" | "hospitals") => `${SITE_URL}/de/organisations/${id}`;

export const POSITIONING: readonly Positioning[] = [
  {
    segment: "care",
    audience: "Bildungsverantwortliche, Pflegedienstleitungen und Heimleitungen von Alters- und Pflegeheimen und der Spitex im Kanton Zürich",
    pain: "Neue Mitarbeitende sprechen Hochdeutsch, aber Bewohnerinnen, Bewohner und das Team sprechen Mundart: im Rapport, bei Schmerzen, am Telefon mit Angehörigen.",
    promise: "Kurze Übungen auf dem Handy, mit denen Mitarbeitende genau diese Situationen auf Zürichdeutsch verstehen lernen.",
    avoid: ["Kunden, Referenzen oder Pilotbetriebe nennen (es gibt keine)", "Wirkung in Zahlen versprechen", "einen Preis nennen, bevor das Gespräch stattfand", "Dialekt als Einstellungsbedingung darstellen"],
    offer: sectorPilot("care"),
    proof: sectorPage("care"),
  },
  {
    segment: "hospitals",
    audience: "Bildung Pflege, Pflegedirektionen und Personalentwicklung von Spitälern und Kliniken im Kanton Zürich",
    pain: "Ausländische Fachpersonen verstehen Hochdeutsch, aber Übergabe, Patientengespräch und Notfall laufen oft in Mundart.",
    promise: "Kurze Übungen auf dem Handy für die Situationen der Station: Aufnahme, Schmerzen, Übergabe, Notfall.",
    avoid: ["Kunden, Referenzen oder Pilotbetriebe nennen (es gibt keine)", "Wirkung in Zahlen versprechen", "einen Preis nennen, bevor das Gespräch stattfand"],
    offer: sectorPilot("hospitals"),
    proof: sectorPage("hospitals"),
  },
  {
    // Not customers: the people who document the dialects. Asked for by the
    // owner on 2026-12-14; sources in docs/research/swiss-dialect-landscape-2026-12-14.md
    // and docs/research/liechtenstein-german-2026-12-14.md §7-8.
    segment: "partners",
    audience: "Forschende, Wörterbücher und Projekte, die Schweizer und Liechtensteiner Mundarten dokumentieren",
    pain: "Ihre Daten erreichen selten die Menschen, die Mundart lernen, und wer Mundart lernt, findet kaum Material mit Quellen.",
    promise: "Heidi ist eine Web-App, mit der Menschen, die neu hier sind, Mundart verstehen lernen. Jede Mundartform nennt ihre Quelle, und wer sie liest, meldet Fehler mit einem Tipp.",
    avoid: ["Nutzerzahlen, Kunden oder Partner nennen (es gibt keine)", "Daten verwenden, bevor eine Erlaubnis da ist", "eine Gegenleistung versprechen, die wir nicht halten können"],
    offer: "Lernende erreichen Ihre Arbeit mit Quellenangabe und Link, und was sie als falsch melden, geben wir Ihnen weiter.",
    proof: `${SITE_URL}/de/dialect/how-we-know`,
  },
];

export const positioningOf = (segment: string) => POSITIONING.find((p) => p.segment === segment) ?? POSITIONING[0]!;

const SEEN = "2026-12-13";

/**
 * The organisations, in the strategy's order (§4 of the strategy). Each
 * signal was read on the page it links to on `SEEN`.
 */
const CUSTOMER_PROSPECTS: readonly Prospect[] = [
  {
    id: "puk-zuerich",
    organisation: "Psychiatrische Universitätsklinik Zürich",
    segment: "hospitals",
    region: "ZH",
    language: "de",
    contact: { role: "Bildungsverantwortlicher Pflege", name: "Manuel Strickler", source: "https://www.jobup.ch/fr/emplois/detail/0a2332f0-7a07-47ac-a76f-3b779c47783c/" },
    signals: [
      {
        kind: "job-ad",
        text: "«Sehr gute Deutschkenntnisse (Niveau C1) und gutes Verständnis von Schweizer Mundart» (FaGe-Lehrstelle)",
        url: "https://www.jobup.ch/fr/emplois/detail/0a2332f0-7a07-47ac-a76f-3b779c47783c/",
        seen: SEEN,
        tiesToPain: true,
      },
      {
        kind: "figure",
        text: "Über 2'500 Mitarbeitende",
        url: "https://www.jobup.ch/fr/emplois/detail/0a2332f0-7a07-47ac-a76f-3b779c47783c/",
        seen: SEEN,
        tiesToPain: false,
      },
    ],
    why: "Die einzige Arbeitgeberin unter 77 Zürcher Gesundheitsinseraten, die Mundart ausdrücklich verlangt; Psychiatrie ist Gespräch.",
    hook: "In Ihrer Ausschreibung für die FaGe-Lehrstellen steht «gutes Verständnis von Schweizer Mundart». Unter 77 Zürcher Gesundheitsinseraten, die wir im Dezember gelesen haben, war Ihres das einzige, das Mundart ausdrücklich verlangt.",
    ask: "Eine Frage, bevor wir irgendetwas vorschlagen: Wo hapert es bei neuen Mitarbeitenden am meisten, im Rapport, im Gespräch mit Patientinnen und Patienten oder am Telefon?",
    order: 1,
  },
  {
    id: "srk-zh-bildung",
    organisation: "SRK Kanton Zürich, Bildungszentrum",
    segment: "care",
    region: "ZH",
    language: "de",
    contact: { role: "Leitung Bereich Bildung", name: "Susanna Lichtensteiger", source: "https://www.sbfi.admin.ch/dam/de/sd-web/omp-Q-GSgnx0/1.%20SRK-ZH_DE.pdf" },
    signals: [
      {
        kind: "training",
        text: "Pflegehelfer/in SRK: «Empfohlene Deutschkenntnisse: Niveau B2» und «Verstehen des Schweizer Dialekts»",
        url: "https://www.berufsberatung.ch/de/aus-weiterbildungen/schweizerisches-rotes-kreuz-kanton-zuerich-bildungszentrum/pflegehelfer-in-srk",
        seen: SEEN,
        tiesToPain: true,
      },
      {
        kind: "training",
        text: "Eigener Kurs «Schwiizerdüütsch verstehen und sprechen» für Pflege und Betreuung",
        url: "https://www.srk-zuerich.ch/lernen/pflege-betreuung/schwiizerdueuetsch-verstehen-und-sprechen",
        seen: SEEN,
        tiesToPain: true,
      },
    ],
    why: "Bildet die Pflegehelfenden aus, die in Heime und Spitex gehen; verlangt Dialektverständnis und unterrichtet es selbst: ein Partner, kein Mitbewerber.",
    hook: "Für den Lehrgang Pflegehelfer/in SRK empfehlen Sie «Verstehen des Schweizer Dialekts», und mit «Schwiizerdüütsch verstehen und sprechen» bieten Sie selbst einen Kurs dazu an.",
    ask: "Wäre eine tägliche Übung auf dem Handy zwischen den Kurstagen für Ihre Teilnehmenden eine Hilfe, oder fehlt ihnen etwas anderes?",
    order: 2,
  },
  {
    id: "tertianum",
    organisation: "Tertianum AG",
    segment: "care",
    region: "ZH",
    language: "de",
    contact: { role: "HR / Bildung, und Leitung Pflege und Betreuung eines Zürcher Standorts" },
    signals: [
      {
        kind: "job-ad",
        text: "«Leitung von Fallbesprechungen und Pflegerapporten», «Planung und Begleitung von Arztvisiten» (Pflegefachfrau HF, Richterswil)",
        url: "https://www.jobup.ch/fr/emplois/detail/ed2909ee-ffa7-4e96-affc-1439bf6acbc5/",
        seen: SEEN,
        tiesToPain: true,
      },
      { kind: "figure", text: "«7000 Mitarbeitende», «über 100 Standorte»", url: "https://www.jobup.ch/fr/emplois/detail/ed2909ee-ffa7-4e96-affc-1439bf6acbc5/", seen: SEEN, tiesToPain: false },
    ],
    why: "Grösste private Gruppe, zentrale Entscheide, mehrere Standorte im Kanton; ein Standort genügt für einen Pilot.",
    hook: "In Ihrer Ausschreibung für eine Pflegefachperson in Richterswil gehören Fallbesprechungen, Pflegerapporte und Arztvisiten zum Alltag.",
    ask: "Wie gut folgen neue Mitarbeitende, die Hochdeutsch gelernt haben, heute dem Rapport in Mundart?",
    order: 3,
  },
  {
    id: "spitex-verband-zh",
    organisation: "Spitex Verband Kanton Zürich",
    segment: "care",
    region: "ZH",
    language: "de",
    contact: { role: "Geschäftsstelle, Bildung" },
    signals: [
      {
        kind: "published",
        text: "Für ausländische Diplome: B2 für die Anerkennung, B1 für die FaGe-Validierung; Dialekt wird nicht verlangt",
        url: "https://www.spitexzh.ch/Bildung/Ausbildung/Auslaendische-Diplome/PBDcs/",
        seen: SEEN,
        tiesToPain: true,
      },
    ],
    why: "Spitex-Mitarbeitende sind allein bei Klientinnen und Klienten zu Hause. Erst schreiben, wenn es Spitex-Szenen gibt (Strategie §6).",
    hook: "Für ausländische Diplome nennen Sie auf spitexzh.ch B2 für die Anerkennung und B1 für die FaGe-Validierung. Mundart verlangt dabei niemand, und doch ist bei Klientinnen und Klienten zu Hause niemand, der übersetzt.",
    ask: "Hören Sie von Ihren Mitgliedern, dass neue Mitarbeitende bei älteren Klientinnen und Klienten an der Mundart scheitern?",
    order: 4,
  },
  {
    id: "stadt-zuerich-gfa",
    organisation: "Stadt Zürich, Gesundheitszentren für das Alter",
    segment: "care",
    region: "ZH",
    language: "de",
    contact: { role: "Leitung Bildung oder HR (Namen bestätigen: stadt-zuerich.ch war am 2026-12-13 nicht erreichbar)" },
    signals: [],
    why: "Grösster Arbeitgeber der Altersbetreuung in der Stadt. Erst nach einer ersten Referenz (Strategie §4).",
    hook: "Ihre Gesundheitszentren betreuen viele Bewohnerinnen und Bewohner, deren erste Sprache Zürichdeutsch ist.",
    ask: "Wer ist bei Ihnen für die Einarbeitung neuer Pflegemitarbeitender zuständig?",
    order: 5,
  },
];

/** The partners' signals were read on this day (research of 2026-12-14). */
const SEEN_PARTNERS = "2026-12-14";

/**
 * PARTNERS: who documents the dialects Heidi teaches. Written to one at a
 * time like everyone else, about one specific thing each. The SDS permission
 * comes first: Heidi already shows those forms.
 */
const PARTNER_PROSPECTS: readonly Prospect[] = [
  {
    id: "dialektkarten-sds",
    organisation: "dialektkarten.ch (Sprachatlas der deutschen Schweiz, digitalisiert)",
    segment: "partners",
    region: "CH",
    language: "de",
    contact: { role: "Digitalisierung des SDS", name: "Yves Scherrer", source: "https://dialektkarten.ch/dmviewer/swg/index.en.html" },
    signals: [
      { kind: "published", text: "«Sprachatlas der deutschen Schweiz, © Francke-Verlag Bern, 1962-1997»; keine Lizenz auf der Seite", url: "https://dialektkarten.ch/dmviewer/swg/index.en.html", seen: SEEN_PARTNERS, tiesToPain: true },
    ],
    why: "Heidi zeigt bereits SDS-Formen von dialektkarten.ch (Mundartseiten, Wortschatz). Dafür braucht es eine schriftliche Erlaubnis; darum zuerst.",
    hook: "Heidi zeigt auf den Mundartseiten und im Wortschatz Wortformen aus dem SDS, wie dialektkarten.ch sie bereitstellt, jede mit Kartennummer und Quelle. Eine Lizenz haben wir auf der Seite nicht gefunden, und wir möchten die Formen nicht ohne Einverständnis zeigen.",
    ask: "Dürfen wir die Formen so zeigen, mit Quellenangabe und Link? Und falls nicht Sie darüber entscheiden: An wen sollten wir uns wenden?",
    subject: "Erlaubnis für SDS-Formen von dialektkarten.ch",
    order: 0,
  },
  {
    id: "liechtensteiner-dialektatlas",
    organisation: "Liechtensteiner Dialektatlas (Universität Bern)",
    segment: "partners",
    region: "LI",
    language: "de",
    contact: { role: "Autor des Liechtensteiner Dialektatlas", name: "Kevin Negele", source: "https://www.srf.ch/audio/mundartrubrik/gibt-es-bald-einen-dialektatlas-fuer-liechtenstein?id=AUDI20251010_RS_0048" },
    signals: [
      { kind: "published", text: "«Er befragt 112 Personen in 14 Liechtensteiner Dörfern… und will daraus einen Dialektatlas erstellen»", url: "https://www.srf.ch/audio/mundartrubrik/gibt-es-bald-einen-dialektatlas-fuer-liechtenstein?id=AUDI20251010_RS_0048", seen: SEEN_PARTNERS, tiesToPain: true },
      { kind: "published", text: "«Interessierte Probanden und Projektpartner können sich bei ihm melden.»", url: "https://brudiland.li/liechtenstein-kriegt-nen-dialektatlas/", seen: SEEN_PARTNERS, tiesToPain: true },
    ],
    why: "Die beste Quelle für Liechtensteiner Formen, Dorf für Dorf; lädt Projektpartner ausdrücklich ein.",
    hook: "Liechtensteinerisch zeigt Heidi bisher nur aus den wenigen veröffentlichten Quellen, etwa der Wortliste der Wikipedia mit Aufnahmen aus Mauren, Schaan und Triesenberg, jede Form mit Quelle. Ihr Atlas wäre die erste Quelle, die das Land Dorf für Dorf abdeckt.",
    ask: "Unter welchen Bedingungen dürften wir Formen aus Ihrem Atlas mit Quellenangabe für Lernende zeigen, und wann erscheint er?",
    subject: "Liechtensteiner Dialektatlas und Mundart-Lernende",
    order: 1,
  },
  {
    id: "uni-li-dialects",
    organisation: "Universität Liechtenstein, Projekt «German Dialects: Document, Preserve and Learn»",
    segment: "partners",
    region: "LI",
    language: "de",
    contact: { role: "Projektleitung", name: "Rene Pilz", source: "https://uni.li/en/project/german-dialects-document-preserve-and-learn-help-ai" },
    signals: [
      { kind: "published", text: "«The platform also supports the learning of dialects. In this way, it helps to overcome the language barrier for relocators.»", url: "https://uni.li/en/project/german-dialects-document-preserve-and-learn-help-ai", seen: SEEN_PARTNERS, tiesToPain: true },
    ],
    why: "Gleiches Ziel, Lernende, die neu in die Region ziehen, aber noch ohne Lernoberfläche; ein Weg zu Liechtensteiner Institutionen.",
    hook: "Sie planen eine Plattform, die beim Lernen von Dialekten hilft, für Menschen, die neu in die Region ziehen. Genau das baut Heidi für die Schweizer Mundarten, mit Quelle für jede Form und einer Liechtenstein-Seite, die gerade entsteht.",
    ask: "Hätten Sie Interesse an einem kurzen Gespräch darüber, wo sich Ihre Arbeit und Heidi ergänzen könnten?",
    subject: "Dialekte lernen: Ihr Projekt und Heidi",
    order: 2,
  },
  {
    id: "dialaektatlas-bern",
    organisation: "Dialäktatlas, Universität Bern",
    segment: "partners",
    region: "CH",
    language: "de",
    contact: { role: "Team Dialäktatlas", name: "Adrian Leemann", source: "https://www.germanistik.unibe.ch/ueber_uns/personen/prof_dr_leemann_adrian/index_ger.html" },
    signals: [
      { kind: "published", text: "«This work is licensed under a creative commons license CC BY-NC-ND»", url: "https://www.dialektatlas.ch", seen: SEEN_PARTNERS, tiesToPain: true },
    ],
    why: "Die aktuellsten Daten für alle Regionen; nicht frei weiterverwendbar, darum fragen.",
    hook: "Heidi zeigt im Wortschatz, wie jede Mundart ein Wort sagt, bisher aus dem SDS von 1939–58. Ihr Atlas zeigt, wie heute gesprochen wird; nach seiner Lizenz (CC BY-NC-ND) dürfen wir ihn ohne Erlaubnis nicht weiterverwenden.",
    ask: "Gäbe es einen Weg, einzelne Formen mit Quellenangabe und Link für Lernende zu zeigen?",
    subject: "Formen aus dem Dialäktatlas für Lernende?",
    order: 3,
  },
  {
    id: "idiotikon",
    organisation: "Schweizerisches Idiotikon",
    segment: "partners",
    region: "CH",
    language: "de",
    contact: { role: "Chefredaktion", name: "Christoph Landolt", source: "https://www.sagw.ch/en/funding/national-dictionaries/schweizerisches-idiotikon" },
    signals: [
      { kind: "published", text: "«Ein Subkorpus mit urheberrechtlich freien Werken kann hier als Zip-Datei heruntergeladen werden»", url: "https://chmk.ch/de/info_all", seen: SEEN_PARTNERS, tiesToPain: true },
    ],
    why: "Jeder Satz in Heidi nennt das Idiotikon als Referenz; Links und Beispielsätze brauchen klare Bedingungen.",
    hook: "Jeder Satz in Heidi nennt das Schweizerische Idiotikon als Referenz. Wir möchten Lernende direkt auf Ihre Einträge verlinken und Beispielsätze aus dem freien Teil des Mundartkorpus zeigen.",
    ask: "Unter welchen Bedingungen ist das möglich, und gibt es für digital.idiotikon.ch Nutzungsbedingungen, die wir übersehen haben?",
    subject: "Links aufs Idiotikon und Beispielsätze",
    order: 4,
  },
  {
    id: "fhnw-i4ds",
    organisation: "FHNW, Institut für Data Science",
    segment: "partners",
    region: "CH",
    language: "de",
    contact: { role: "Spracherkennung Schweizerdeutsch", name: "Daniel Perruchoud", source: "https://www.fhnw.ch/en/computer-science/research-services/research/projects/schweizerdeutsche-spracherkennung-und-ubersetzung-in-standarddeutsch" },
    signals: [
      { kind: "published", text: "«to discuss potential collaboration opportunities, please contact us»", url: "https://www.fhnw.ch/en/computer-science/research-services/research/projects/schweizerdeutsche-spracherkennung-und-ubersetzung-in-standarddeutsch", seen: SEEN_PARTNERS, tiesToPain: true },
    ],
    why: "Lädt ausdrücklich zur Zusammenarbeit ein; Heidis Aussprache-Teil hat bisher nur veröffentlichte Zahlen.",
    hook: "In Heidi sprechen Lernende Mundartsätze nach. Wie gut Spracherkennung Schweizerdeutsch dabei versteht, wissen wir bisher nur aus veröffentlichten Zahlen (STT4SG-350).",
    ask: "Hätten Sie Interesse, darüber zu sprechen, wie Ihre Erkennung Lernenden bei der Aussprache helfen könnte?",
    subject: "Spracherkennung für Mundart-Lernende",
    order: 5,
  },
];

/**
 * THE SEQUENCE, four touches (`CADENCE`). Every touch adds something new and
 * stands on its own; the first is about them, the second brings a fact with
 * its source, the third the offer, the fourth closes the file. Formal, Swiss
 * spelling (ss), plain text, one link each.
 */
const SEQUENCE_DE: readonly { subject: Record<"care" | "hospitals", string>; body: string }[] = [
  {
    subject: { care: "Mundart im Pflegealltag", hospitals: "Mundart auf der Station" },
    body: [
      "{greeting}",
      "",
      "{hook}",
      "",
      "Wir bauen Heidi: {promise} Die Situationen können Sie hier selbst ausprobieren: {link}",
      "",
      "{ask}",
      "",
      "Freundliche Grüsse",
      "{from}",
    ].join("\n"),
  },
  {
    subject: { care: "Mundart und Notfälle", hospitals: "Mundart und Notfälle" },
    body: [
      "{greeting}",
      "",
      "Eine Ergänzung zu meiner letzten Nachricht. In einer Befragung von 103 Spitalmitarbeitenden in Bern und im Thurgau verstanden alle ausländischen Fachpersonen Dialekt, aber nur 57 Prozent sprachen ihn. Das Nebeneinander von Mundart und Hochdeutsch nannten die Befragten gerade bei Notfällen eine Hürde (Späti 2020): https://gupea.ub.gu.se/handle/2077/64674",
      "",
      "Passt das zu dem, was Sie bei {organisation} sehen?",
      "",
      "Freundliche Grüsse",
      "{from}",
    ].join("\n"),
  },
  {
    subject: { care: "Ein kostenloser Pilot", hospitals: "Ein kostenloser Pilot" },
    body: [
      "{greeting}",
      "",
      "Falls es für {organisation} passt: {offer}",
      "",
      "Was Mitarbeitende üben und wie es aussieht, steht hier: {link}",
      "",
      "Zwanzig Minuten genügen, um es Ihnen auf dem Handy zu zeigen. Wäre das in den nächsten Wochen möglich?",
      "",
      "Freundliche Grüsse",
      "{from}",
    ].join("\n"),
  },
  {
    subject: { care: "Ich lege es ab", hospitals: "Ich lege es ab" },
    body: [
      "{greeting}",
      "",
      "Ich möchte Ihr Postfach nicht weiter füllen und lege das Thema hiermit ab. Sollte Mundart bei {organisation} später wichtig werden, finden Sie alles hier: {link}",
      "",
      "Freundliche Grüsse",
      "{from}",
    ].join("\n"),
  },
];

/** Everyone the owner writes to: organisations that may become customers, then the partners. */
export const PROSPECTS: readonly Prospect[] = [...CUSTOMER_PROSPECTS, ...PARTNER_PROSPECTS];

/**
 * The partners' sequence: the first touch is about the one thing the prospect
 * is asked (its own subject, hook and question), the second adds how Heidi
 * checks dialect, the third the offer, the fourth closes the file.
 */
const PARTNER_SEQUENCE_DE: readonly { subject?: string; body: string }[] = [
  {
    body: ["{greeting}", "", "Ich baue Heidi, eine Web-App, mit der Menschen, die neu in der Schweiz oder in Liechtenstein sind, Mundart verstehen lernen. {hook}", "", "{ask}", "", "Wie wir mit Quellen arbeiten: {link}", "", "Freundliche Grüsse", "{from}"].join("\n"),
  },
  {
    subject: "Nachtrag: wie wir Mundart prüfen",
    body: ["{greeting}", "", "Eine Ergänzung zu meiner letzten Nachricht: Bevor wir einer KI Mundart anvertrauen, messen wir, wie gut sie es kann, und zeigen die Zahlen offen. Wer Heidi benutzt, meldet eine falsche Form mit einem Tipp. Die Zahlen stehen hier: {link}", "", "Falls Sie dazu Bedenken oder Hinweise haben, freue ich mich über eine kurze Antwort.", "", "Freundliche Grüsse", "{from}"].join("\n"),
  },
  {
    subject: "Was Heidi beitragen kann",
    body: ["{greeting}", "", "Was wir anbieten können: {offer}", "", "Wie es aussieht: {link}", "", "Freundliche Grüsse", "{from}"].join("\n"),
  },
  {
    subject: "Ich lege es ab",
    body: ["{greeting}", "", "Ich möchte Ihr Postfach nicht weiter füllen und lege das Thema hiermit ab. Sollte es später passen, finden Sie alles hier: {link}", "", "Freundliche Grüsse", "{from}"].join("\n"),
  },
];

/** The draft for one touch, filled and with its tracked link. Checked by `problemsOf` before it is shown. */
export function draftFor(prospect: Prospect, step: number, who: { from: string; name?: string }): MailDraft {
  const p = positioningOf(prospect.segment);
  const name = who.name ?? prospect.contact.name;
  const link = tracked(p.proof, { source: "mail", medium: "email", campaign: `outreach-${prospect.segment}`, content: `${prospect.id}-${step}` });
  const values = {
    greeting: name ? `Guten Tag ${name}` : "Guten Tag",
    hook: prospect.hook,
    ask: prospect.ask,
    promise: p.promise,
    offer: p.offer,
    organisation: prospect.organisation,
    link,
    from: who.from,
  };
  if (p.segment === "partners") {
    const t = PARTNER_SEQUENCE_DE[Math.min(step, PARTNER_SEQUENCE_DE.length - 1)]!;
    return { subject: t.subject ?? prospect.subject ?? "Heidi", body: fill(t.body, values) };
  }
  const template = SEQUENCE_DE[Math.min(step, SEQUENCE_DE.length - 1)]!;
  return { subject: template.subject[p.segment], body: fill(template.body, values) };
}

/**
 * The answer to a reply (`domain/growth/replies.ts`), in the voice of the
 * sequence above: short, Sie, Swiss spelling. What only the owner can know
 * (a time, the answer to their question) stays in [brackets] for them to
 * fill. No answer where none is owed: an unsubscribe is honoured by
 * silence, an absence note needs none.
 */
export function replyDraft(outcome: ReplyOutcome, who: { from: string; name?: string; person?: string; until?: string }): string | null {
  const greeting = who.name ? `Guten Tag ${who.name}` : "Guten Tag";
  const when = who.until ? `am ${new Date(`${who.until}T12:00:00Z`).toLocaleDateString("de", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}` : "zu einem späteren Zeitpunkt";
  const lines: Partial<Record<ReplyOutcome, string[]>> = {
    meeting: ["Vielen Dank, sehr gerne. Ich bestätige unser Gespräch am [Tag und Uhrzeit]. [Ich rufe Sie an / Den Link schicke ich Ihnen vorher.]"],
    interested: ["Vielen Dank für Ihre Antwort. Gerne zeige ich Ihnen Heidi in einem kurzen Gespräch, am Telefon oder per Video. Passt Ihnen [Tag und Uhrzeit] oder [Tag und Uhrzeit]?"],
    question: ["Vielen Dank für Ihre Frage. [Ihre Antwort]", "", "Wenn es hilft, zeige ich Ihnen Heidi gerne in einem kurzen Gespräch, am Telefon oder per Video."],
    later: [`Vielen Dank für Ihre Rückmeldung. Gerne melde ich mich ${when} wieder.`],
    referral: [`Vielen Dank für den Hinweis. Ich wende mich an ${who.person ?? "[Name]"}.`],
    no: ["Vielen Dank für Ihre klare Rückmeldung. Ich schreibe Ihnen dazu nicht mehr."],
  };
  const body = lines[outcome];
  return body ? [greeting, "", ...body, "", "Freundliche Grüsse", who.from].join("\n") : null;
}

/* ------------------------------------------------------------------------ */
/* POSTS                                                                     */
/* ------------------------------------------------------------------------ */

const LEARNER_LANDING = `${SITE_URL}/de/practice/session?skill=register`;

const checkedEntries = (ladder: Ladder) => ladder.entries.filter((e) => e.checked);
const blunt = (e: Entry) => e.style === "coarse" || e.style === "casual" || e.style === "child";
const polite = (e: Entry) => e.style === "polite" || e.style === "euphemism" || e.style === "medical" || e.style === "neutral";

/**
 * «The polite way to say it», the owner's own format: one concept, blunt to
 * polite, every rung checked against the dictionary it cites. In English for
 * the people learning German, who mostly read English online; the German
 * forms are the content.
 */
function ladderPosts(): Post[] {
  const posts: Post[] = [];
  for (const pack of LADDER_PACKS.filter((p) => p.variety === "de")) {
    for (const ladder of pack.ladders) {
      const entries = checkedEntries(ladder);
      const rude = entries.find(blunt);
      const nice = [...entries].reverse().find(polite);
      if (!rude || !nice) continue;
      const source = `Wiktionary (de), checked ${pack.accessed}`;
      for (const channel of ["x", "linkedin"] as const satisfies readonly Channel[]) {
        const link = tracked(LEARNER_LANDING, { source: channel, medium: "social", campaign: "polite-german", content: `${pack.id}-${ladder.id}` });
        const body =
          channel === "x"
            ? `Polite German: «${rude.form}» (${rude.gloss.en}) is fine with close friends. To a nurse or a doctor, say «${nice.form}».\n\nPractise the polite word: ${link}`
            : [
                `«${ladder.title.de}»: how German says "${ladder.title.en}", from blunt to polite.`,
                "",
                ...entries.map((e) => `• «${e.form}» (${e.gloss.en}): ${STYLE_EN[e.style]}`),
                "",
                `With friends, the first ones are fine. To a nurse, a doctor or a stranger, say «${nice.form}».`,
                "",
                `Every label is from the dictionary (${source}).`,
                `Practise saying it politely: ${link}`,
              ].join("\n");
        posts.push({ id: `ladder:${pack.id}:${ladder.id}:${channel}`, channel, language: "en", audience: "learners", body, link, source });
      }
    }
  }
  return posts;
}

const STYLE_EN: Record<Entry["style"], string> = {
  coarse: "coarse",
  casual: "casual",
  child: "what children say",
  neutral: "neutral",
  euphemism: "the polite way round",
  polite: "polite, formal",
  medical: "what the doctor writes",
};

/**
 * «What you hear on the late shift»: lines a resident or patient says in one
 * of the care scenes, with what they mean. In German, on LinkedIn, for the
 * people who train care staff; it links to the sector page.
 */
function scenePosts(): Post[] {
  const de = getDictionary("de").situations.scenes as Record<string, { title: string } | undefined>;
  const posts: Post[] = [];
  for (const segment of ["care", "hospitals"] as const) {
    const pack = SITUATIONS.find((p) => p.id === segment);
    for (const scene of pack?.situations ?? []) {
      const heard = scene.phrases.filter((ph) => ph.direction === "hear").slice(0, 4);
      const title = de[scene.id]?.title;
      if (heard.length < 3 || !title) continue;
      const link = tracked(positioningOf(segment).proof, { source: "linkedin", medium: "social", campaign: `${segment}-scenes`, content: scene.id });
      const body = [
        `«${title}»: Was Ihre neuen Mitarbeitenden hören, und was es heisst.`,
        "",
        ...heard.map((ph) => `«${ph.target}»  →  ${ph.bridge}`),
        "",
        "Heidi übt genau diese Sätze, auf dem Handy, in kurzen Runden.",
        "",
        `Alle Situationen für ${segment === "care" ? "Heime und Spitex" : "Spitäler"}: ${link}`,
      ].join("\n");
      posts.push({ id: `scene:${segment}:${scene.id}:linkedin`, channel: "linkedin", language: "de", audience: segment === "care" ? "care-leads" : "hospital-leads", body, link, source: [...new Set(heard.map((ph) => shortCitation(ph.source as SourceId)))].join("; ") });
    }
  }
  return posts;
}

/** Every post the content gives today, in a stable order. */
export function posts(): Post[] {
  return [...ladderPosts(), ...scenePosts()];
}

/* ------------------------------------------------------------------------ */
/* MARKET (the CRM, `lib/kits/crm`)                                          */
/* ------------------------------------------------------------------------ */

/**
 * The customer groups an imported list can belong to: Heidi's sectors
 * (`config/sectors.ts`) and research partners. Adding a sector there adds it
 * here; nothing in the CRM names them.
 */
export const CRM_SEGMENTS: readonly { id: string; name: { de: string; en: string } }[] = [
  ...SECTORS.map((s) => ({ id: s.id, name: { de: s.name.de, en: s.name.en } })),
  { id: "partners", name: { de: "Forschung und Partner", en: "Research and partners" } },
];

/** Where Heidi starts: the city of Zurich, where the course's dialect is spoken. */
export const crmFocus = (site: Account) => site.place.town?.trim() === "Zürich";
/** How the market names the sites `crmFocus` accepts ("3 in Zürich city"). */
export const crmFocusLabel = { de: "in der Stadt Zürich", en: "in Zürich city" } as const;

/** The outreach id of a market unit: the anchor `/manage/growth#p-<id>` points to. */
export const prospectIdOf = (unitKey: string) => `crm.${unitKey.replace(/[^a-z0-9:._-]/g, ".")}`.slice(0, 120);

const sizeDe = (unit: string) => ({ beds: "Betten", staff: "Mitarbeitende", places: "Plätze" })[unit] ?? unit;

/**
 * A market unit someone chose to work on, as a prospect for the outreach
 * engine. Its first sentence is made only of what the imported list says
 * (sites, size, town): a fact about them with a source, not a claim. It has
 * no signal yet, so it grades cold until one is added.
 */
export function prospectFromUnit(unit: MarketUnit, contacts: readonly CrmContact[], order: number): Prospect {
  const first = unit.sites[0];
  const town = first?.place.town;
  const person = contacts.find((c) => c.email) ?? contacts[0];
  const size = unit.size ? `${new Intl.NumberFormat("de-CH").format(unit.size.value)} ${sizeDe(unit.size.unit)}` : "";
  // The fact comes from the list; the second sentence is the segment's own
  // agreed pain (`POSITIONING`), so nothing new is claimed here.
  const fact =
    unit.sites.length > 1
      ? `${unit.name} führt im Kanton Zürich ${unit.sites.length} Standorte${size ? ` mit zusammen ${size}` : ""}.`
      : `${unit.name}${town ? ` in ${town}` : ""}${size ? ` hat ${size}` : ""}.`;
  const hook = `${fact} ${positioningOf(first?.segment ?? "care").pain}`;
  const source = person?.provenance[0]?.url;
  return {
    id: prospectIdOf(unit.key),
    organisation: unit.name,
    segment: (first ?? unit.group)?.segment ?? "care",
    region: town ?? "ZH",
    language: "de",
    contact: {
      role: person?.role || positioningOf(first?.segment ?? "care").audience.split(",")[0]!,
      ...(person?.name ? { name: person.name } : {}),
      ...(source ? { source } : {}),
      ...(person?.email ? { email: person.email } : {}),
    },
    signals: [],
    why: [`${unit.sites.length} ${unit.sites.length === 1 ? "Standort" : "Standorte"}`, size, unit.inFocus ? `${unit.inFocus} in der Stadt Zürich` : ""].filter(Boolean).join(" · "),
    hook,
    ask: "Wer ist bei Ihnen für die Einarbeitung neuer Pflegemitarbeitender zuständig, und wäre ein kurzes Gespräch dazu sinnvoll?",
    order,
  };
}
