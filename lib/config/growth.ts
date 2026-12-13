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
  segment: "care" | "hospitals";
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
];

export const positioningOf = (segment: string) => POSITIONING.find((p) => p.segment === segment) ?? POSITIONING[0]!;

const SEEN = "2026-12-13";

/**
 * The organisations, in the strategy's order (§4 of the strategy). Each
 * signal was read on the page it links to on `SEEN`.
 */
export const PROSPECTS: readonly Prospect[] = [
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

/**
 * THE SEQUENCE, four touches (`CADENCE`). Every touch adds something new and
 * stands on its own; the first is about them, the second brings a fact with
 * its source, the third the offer, the fourth closes the file. Formal, Swiss
 * spelling (ss), plain text, one link each.
 */
const SEQUENCE_DE: readonly { subject: Record<Positioning["segment"], string>; body: string }[] = [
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

/** The draft for one touch, filled and with its tracked link. Checked by `problemsOf` before it is shown. */
export function draftFor(prospect: Prospect, step: number, who: { from: string; name?: string }): MailDraft {
  const template = SEQUENCE_DE[Math.min(step, SEQUENCE_DE.length - 1)]!;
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
  return { subject: template.subject[p.segment], body: fill(template.body, values) };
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
