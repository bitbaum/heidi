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
    eyebrow: "Fahrplan",
    title: "Was als Nächstes kommt",
    lede: "Heidi beginnt mit Zürichdeutsch für Arbeit und Alltag. Wir verbessern Lektionen, Alltagshilfe und gemeinsames Üben und nutzen dasselbe System dann für weitere Kurse.",
    buckets: [
      {
        title: "Jetzt in Arbeit",
        summary: "Zürichdeutsch im Alltag und in den Lektionen verbessern, und die geschriebenen Kurse prüfen lassen.",
        items: [
          {
            id: "native-review",
            title: "Zürichdeutsch gegenlesen",
            line: "Situationen und Aufnahmen mit Menschen prüfen, die Zürichdeutsch sprechen. Den Anfang macht die Pflege. Herkunft und Prüfstand bleiben sichtbar."
          },
          {
            id: "zurich-lexicon",
            title: "Antworten mit Zürcher Wortschatz prüfen",
            line: "Den Wortschatz ausbauen, mit dem Heidi Bedeutungen in Chat und Übungen prüfen kann."
          },
          {
            id: "zurich-journey",
            title: "Zürichdeutsch im Alltag anwenden",
            line: "Die Lernwege vertiefen und prüfen, ob Lernende eine echte Nachricht verstehen, beantworten und dieselbe Fähigkeit im Gespräch einsetzen können."
          },
          {
            id: "swiss-standard",
            title: "Schweizer Hochdeutsch: geschrieben, wird geprüft",
            line: "Der Kurs ist geschrieben, mit Lernwegen fürs Ankommen, die Arbeit, die Familie, die Gesundheit, Ämter, das Schreiben und den fide-Test. Er geht auf, sobald Menschen, die Schweizer Hochdeutsch sprechen, seine Sätze geprüft haben."
          },
          {
            id: "french",
            title: "Französisch, Italienisch und Rätoromanisch: geschrieben, werden geprüft",
            line: "Die Kurse in Westschweizer Französisch, Schweizer Italienisch und Rätoromanisch sind geschrieben und bleiben zu, bis Menschen, die sie sprechen, die Sätze geprüft haben."
          }
        ]
      },
      {
        title: "Als Nächstes",
        summary: "Hören, Sprechen und gemeinsames Üben ausbauen.",
        items: [
          {
            id: "listening-lab",
            title: "Mehr Stimmen und bessere Rückmeldung beim Sprechen",
            line: "Hörlektionen aus belegten Aufnahmen bauen. Zeigen, was Heidi verstanden hat, und einen konkreten nächsten Schritt anbieten, wenn die Aufnahme ihn stützt."
          },
          {
            id: "learning-together",
            title: "Mit anderen und mit Lehrpersonen üben",
            line: "Stammtisch, Sprachaustausch und Herausforderungen um gemeinsame Aufgaben, Übungen für allein und eine Auswahl fürs Teilen ergänzen. Zuerst Sprachnachrichten ausprobieren."
          },
          {
            id: "more-dialects",
            title: "Erster Mundartvergleich mit Berndeutsch",
            line: "Eine Berner Hörlektion prüfen und aufnehmen. Damit prüfen, ob Inhalte, Aufnahmen und akzeptierte Formen ihrer Mundart zugeordnet bleiben."
          }
        ]
      },
      {
        title: "Danach",
        summary: "Weitere Kurse und Zielgruppen erschliessen.",
        items: [
          {
            id: "more-languages",
            title: "Weitere Sprachen im selben Kurssystem",
            line: "Mit geprüftem Material und Rückmeldungen von Lernenden weitere Sprachen ergänzen, etwa Dänisch, Englisch, Spanisch, Ukrainisch und Russisch."
          },
          {
            id: "audiences",
            title: "Organisationen und jüngere Lernende",
            line: "Organisationen haben schon Einladungslinks und Plätze für ihr Team. Als Nächstes: klare Kursrechte und Nutzungslimiten pro Organisation, und ein eigenes, altersgerechtes Lernen für Kinder."
          },
          {
            id: "solon-voice",
            title: "Mitreden über Solon",
            line: "Erproben, wie Lernende Themen über Heidis Organisation vorschlagen und diskutieren können. Rückmeldungen sind schon auf jeder Seite möglich."
          }
        ]
      }
    ]
  },
  en: {
    eyebrow: "Roadmap",
    title: "What comes next",
    lede: "Start with Zürich German for work and daily life. Improve the lessons, everyday help and practice with other people, then use the same system for more courses.",
    buckets: [
      {
        title: "In progress",
        summary: "Improve Zürich German lessons and everyday help, and have the written courses checked.",
        items: [
          {
            id: "native-review",
            title: "Review Zürich German with speakers",
            line: "Review the situations and their recordings with speakers, starting with care. Show learners the origin and review state of the material."
          },
          {
            id: "zurich-lexicon",
            title: "Ground answers in Zürich vocabulary",
            line: "Extend the vocabulary Heidi can use to check meanings in chat and exercises."
          },
          {
            id: "zurich-journey",
            title: "Make Zürich practice useful in everyday life",
            line: "Deepen the guided paths and test whether learners can understand a real message, write a reply and use the same skill aloud."
          },
          {
            id: "swiss-standard",
            title: "Swiss Standard German: written, being checked",
            line: "The course is written, with paths for arriving, work, family, health, offices, writing and the fide test. It opens once people who speak Swiss Standard German have checked its lines."
          },
          {
            id: "french",
            title: "French, Italian and Romansh: written, being checked",
            line: "The Swiss French, Swiss Italian and Romansh courses are written and stay closed until people who speak them have checked the lines."
          }
        ]
      },
      {
        title: "Next",
        summary: "Build out listening, speaking and practice with other people.",
        items: [
          {
            id: "listening-lab",
            title: "More voices and better speaking feedback",
            line: "Build listening lessons from sourced recordings. Show what Heidi heard and give one specific next step when the recording supports it."
          },
          {
            id: "learning-together",
            title: "Practice activities for partners and tutors",
            line: "Build on the Stammtisch, language exchange and challenges with shared activities, a solo option and a choice of what to share. Try voice messages before live audio rooms."
          },
          {
            id: "more-dialects",
            title: "First regional comparison in Bernese",
            line: "Review and record a Bernese listening lesson. Use it to check that content, audio and accepted forms stay tied to their variety."
          }
        ]
      },
      {
        title: "Later",
        summary: "Extend the system to more courses and audiences.",
        items: [
          {
            id: "more-languages",
            title: "More languages through the same course system",
            line: "Extend to languages such as Danish, English, Spanish, Ukrainian and Russian as reviewed material and learner testing allow."
          },
          {
            id: "audiences",
            title: "Organisations and younger learners",
            line: "Organisations already have join links and seats for their team. Next: clear course permissions and usage limits per organisation, and a separate, age-appropriate experience for children."
          },
          {
            id: "solon-voice",
            title: "Have a say through Solon",
            line: "Explore how learners can propose and discuss roadmap items through Heidi’s organisation. The feedback widget already takes feedback from any page."
          }
        ]
      }
    ]
  }
};
