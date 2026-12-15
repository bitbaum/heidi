import type { Activity, ActivityRound } from "../../domain/exchange/activity.ts";

/**
 * «Einen Termin verschieben»: the Zürich pilot's authored pair activity
 * (PRD T02, first built in #515). One person organises an appointment that
 * has to move, the other is the visitor; each reads only their own card, and
 * the two talk until they agree on a new time.
 *
 * The calendars are fictional, and each round has exactly ONE time both are
 * free at that is not the first proposal (`appointment.test.ts` holds that),
 * so the conversation has to go through a counterproposal to end.
 */
export const APPOINTMENT_ROUNDS = [
  { original: "13:00", proposed: "14:00", organiser: ["14:00", "15:00", "16:00"], visitor: ["15:00", "17:00"] },
  { original: "09:00", proposed: "10:00", organiser: ["10:00", "11:00", "12:00"], visitor: ["08:00", "12:00"] },
] as const;

export type AppointmentRole = "organiser" | "visitor";

/** The Zürich lessons after which the activity is offered: each is about agreeing on a time. */
export const APPOINTMENT_SCENES: readonly string[] = ["coffee-break", "apero", "relative-phone", "appointment"];

function round(entry: (typeof APPOINTMENT_ROUNDS)[number]): ActivityRound {
  const organiser = entry.organiser.join(", ");
  const visitor = entry.visitor.join(", ");
  return {
    cards: {
      organiser: {
        de: `Der Termin um ${entry.original} fällt aus. Schlage ${entry.proposed} vor. Du kannst um ${organiser}. Antworte auf den Gegenvorschlag und bestätige die vereinbarte Zeit.`,
        en: `The ${entry.original} appointment is off. Suggest ${entry.proposed}. You are free at ${organiser}. Respond to the counterproposal and confirm the agreed time.`,
      },
      visitor: {
        de: `Dein Termin war um ${entry.original}. Höre dir die Änderung an. Du kannst um ${visitor}. Nenne eine passende Alternative und bestätige am Ende die Zeit.`,
        en: `Your appointment was at ${entry.original}. Listen for the change. You are free at ${visitor}. Offer an alternative that works for you and confirm the final time.`,
      },
    },
  };
}

export const APPOINTMENT_ACTIVITY: Activity = {
  id: "reschedule-appointment",
  course: "gsw-zh",
  title: { de: "Einen Termin verschieben", en: "Reschedule an appointment" },
  brief: {
    de: "Vereinbart die erste Übungssprache. Eine Person organisiert den Termin, die andere kommt zu Besuch. Jede liest nur ihre eigene Karte. Sprecht, bis ihr euch auf eine neue Zeit geeinigt habt.",
    en: "Agree on the language for the first round. One person organises the appointment and the other visits. Each reads only their own card. Talk until you agree on a new time.",
  },
  stage: { lessons: APPOINTMENT_SCENES, focus: "transfer" },
  roles: [
    {
      id: "organiser",
      name: { de: "Ich organisiere", en: "I organise" },
      objective: {
        de: "Verschiebe den Termin: Schlage eine neue Zeit vor, geh auf den Gegenvorschlag ein und bestätige die vereinbarte Zeit.",
        en: "Move the appointment: suggest a new time, respond to the counterproposal and confirm the agreed time.",
      },
    },
    {
      id: "visitor",
      name: { de: "Ich komme zu Besuch", en: "I visit" },
      objective: {
        de: "Finde eine Zeit, die dir passt: Verstehe die Änderung, nenne eine Alternative und bestätige die Zeit am Ende.",
        en: "Find a time that suits you: understand the change, offer an alternative and confirm the time at the end.",
      },
    },
  ],
  rounds: APPOINTMENT_ROUNDS.map(round),
  // Alone: the practice calls to move the appointment, and the learner answers it.
  // So the practice's side of the scene is the organiser's, the learner's the visitor's.
  solo: { situation: "appointment", seats: { other: "organiser", learner: "visitor" } },
};

export const ZURICH_ACTIVITIES: readonly Activity[] = [APPOINTMENT_ACTIVITY];
