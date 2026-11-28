import type { RoadmapDoc } from "@bitbaum/bip-kit";
import type { SectorLocale } from "./sectors.ts";

// `ROADMAP.md` at the repo root is the copy the fleet map
// (loki.orangecat.ch/api/fleet/map) reads: buckets as `##`, the English items
// as `###`, each item's line underneath. It changes in the same PR as this
// file, and `records.test.ts` fails when the two lists of items differ.

/**
 * What is coming, what is stuck, and what will never be built.
 *
 * WHY THE SHAPE COMES FROM `bip-kit`. The fleet already owns a content
 * contract for exactly this — "blog, roadmap, changelog on your product site"
 * — with nine adopters, and Heidi was not one of them. The register was read,
 * the package was read, and `RoadmapDoc` is the right shape as it stands: an
 * eyebrow, a lede, buckets of items, each item a title and one line. Writing a
 * tenth version of that in this repo is the thing there is no excuse for.
 *
 * What did NOT get adopted is `bip-kit/react`. Heidi has its own tokens and
 * its own type scale, and a reference renderer would fight both; the package's
 * own README expects that and ships the contract separately for the purpose.
 * Types from `bip-kit`, markup from here.
 *
 * TWO DOCUMENTS, GERMAN AND ENGLISH, not seven. The same call `sectors.ts` and
 * `investors.ts` already made and for the same reason: this is an argument
 * about a project rather than interface copy, and seven machine-checked
 * translations of a commitment would be six liabilities. `RoadmapDoc` is a
 * single-language document by design, so two of them is the contract used as
 * intended rather than bent.
 *
 * WHAT THIS PAGE IS FOR, revised 2026-09-25. It is where a learner, an
 * organisation and an investor see where Heidi is going. It says so with
 * confidence, because the direction is decided. Two rules hold:
 *
 *   1. NOTHING IS DATED. No quarters, no "coming soon". The ORDER carries the
 *      argument, and an order does not age the way a missed quarter does.
 *   2. NOTHING HERE CLAIMS WHAT IS NOT TRUE. Planned things are written as
 *      plans; nothing is presented as shipped before it is. Internal
 *      constraints and how the work gets done are not this page's subject —
 *      HEIDI.md §9 holds the reasoning, and the internal notes live there.
 *
 * This is the ONE list. HEIDI.md §9 used to keep a second, numbered copy that
 * went stale twice; it now links here, and a test refuses it growing back.
 */
export const ROADMAP: Record<SectorLocale, RoadmapDoc> = {
  de: {
    eyebrow: "Stand 28. November 2026",
    title: "Was als Nächstes kommt",
    lede:
      "Heidi macht Zürichdeutsch verständlich — Situation für Situation, für Einzelne und für Organisationen, deren Leute hier leben und arbeiten. Hier steht, in welcher Reihenfolge wir das ausbauen, und warum.",
    buckets: [
      {
        title: "Jetzt in Arbeit",
        summary: "Wird gerade gebaut.",
        items: [
          {
            id: "native-review",
            title: "Menschen aus Zürich lesen die Sätze gegen",
            line: "Wer Zürichdeutsch spricht, prüft die Situationen Satz für Satz, zuerst die aus der Pflege. Was nicht stimmt, korrigieren wir, und jede Situation sagt offen, wie viel gegengelesen ist.",
          },
          {
            id: "zurich-lexicon",
            title: "Ein Zürcher Lexikon gegen erfundene Fakten",
            line: "Heidi prüft heute Formen und Regeln. Als Nächstes prüft sie auch einzelne Bedeutungen gegen eine Wortliste.",
          },
        ],
      },
      {
        title: "Als Nächstes",
        summary: "Entschieden und geplant.",
        items: [
          {
            id: "solon-voice",
            title: "Mitreden über Solon",
            line: "Wer eine Stimme im Fahrplan will, bekommt sie in Solon: mit dem OrangeCat-Konto, das auch Heidi nutzt, und einem Sitz in Heidis Organisation dort.",
            details: [
              "Abstimmen über Punkte des Fahrplans und neue Vorschläge — nachvollziehbar protokolliert, auf Wunsch mit eigener Bitcoin-Signatur.",
              "Hinweise zu jeder Seite gehen weiterhin über das Rückmelde-Fenster.",
            ],
          },
        ],
      },
      {
        title: "Danach",
        summary: "Die Richtung steht.",
        items: [
          {
            id: "french",
            title: "Dasselbe für Französisch",
            line: "Derselbe Bau, eine andere Sprache und ein anderer Name — für alle, die in der Romandie arbeiten. Danach Ukrainisch.",
          },
          {
            id: "listening-lab",
            title: "Das Hörlabor",
            line: "Viele verschiedene Zürcher Stimmen, denn wer mehrere Sprecher hört, versteht auch den nächsten.",
          },
          {
            id: "more-dialects",
            title: "Mehr Mundarten",
            line: "Bern, Basel, die Ostschweiz und weitere — mit Kontrasten, die zeigen, was sich von Ort zu Ort ändert.",
          },
          {
            id: "pro",
            title: "Heidi Pro",
            line: "Unbegrenzter Chat und mehr für alle, die schneller vorankommen wollen.",
          },
          {
            id: "learning-together",
            title: "Gemeinsam lernen",
            line: "Sehen, wie du im Vergleich vorankommst, und mit anderen ins Gespräch kommen, die dieselben Situationen üben.",
          },
        ],
      },
    ],
  },
  en: {
    eyebrow: "As of 28 November 2026",
    title: "What comes next",
    lede:
      "Heidi makes Zurich German understandable — situation by situation, for individuals and for organisations whose people live and work here. This is the order we are building it in, and why.",
    buckets: [
      {
        title: "In progress",
        summary: "Being built now.",
        items: [
          {
            id: "native-review",
            title: "People from Zurich check the lines",
            line: "Zurich German speakers check the situations line by line, the care ones first. What is wrong we correct, and each situation says openly how much has been checked.",
          },
          {
            id: "zurich-lexicon",
            title: "A Zurich lexicon against invented facts",
            line: "Heidi checks forms and rules today. Next it also checks individual meanings against a word list.",
          },
        ],
      },
      {
        title: "Next",
        summary: "Decided and planned.",
        items: [
          {
            id: "solon-voice",
            title: "Have a say through Solon",
            line: "A voice in the roadmap comes through Solon: with the same OrangeCat account Heidi uses, and a seat in Heidi’s organisation there.",
            details: [
              "Votes on roadmap items and new proposals — on an auditable record, signed with your own Bitcoin key if you want.",
              "Pointing at anything on any page still goes through the feedback widget.",
            ],
          },
        ],
      },
      {
        title: "After that",
        summary: "The direction is set.",
        items: [
          {
            id: "french",
            title: "The same for French",
            line: "The same build, another language and another name — for everyone who works in Romandie. Ukrainian after that.",
          },
          {
            id: "listening-lab",
            title: "The listening lab",
            line: "Many different Zurich voices — people who hear several speakers understand the next one better.",
          },
          {
            id: "more-dialects",
            title: "More dialects",
            line: "Bern, Basel, eastern Switzerland and more — with contrasts that show what changes from place to place.",
          },
          {
            id: "pro",
            title: "Heidi Pro",
            line: "Unlimited chat and more, for anyone who wants to move faster.",
          },
          {
            id: "learning-together",
            title: "Learning together",
            line: "See how your progress compares, and talk with others practising the same situations.",
          },
        ],
      },
    ],
  },
};
