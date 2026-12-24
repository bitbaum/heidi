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
 */
const L = (scene: string, line: number): LineRef => ({ scene, line });

export const REPLY: readonly ReplyTemplate[] = [
  // One of two is wanted back.
  { id: "einfach-oder-retour", heard: L("train-counter", 1), right: L("train-counter", 2), wrong: [L("supermarket", 15), L("doctor-by-phone", 7), L("registration-office", 8)], lesson: "either-or", listen: { word: "oder", means: "or" } },
  { id: "erste-oder-zweite", heard: L("train-counter", 3), right: L("train-counter", 4), wrong: [L("train-counter", 2), L("doctor-by-phone", 13), L("new-neighbours", 4)], lesson: "either-or", listen: { word: "Klasse", means: "class" } },
  { id: "verheiratet-oder-ledig", heard: L("registration-office", 12), right: L("registration-office", 13), wrong: [L("registration-office", 3), L("train-counter", 4), L("doctor-by-phone", 5)], lesson: "either-or", listen: { word: "verheiratet oder ledig", means: "married or single" } },
  { id: "a-post-oder-b-post", heard: L("parcel-pickup", 6), right: L("parcel-pickup", 9), wrong: [L("train-counter", 2), L("bank-account", 5), L("supermarket", 10)], lesson: "either-or", listen: { word: "oder", means: "or" } },
  { id: "privatkonto-oder-sparkonto", heard: L("bank-account", 4), right: L("bank-account", 5), wrong: [L("parcel-pickup", 9), L("train-counter", 4), L("pharmacy-counter", 13)], lesson: "either-or", listen: { word: "Privatkonto", means: "current account" } },
  // Yes or no first.
  { id: "pass-dabei", heard: L("registration-office", 4), right: L("registration-office", 5), wrong: [L("registration-office", 8), L("doctor-by-phone", 7), L("train-counter", 4)], lesson: "yes-no", listen: { word: "Pass", means: "passport" } },
  { id: "kundenkarte", heard: L("supermarket", 7), right: L("supermarket", 8), wrong: [L("train-counter", 2), L("doctor-by-phone", 9), L("new-neighbours", 2)], lesson: "yes-no", listen: { word: "Kundenkarte", means: "loyalty card" } },
  { id: "einen-sack", heard: L("supermarket", 9), right: L("supermarket", 10), wrong: [L("registration-office", 13), L("doctor-by-phone", 7), L("job-interview", 13)], lesson: "yes-no", listen: { word: "Sack", means: "bag" } },
  { id: "allergien", heard: L("pharmacy-counter", 12), right: L("pharmacy-counter", 13), wrong: [L("train-counter", 4), L("registration-office", 8), L("parcel-pickup", 16)], lesson: "yes-no", listen: { word: "Allergien", means: "allergies" } },
  { id: "heute-fahren", heard: L("train-counter", 8), right: L("train-counter", 9), wrong: [L("doctor-by-phone", 5), L("registration-office", 13), L("bank-account", 5)], lesson: "yes-no", listen: { word: "heute", means: "today" } },
  // The question word decides.
  { id: "woher-kommen", heard: L("new-neighbours", 3), right: L("new-neighbours", 4), wrong: [L("registration-office", 8), L("doctor-by-phone", 7), L("train-counter", 4)], lesson: "question-word", listen: { word: "Woher", means: "where from" } },
  { id: "neue-adresse", heard: L("registration-office", 7), right: L("registration-office", 8), wrong: [L("new-neighbours", 4), L("doctor-by-phone", 9), L("job-interview", 9)], lesson: "question-word", listen: { word: "Adresse", means: "address" } },
  { id: "seit-wann-fieber", heard: L("doctor-by-phone", 6), right: L("doctor-by-phone", 7), wrong: [L("doctor-by-phone", 9), L("registration-office", 8), L("train-counter", 9)], lesson: "question-word", listen: { word: "Seit wann", means: "since when" } },
  { id: "wie-hoch-fieber", heard: L("doctor-by-phone", 8), right: L("doctor-by-phone", 9), wrong: [L("doctor-by-phone", 7), L("doctor-by-phone", 5), L("doctor-by-phone", 13)], lesson: "question-word", listen: { word: "Wie hoch", means: "how high" } },
  { id: "was-fehlt", heard: L("doctor-by-phone", 4), right: L("doctor-by-phone", 5), wrong: [L("doctor-by-phone", 7), L("new-neighbours", 2), L("bank-account", 5)], lesson: "question-word", listen: { word: "Was fehlt", means: "what is wrong" } },
  { id: "welche-sprachen", heard: L("job-interview", 6), right: L("job-interview", 7), wrong: [L("job-interview", 9), L("job-interview", 13), L("new-neighbours", 4)], lesson: "question-word", listen: { word: "Welche Sprachen", means: "which languages" } },
  { id: "wann-anfangen", heard: L("job-interview", 12), right: L("job-interview", 13), wrong: [L("job-interview", 9), L("doctor-by-phone", 9), L("train-counter", 4)], lesson: "question-word", listen: { word: "Wann", means: "when" } },
  { id: "wie-viele", heard: L("parcel-pickup", 15), right: L("parcel-pickup", 16), wrong: [L("train-counter", 4), L("doctor-by-phone", 9), L("supermarket", 8)], lesson: "question-word", listen: { word: "Wie viele", means: "how many" } },
];
