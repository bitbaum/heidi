/**
 * «Für Ihre Leitung»: the one page a training lead hands to the person who
 * signs (`/organisations/brief`, persona 2 in docs/product/personas.md).
 *
 * WHY A PAGE OF ITS OWN. The training lead is the champion; the
 * Pflegedienstleitung or HR signs (b2b-strategy §4). What reaches the second
 * person is whatever the first one can print or forward, and a link to a
 * sales page with a form is not that. So this is a sheet: what Heidi is, the
 * problem in their own building with its sources, what a pilot measures and
 * what it costs, on one A4 page.
 *
 * NOTHING NEW IS CLAIMED HERE. The facts are the sourced figures of
 * docs/product/b2b-strategy.md §2–3, each with the page it was read from;
 * the pilot, the cost, what a manager sees and who is behind it are the very
 * rows the care page prints (`sectors.ts`), read from there, so the sheet
 * cannot promise more than the page. No price: none is set for
 * organisations, and the strategy's planned seat price is a judgement, not
 * an offer.
 *
 * GERMAN AND ENGLISH, like every sector argument (see the top of
 * `sectors.ts`): the reader is a Swiss institution.
 */
import { BRIEF_SECTOR, DECISION_FAQ, SECTORS, type Copy } from "./sectors.ts";

export type BriefFact = {
  text: Copy;
  /** Every figure has the page it was read from; some have two. */
  sources: readonly string[];
};

/** A sector-page answer, by its English question: the sheet reuses them rather than re-wording them. */
export function faqAnswer(question: string): Copy {
  const entry = DECISION_FAQ.find((e) => e.q.en === question);
  if (!entry) throw new Error(`No decision answer asks «${question}»`);
  return entry.a;
}

const CARE = SECTORS.find((s) => s.id === BRIEF_SECTOR);
if (!CARE) throw new Error("The brief is about care, and care is not a sector");

export const BRIEF = {
  /** The sector the sheet is about: care, where selling starts (b2b-strategy §4). */
  sector: CARE,
  kicker: { de: "Für Ihre Leitung", en: "For your management" },
  title: { de: "Heidi für ein Pflegeteam", en: "Heidi for a care team" },
  lead: {
    de: "Was Heidi ist, welches Problem es bei Ihnen löst, was ein Pilot misst und was er kostet — auf einer Seite.",
    en: "What Heidi is, the problem it addresses at your place, what a pilot measures and what it costs — on one page.",
  },
  whatTitle: { de: "Was Heidi ist", en: "What Heidi is" },
  what: {
    de: "Eine Web-App, in der Pflegende das Zürichdeutsch ihrer Arbeit üben: den Rapport, eine Bewohnerin mit Schmerzen, Angehörige am Telefon. Jede Situation ist ein Gespräch, Satz für Satz, mit dem Hochdeutsch daneben. Wer noch kein Deutsch kann, lernt dieselbe Arbeit auf Hochdeutsch oder auf Französisch, von Anfang an. Eine Situation dauert etwa fünf Minuten, auf dem eigenen Handy, im Browser.",
    en: "A web app in which care staff practise the Zurich German of their work: the handover, a resident in pain, relatives on the phone. Each situation is a conversation, line by line, with Standard German beside it. Whoever has no German yet learns the same work in Standard German or in French, from the beginning. One situation takes about five minutes, on their own phone, in the browser.",
  },
  problemTitle: { de: "Das Problem im Alltag", en: "The problem on the floor" },
  problemLead: {
    de: "Angestellt wird auf Hochdeutsch, gearbeitet wird auf Mundart.",
    en: "Staff are hired on Standard German, but the work happens in dialect.",
  },
  facts: [
    {
      text: {
        de: "Am 15.11.2024 waren in der Schweiz 8’623 Pflegestellen ausgeschrieben, mehr als jede andere Stelle im Land; über 60 % der Inserate stammten von Personalvermittlern.",
        en: "On 15.11.2024 Switzerland had 8,623 open nursing posts, the most advertised job in the country; over 60% of the ads were placed by staffing firms.",
      },
      sources: ["https://www.obsan.admin.ch/sites/default/files/2025-08/obsan_bulletin_2025_01_d.pdf"],
    },
    {
      text: {
        de: "Im Kanton Zürich arbeiten 34’000 Pflegende auf Assistenzstufe in Heimen. Rund 45 % der Lernenden im Lehrgang Pflegehelfer/in SRK absolvieren ihn nicht in ihrer Erstsprache.",
        en: "In the canton of Zurich, 34,000 assistant-level care staff work in homes. About 45% of trainees on the Pflegehelfer/in SRK course take it outside their first language.",
      },
      sources: ["https://www.sbfi.admin.ch/dam/de/sd-web/omp-Q-GSgnx0/1.%20SRK-ZH_DE.pdf"],
    },
    {
      text: {
        de: "Verlangt wird Hochdeutsch, B2 für die Anerkennung durch das SRK: «Kein einziges Anerkennungsverfahren, keine kantonale Berufsausübungsbewilligung und kein Stelleninserat verlangt Schweizerdeutsch.»",
        en: "What is required is Standard German, B2 for recognition by the Swiss Red Cross: «Kein einziges Anerkennungsverfahren, keine kantonale Berufsausübungsbewilligung und kein Stelleninserat verlangt Schweizerdeutsch» — no recognition procedure, licence to practise or job ad asks for Swiss German.",
      },
      sources: [
        "https://www.redcross.ch/de/srk-dienstleistungen/anerkennung-auslaendischer-ausbildungsabschluesse/diese-sprachkenntnisse",
        "https://www.medicjobs.ch/blog/schweizerdeutsch-pflege-dialektverstaendnis-auslaendische-pflegekraefte",
      ],
    },
    {
      text: {
        de: "In einer Befragung von Spitalpersonal in Bern und im Thurgau (103 Antworten) verstehen die ausländischen Fachkräfte Mundart, aber nur 57 % sagen, sie könnten sie sprechen. Mit alten und schwer kranken Patienten wechseln sie in die Mundart.",
        en: "In a survey of hospital staff in Bern and Thurgau (103 answers), the foreign staff understand dialect, but only 57% say they can speak it. With old and seriously ill patients they switch to dialect.",
      },
      sources: ["https://gupea.ub.gu.se/handle/2077/64674"],
    },
    {
      text: {
        de: "Im Freiburger Spital sagte ein Patient «Müeh z'blaase» (blaase heisst atmen), und das Team untersuchte die Blase.",
        en: "At the Fribourg cantonal hospital a patient said «Müeh z'blaase» (blaase means to breathe), and the team examined the bladder.",
      },
      sources: ["https://www.h-fr.ch/de/newsroom/medienmitteilungen/das-medizinisch-pflegerische-personal-wird-fuer-senslerdeutsch-sensibilisiert"],
    },
  ] satisfies readonly BriefFact[],
  pilotTitle: { de: "Was ein Pilot misst", en: "What a pilot measures" },
  seeTitle: { de: "Was die Leitung sieht", en: "What management sees" },
  costTitle: { de: "Was es kostet", en: "What it costs" },
  whoTitle: { de: "Wer dahinter steht", en: "Who is behind it" },
  next: { de: "Pilot anfragen", en: "Ask for a pilot" },
  sourcesNote: {
    de: "Die Zahlen stammen aus den verlinkten Quellen, zusammengestellt am 13. Dezember 2026. Heidi hat heute keine Kunden und keine abgeschlossenen Piloten.",
    en: "The figures are from the linked sources, compiled on 13 December 2026. Heidi has no customers and no completed pilots today.",
  },
  print: { de: "Drucken oder als PDF sichern", en: "Print or save as PDF" },
  back: { de: "Zurück zu Heidi für Organisationen", en: "Back to Heidi for organisations" },
} as const;

/** The answers the sheet reuses from the care page, read once so a renamed question fails at start-up and in the test. */
export const BRIEF_ANSWERS = {
  see: faqAnswer("What do I see as a manager?"),
  cost: faqAnswer("What does it cost?"),
  who: faqAnswer("Who is behind it?"),
} as const;
