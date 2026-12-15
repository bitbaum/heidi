import type { CourseBand } from "../../course/bands.ts";

/**
 * The Zurich course in three bands (L10), each a CAPABILITY, said as what a
 * learner can do in Zurich at its end. Not a CEFR level and never shown as
 * one: no A1 or B2 is claimed for this course until a band's outcomes are
 * independently assessed with learners (PRD L10, "a published A1 or B2 claim
 * has defined content and independently assessed outcomes").
 *
 * Every band is made of scenes the situation packs already have, in the
 * order a newcomer meets them: the shop and the tram before the Gemeinde,
 * the Gemeinde before a handover at full speed. Its exit forms are drawn
 * from those scenes' questions by `bandForms`, one pair per skill.
 */
export const ZURICH_BANDS: readonly CourseBand[] = [
  {
    id: "first-contact",
    can: [
      { de: "Verstehe kurze Sätze an der Kasse, im Tram und unter Nachbarn.", en: "Follow short lines at the till, on the tram and between neighbours." },
      { de: "Antworte mit wenigen Wörtern, wenn dich jemand anspricht.", en: "Answer in a few words when someone speaks to you." },
      { de: "Verstehe eine Uhrzeit und eine Einladung.", en: "Catch a time and an invitation." },
    ],
    scenes: ["shopping", "bakery", "tram", "asking-the-way", "neighbours", "small-talk", "apero", "restaurant", "laundry-room"],
  },
  {
    id: "appointments-and-offices",
    can: [
      { de: "Vereinbare und verschiebe einen Termin am Telefon und frag nach, wenn du etwas nicht verstanden hast.", en: "Make and move an appointment on the phone, and ask again when you did not catch something." },
      { de: "Verstehe, was dich die Gemeinde, die Bank, die Post und die Praxis fragen.", en: "Follow what the Gemeinde, the bank, the post office and the practice ask you." },
      { de: "Erkenne ein höfliches Nein.", en: "Recognise a polite no." },
    ],
    scenes: ["appointment", "municipality", "bank", "post-office", "pharmacy", "doctor", "new-doctor", "health-insurance", "school-parents", "indirect-no"],
  },
  {
    id: "work-and-care",
    can: [
      { de: "Verstehe Kolleginnen in vollem Tempo bei einer Übergabe, in einer Sitzung oder auf der Station.", en: "Follow colleagues at full speed at a handover, in a meeting or on the ward." },
      { de: "Antworte passend auf eine Frage von Bewohnern, Besuch oder Angehörigen am Telefon.", en: "Give a fitting answer to a resident, a visitor or a relative on the phone." },
      { de: "Gib weiter, was du gehört hast.", en: "Pass on what you heard." },
    ],
    scenes: [
      "at-work", "team-meeting", "coffee-break", "handover", "morning-care", "washing-dressing", "meals", "medication-round",
      "pain", "pain-detail", "doctor-rounds", "visitors", "relative-phone", "first-day", "evening-unrest", "night-check",
    ],
  },
];
