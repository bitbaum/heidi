import { DEFAULT_COURSE } from "../../course/registry.ts";

export const APPOINTMENT_COURSE = DEFAULT_COURSE.id;

/** Fictional calendars for the reciprocal appointment activity. Each round has one common alternative. */
export const APPOINTMENT_ROUNDS = [
  { original: "13:00", proposed: "14:00", organiser: ["14:00", "15:00", "16:00"], visitor: ["15:00", "17:00"] },
  { original: "09:00", proposed: "10:00", organiser: ["10:00", "11:00", "12:00"], visitor: ["08:00", "12:00"] },
] as const;

export type AppointmentRole = "organiser" | "visitor";
export const APPOINTMENT_SCENES = ["coffee-break", "apero", "relative-phone"];

export function appointmentCard(round: 0 | 1, role: AppointmentRole, de: boolean) {
  const entry = APPOINTMENT_ROUNDS[round];
  const times = entry[role].join(", ");
  if (role === "organiser") {
    return de
      ? `Der Termin um ${entry.original} fällt aus. Schlage ${entry.proposed} vor. Du kannst um ${times}. Antworte auf den Gegenvorschlag und bestätige die vereinbarte Zeit.`
      : `The ${entry.original} appointment is off. Suggest ${entry.proposed}. You are free at ${times}. Respond to the counterproposal and confirm the agreed time.`;
  }
  return de
    ? `Dein Termin war um ${entry.original}. Höre dir die Änderung an. Du kannst um ${times}. Nenne eine passende Alternative und bestätige am Ende die Zeit.`
    : `Your appointment was at ${entry.original}. Listen for the change. You are free at ${times}. Offer an alternative that works for you and confirm the final time.`;
}

export function appointmentInvitation(round: 0 | 1, role: AppointmentRole, de: boolean) {
  const number = round + 1;
  const roles = role === "organiser"
    ? (de ? "Ich organisiere den Termin, du kommst zu Besuch." : "I’ll organise the appointment and you’ll be the visitor.")
    : (de ? "Du organisierst den Termin, ich komme zu Besuch." : "You’ll organise the appointment and I’ll be the visitor.");
  return de
    ? `Üben wir «Einen Termin verschieben»? Öffne die Aufgabe hier im Gespräch und wähle Runde ${number}. ${roles} Welche Sprache üben wir?`
    : `Shall we practise rescheduling an appointment? Open the activity in this conversation and choose round ${number}. ${roles} Which language shall we practise?`;
}
