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
    lede: "Zürichdeutsch, Schweizer Hochdeutsch, Westschweizer Französisch, Schweizer Italienisch, Rätoromanisch und Englisch sind offen: alle vier Landessprachen, dazu die Mundart und Englisch. Wir bauen Sprechen, Hören und Situationen in allen sechs aus.",
    buckets: [
      {
        title: "Jetzt in Arbeit",
        summary: "Die sechs offenen Kurse ausbauen.",
        items: [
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
            title: "Schweizer Hochdeutsch und Westschweizer Französisch: offen, werden ausgebaut",
            line: "Beide Kurse sind offen, mit Lernwegen, Grammatik, Hörfragen und einem Test vorher und nachher für Pflege, Spitäler, Schulen, Relocation und Arbeitgeber. Als Nächstes kommen mehr Sprechen und mehr Situationen dazu."
          },
          {
            id: "french",
            title: "Rätoromanisch: offen, wird ausgebaut",
            line: "Der Kurs in Rumantsch Grischun ist offen, mit Gesprächen für Arbeit, Alltag, Prüfung und Einbürgerung. Als Nächstes lesen Romaninnen und Romanen die Sätze gegen und sprechen sie auf: Eine Stimme, die wir verwenden dürfen, gibt es noch nicht."
          },
          {
            id: "fair-grading",
            title: "Übungsantworten in allen Kursen fair bewerten",
            line: "Bei Artikelübungen zählt der richtige Artikel mit oder ohne Nomen und unabhängig von der Grossschreibung. Für schriftliche Übersetzungen lassen sich gleichwertige Antworten pro Aufgabe hinterlegen. Lernende können Bewertungen melden. Alle sechs Kursvarianten üben Synonyme und Antonyme zum Thema Tempo. Weitere geprüfte Alternativen und mehr Wortschatz folgen."
          }
        ]
      },
      {
        title: "Als Nächstes",
        summary: "Hören, Sprechen und gemeinsames Üben ausbauen.",
        items: [
          {
            id: "english",
            title: "Erklärungen in deiner Sprache",
            line: "Jeder Kurs wird in mindestens drei Sprachen erklärt, Zürichdeutsch und Rätoromanisch in fünf: Deutsch, Englisch, Französisch, Italienisch und Russisch. Als Nächstes kommen Bedeutungen in weiteren Sprachen."
          },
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
          },
          {
            id: "paid-plans",
            title: "Plus, Max und der Pass im Verkauf",
            line: "Die Preise stehen fest und sind auf der Seite der Abos zu sehen. Bezahlen ist noch nicht eingeschaltet; bis dahin nimmt der Knopf eine Adresse entgegen und es wird nichts belastet."
          }
        ]
      },
      {
        title: "Danach",
        summary: "Weitere Kurse und Zielgruppen erschliessen.",
        items: [
          {
            id: "native-review",
            title: "Zürichdeutsch gegenlesen",
            line: "Situationen und Aufnahmen mit Menschen prüfen, die Zürichdeutsch sprechen. Den Anfang macht die Pflege. Herkunft und Prüfstand bleiben sichtbar."
          },
          {
            id: "more-languages",
            title: "Weitere Sprachen im selben Kurssystem",
            line: "Mit Rückmeldungen von Lernenden weitere Sprachen ergänzen, etwa Dänisch, Spanisch, Ukrainisch und Russisch."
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
    lede: "Zürich German, Swiss Standard German, Swiss French, Swiss Italian, Romansh and English are open: all four national languages, the dialect and English. We build out speaking, listening and situations in all six.",
    buckets: [
      {
        title: "In progress",
        summary: "Build out the six open courses.",
        items: [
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
            title: "Swiss Standard German and Swiss French: open, being built out",
            line: "Both courses are open, with learning paths, grammar, listening questions and a check before and after for care, hospitals, schools, relocation and employers. More speaking and more situations come next."
          },
          {
            id: "french",
            title: "Romansh: open, being built out",
            line: "The course in Rumantsch Grischun is open, with conversations for work, everyday life, the exam and citizenship. Next, Romansh speakers read the lines and record them: there is no voice yet that we may use."
          },
          {
            id: "fair-grading",
            title: "Improve exercise grading across courses",
            line: "Article drills accept a correct article with or without its noun, regardless of case. Typed translations can list equivalent answers for the specific prompt. Practice and test results can send disputed answers for review. All six course varieties have introductory synonym and antonym exercises about speed. Expand the verified alternatives and cover more vocabulary."
          }
        ]
      },
      {
        title: "Next",
        summary: "Build out listening, speaking and practice with other people.",
        items: [
          {
            id: "english",
            title: "Explanations in your own language",
            line: "Every course is explained in at least three languages, Zurich German and Romansh in five: German, English, French, Italian and Russian. Meanings in more languages come next."
          },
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
          },
          {
            id: "paid-plans",
            title: "Plus, Max and the pass on sale",
            line: "The prices are set and shown on the plans page. Payment is not switched on yet; until it is, the button takes an address and nothing is charged."
          }
        ]
      },
      {
        title: "Later",
        summary: "Extend the system to more courses and audiences.",
        items: [
          {
            id: "native-review",
            title: "Review Zürich German with speakers",
            line: "Review the situations and their recordings with speakers, starting with care. Show learners the origin and review state of the material."
          },
          {
            id: "more-languages",
            title: "More languages through the same course system",
            line: "Extend to languages such as Danish, Spanish, Ukrainian and Russian as learner testing allows."
          },
          {
            id: "audiences",
            title: "Organizations and younger learners",
            line: "Organizations already have join links and seats for their team. Next: clear course permissions and usage limits per organization, and a separate, age-appropriate experience for children."
          },
          {
            id: "solon-voice",
            title: "Have a say through Solon",
            line: "Explore how learners can propose and discuss roadmap items through Heidi’s organization. The feedback widget already takes feedback from any page."
          }
        ]
      }
    ]
  }
};
