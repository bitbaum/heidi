import type { LineRef, ReplyTemplate } from "../../../../domain/practice/templates/template.ts";

/**
 * «Which reply fits?» for the Swiss French course: a line is heard, four
 * replies are offered, one answers it. The reasons and the rules are the
 * Swiss Standard German course's (`../de-ch/reply.ts`): every sentence is a
 * line a scene already says, and each wrong reply answers another question.
 *
 * NO «EITHER … OR» QUESTIONS. The right reply repeats a word of the question
 * («Erste oder zweite Klasse?» — «Zweite Klasse.»), so it is found by matching
 * sounds, without understanding; the question standard refuses them.
 */
const L = (scene: string, line: number): LineRef => ({ scene, line });

export const REPLY: readonly ReplyTemplate[] = [
  // Yes or no first.
  { id: "deja-patiente", heard: L("appointment", 2), right: L("appointment", 3), wrong: [L("appointment", 5), L("restaurant", 14), L("post-office", 3)], lesson: "yes-no", listen: { word: "patiente", means: "patient" } },
  { id: "des-allergies", heard: L("doctor", 8), right: L("doctor", 9), wrong: [L("doctor", 3), L("restaurant", 1), L("post-office", 8)], lesson: "yes-no", listen: { word: "allergies", means: "allergies" } },
  { id: "carte-de-fidelite", heard: L("shopping", 6), right: L("shopping", 7), wrong: [L("municipality", 3), L("doctor", 5), L("post-office", 8)], lesson: "yes-no", listen: { word: "carte de fidélité", means: "loyalty card" } },
  { id: "un-cornet", heard: L("bakery", 6), right: L("bakery", 7), wrong: [L("municipality", 3), L("post-office", 8), L("team-meeting", 7)], lesson: "yes-no", listen: { word: "cornet", means: "bag" } },
  { id: "demi-tarif", heard: L("tram", 4), right: L("tram", 5), wrong: [L("municipality", 12), L("doctor", 3), L("team-meeting", 11)], lesson: "yes-no", listen: { word: "demi-tarif", means: "half-fare card" } },
  { id: "la-baguette-en-deux", heard: L("bakery", 2), right: L("bakery", 3), wrong: [L("municipality", 12), L("municipality", 15), L("doctor", 5)], lesson: "yes-no", listen: { word: "en deux", means: "in two" } },
  { id: "votre-linge", heard: L("laundry-room", 0), right: L("laundry-room", 1), wrong: [L("municipality", 3), L("doctor", 1), L("post-office", 8)], lesson: "yes-no", listen: { word: "linge", means: "washing" } },
  { id: "pris-quelque-chose", heard: L("doctor", 4), right: L("doctor", 5), wrong: [L("team-meeting", 11), L("shopping", 11), L("relative-phone", 4)], lesson: "yes-no", listen: { word: "pris", means: "taken" } },
  { id: "carte-d-assurance", heard: L("pharmacy", 1), right: L("pharmacy", 2), wrong: [L("municipality", 12), L("pharmacy", 9), L("shopping", 11)], lesson: "yes-no", listen: { word: "carte d'assurance", means: "insurance card" } },
  { id: "de-la-fievre", heard: L("pharmacy", 8), right: L("pharmacy", 9), wrong: [L("municipality", 3), L("municipality", 12), L("team-meeting", 11)], lesson: "yes-no", listen: { word: "fièvre", means: "fever" } },
  { id: "allergique", heard: L("pharmacy", 11), right: L("pharmacy", 12), wrong: [L("municipality", 15), L("team-meeting", 11), L("relative-phone", 4)], lesson: "yes-no", listen: { word: "allergique", means: "allergic" } },
  { id: "votre-passeport", heard: L("municipality", 2), right: L("municipality", 3), wrong: [L("team-meeting", 11), L("pharmacy", 9), L("post-office", 8)], lesson: "yes-no", listen: { word: "passeport", means: "passport" } },
  { id: "bon-week-end", heard: L("coffee-break", 2), right: L("coffee-break", 3), wrong: [L("municipality", 15), L("team-meeting", 7), L("post-office", 8)], lesson: "yes-no", listen: { word: "week-end", means: "weekend" } },
  { id: "prendre-les-chambres", heard: L("handover", 12), right: L("handover", 13), wrong: [L("municipality", 12), L("shopping", 9), L("relative-phone", 4)], lesson: "yes-no", listen: { word: "chambres", means: "rooms" } },
  { id: "voir-ma-mere", heard: L("relative-phone", 14), right: L("relative-phone", 15), wrong: [L("pharmacy", 9), L("appointment", 3), L("health-insurance", 13)], lesson: "yes-no", listen: { word: "venir voir", means: "come and see" } },
  { id: "les-relancer", heard: L("team-meeting", 4), right: L("team-meeting", 5), wrong: [L("municipality", 3), L("doctor", 5), L("post-office", 8)], lesson: "yes-no", listen: { word: "relancer", means: "follow up with" } },
  // The question word decides.
  { id: "vous-venez-d-ou", heard: L("neighbours", 4), right: L("neighbours", 5), wrong: [L("doctor", 3), L("municipality", 12), L("restaurant", 10)], lesson: "question-word", listen: { word: "venez", means: "come" } },
  { id: "quoi-dedans", heard: L("post-office", 2), right: L("post-office", 3), wrong: [L("post-office", 8), L("doctor", 3), L("municipality", 12)], lesson: "question-word", listen: { word: "dedans", means: "inside" } },
  { id: "vous-etes-combien", heard: L("restaurant", 0), right: L("restaurant", 1), wrong: [L("tram", 5), L("shopping", 9), L("doctor", 1)], lesson: "question-word", listen: { word: "combien", means: "how many" } },
  { id: "comme-boisson", heard: L("restaurant", 9), right: L("restaurant", 10), wrong: [L("bakery", 1), L("appointment", 5), L("coffee-break", 3)], lesson: "question-word", listen: { word: "boisson", means: "drink" } },
  { id: "c-est-pour-quoi", heard: L("appointment", 4), right: L("appointment", 5), wrong: [L("team-meeting", 7), L("pharmacy", 9), L("municipality", 3)], lesson: "question-word", listen: { word: "pour quoi", means: "what for" } },
  { id: "depuis-quand-en-suisse", heard: L("health-insurance", 2), right: L("health-insurance", 3), wrong: [L("sick-call", 3), L("municipality", 15), L("team-meeting", 11)], lesson: "question-word", listen: { word: "Depuis quand", means: "since when" } },
  { id: "adresse-e-mail", heard: L("health-insurance", 12), right: L("health-insurance", 13), wrong: [L("shopping", 9), L("sick-call", 3), L("relative-phone", 4)], lesson: "question-word", listen: { word: "adresse e-mail", means: "e-mail address" } },
  { id: "qu-est-ce-qu-il-a", heard: L("sick-call", 2), right: L("sick-call", 3), wrong: [L("municipality", 15), L("team-meeting", 11), L("post-office", 8)], lesson: "question-word", listen: { word: "qu'est-ce qu'il a", means: "what is wrong with him" } },
];
