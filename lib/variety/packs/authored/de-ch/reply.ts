import type { LineRef, ReplyTemplate } from "../../../../domain/practice/templates/template.ts";

/**
 * «Which reply fits?» for the Swiss Standard German course: a line is heard,
 * four replies are offered, one answers it.
 *
 * WHY THIS KIND FIRST. It is the nearest a tap gets to speaking: the learner
 * hears what a counter, a doctor or a neighbour asks and chooses what to say
 * back. Understanding is proven by acting on it, and the reply is rehearsed
 * on the way.
 *
 * EVERY SENTENCE IS A LINE THE SCENES ALREADY SAY, so nothing here is new
 * German: the heard line and its right reply follow each other in a scene,
 * and each wrong reply is a real reply to a DIFFERENT question (a class
 * where a ticket type was asked, a date where a temperature was). Never
 * «could you repeat that», which fits every question ever asked.
 *
 * NO «EITHER … OR» QUESTIONS. The right reply repeats a word of the question
 * («Erste oder zweite Klasse?» — «Zweite Klasse.»), so it is found by matching
 * sounds, without understanding; the question standard refuses them.
 */
const L = (scene: string, line: number): LineRef => ({ scene, line });

export const REPLY: readonly ReplyTemplate[] = [
  // Yes or no first.
  { id: "allergien", heard: L("pharmacy-counter", 12), right: L("pharmacy-counter", 13), wrong: [L("train-counter", 4), L("registration-office", 8), L("parcel-pickup", 16)], lesson: "yes-no", listen: { word: "Allergien", means: "allergies" } },
  { id: "einen-sack", heard: L("supermarket", 9), right: L("supermarket", 10), wrong: [L("train-counter", 9), L("appointment-email", 11), L("registration-office", 5)], lesson: "yes-no", listen: { word: "Sack", means: "bag" } },
  { id: "heute-fahren", heard: L("train-counter", 8), right: L("train-counter", 9), wrong: [L("supermarket", 10), L("registration-office", 5), L("parcel-pickup", 16)], lesson: "yes-no", listen: { word: "heute", means: "today" } },
  { id: "neu-in-der-gemeinde", heard: L("registration-office", 2), right: L("registration-office", 3), wrong: [L("supermarket", 10), L("doctor-by-phone", 9), L("job-interview", 9)], lesson: "yes-no", listen: { word: "neu", means: "new" } },
  { id: "schon-patient", heard: L("doctor-by-phone", 2), right: L("doctor-by-phone", 3), wrong: [L("registration-office", 13), L("parcel-pickup", 16), L("job-interview", 13)], lesson: "yes-no", listen: { word: "schon", means: "already" } },
  { id: "andere-medikamente", heard: L("pharmacy-counter", 14), right: L("pharmacy-counter", 15), wrong: [L("registration-office", 5), L("job-interview", 9), L("morning-care", 15)], lesson: "yes-no", listen: { word: "Medikamente", means: "medicines" } },
  { id: "gut-gefunden", heard: L("job-interview", 0), right: L("job-interview", 1), wrong: [L("supermarket", 10), L("doctor-by-phone", 9), L("job-interview", 13)], lesson: "yes-no", listen: { word: "gefunden", means: "found" } },
  { id: "alle-du", heard: L("first-workday", 1), right: L("first-workday", 2), wrong: [L("registration-office", 5), L("bank-account", 5), L("job-interview", 13)], lesson: "yes-no", listen: { word: "in Ordnung", means: "all right" } },
  { id: "wegen-der-wohnung", heard: L("flat-viewing", 0), right: L("flat-viewing", 1), wrong: [L("supermarket", 10), L("job-interview", 13), L("relative-phone", 4)], lesson: "yes-no", listen: { word: "Wohnung", means: "flat" } },
  { id: "zimmer-uebernehmen", heard: L("handover", 12), right: L("handover", 13), wrong: [L("registration-office", 8), L("train-counter", 4), L("parcel-pickup", 16)], lesson: "yes-no", listen: { word: "übernehmen", means: "take over" } },
  { id: "mutter-besuchen", heard: L("relative-phone", 14), right: L("relative-phone", 15), wrong: [L("registration-office", 13), L("doctor-by-phone", 9), L("parcel-pickup", 16)], lesson: "yes-no", listen: { word: "besuchen", means: "visit" } },
  // The question word decides.
  { id: "neue-adresse", heard: L("registration-office", 7), right: L("registration-office", 8), wrong: [L("new-neighbours", 4), L("doctor-by-phone", 9), L("job-interview", 9)], lesson: "question-word", listen: { word: "Adresse", means: "address" } },
  { id: "was-fehlt", heard: L("doctor-by-phone", 4), right: L("doctor-by-phone", 5), wrong: [L("doctor-by-phone", 7), L("new-neighbours", 2), L("bank-account", 5)], lesson: "question-word", listen: { word: "Was fehlt", means: "what is wrong" } },
  { id: "wie-viele", heard: L("parcel-pickup", 15), right: L("parcel-pickup", 16), wrong: [L("train-counter", 4), L("doctor-by-phone", 9), L("supermarket", 8)], lesson: "question-word", listen: { word: "Wie viele", means: "how many" } },
  { id: "wann-anfangen", heard: L("job-interview", 12), right: L("job-interview", 13), wrong: [L("registration-office", 13), L("pharmacy-counter", 15), L("parcel-pickup", 16)], lesson: "question-word", listen: { word: "Wann", means: "when" } },
  { id: "wo-staerken", heard: L("job-interview", 8), right: L("job-interview", 9), wrong: [L("doctor-by-phone", 9), L("bank-account", 5), L("job-interview", 13)], lesson: "question-word", listen: { word: "Stärken", means: "strengths" } },
  { id: "wo-brille", heard: L("morning-care", 14), right: L("morning-care", 15), wrong: [L("registration-office", 5), L("doctor-by-phone", 5), L("parcel-pickup", 16)], lesson: "question-word", listen: { word: "Wo", means: "where" } },
];
