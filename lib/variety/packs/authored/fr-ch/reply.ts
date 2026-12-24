import type { LineRef, ReplyTemplate } from "../../../../domain/practice/templates/template.ts";

/**
 * «Which reply fits?» for the Swiss French course: a line is heard, four
 * replies are offered, one answers it. The reasons and the rules are the
 * Swiss Standard German course's (`../de-ch/reply.ts`): every sentence is a
 * line a scene already says, and each wrong reply answers another question.
 */
const L = (scene: string, line: number): LineRef => ({ scene, line });

export const REPLY: readonly ReplyTemplate[] = [
  // One of two is wanted back.
  { id: "ensemble-ou-separement", heard: L("restaurant", 13), right: L("restaurant", 14), wrong: [L("bakery", 5), L("doctor", 3), L("restaurant", 1)], lesson: "either-or", listen: { word: "ensemble ou séparément", means: "together or separately" } },
  { id: "prioritaire-ou-economique", heard: L("post-office", 7), right: L("post-office", 8), wrong: [L("municipality", 15), L("post-office", 3), L("tram", 5)], lesson: "either-or", listen: { word: "prioritaire", means: "priority" } },
  { id: "carte-ou-especes", heard: L("municipality", 14), right: L("municipality", 15), wrong: [L("restaurant", 14), L("post-office", 8), L("municipality", 12)], lesson: "either-or", listen: { word: "par carte ou en espèces", means: "by card or in cash" } },
  // Yes or no first.
  { id: "carte-de-fidelite", heard: L("shopping", 6), right: L("shopping", 7), wrong: [L("neighbours", 5), L("restaurant", 14), L("post-office", 3)], lesson: "yes-no", listen: { word: "carte de fidélité", means: "loyalty card" } },
  { id: "un-cornet", heard: L("bakery", 6), right: L("bakery", 7), wrong: [L("doctor", 3), L("neighbours", 5), L("post-office", 3)], lesson: "yes-no", listen: { word: "cornet", means: "bag" } },
  { id: "deja-patiente", heard: L("appointment", 2), right: L("appointment", 3), wrong: [L("appointment", 5), L("restaurant", 14), L("post-office", 3)], lesson: "yes-no", listen: { word: "patiente", means: "patient" } },
  { id: "des-allergies", heard: L("doctor", 8), right: L("doctor", 9), wrong: [L("doctor", 3), L("restaurant", 1), L("post-office", 8)], lesson: "yes-no", listen: { word: "allergies", means: "allergies" } },
  { id: "demi-tarif", heard: L("tram", 4), right: L("tram", 5), wrong: [L("restaurant", 14), L("doctor", 1), L("post-office", 3)], lesson: "yes-no", listen: { word: "demi-tarif", means: "half-fare card" } },
  { id: "piece-d-identite", heard: L("post-office", 11), right: L("post-office", 12), wrong: [L("post-office", 3), L("bakery", 5), L("restaurant", 14)], lesson: "yes-no", listen: { word: "identité", means: "identity" } },
  // The question word decides.
  { id: "vous-venez-d-ou", heard: L("neighbours", 4), right: L("neighbours", 5), wrong: [L("doctor", 3), L("municipality", 12), L("restaurant", 10)], lesson: "question-word", listen: { word: "venez", means: "come" } },
  { id: "depuis-quand", heard: L("doctor", 2), right: L("doctor", 3), wrong: [L("doctor", 5), L("doctor", 1), L("post-office", 3)], lesson: "question-word", listen: { word: "Depuis quand", means: "since when" } },
  { id: "vous-etes-combien", heard: L("restaurant", 0), right: L("restaurant", 1), wrong: [L("restaurant", 14), L("health-insurance", 3), L("post-office", 3)], lesson: "question-word", listen: { word: "combien", means: "how many" } },
  { id: "quoi-dedans", heard: L("post-office", 2), right: L("post-office", 3), wrong: [L("post-office", 8), L("doctor", 3), L("municipality", 12)], lesson: "question-word", listen: { word: "dedans", means: "inside" } },
  { id: "comme-boisson", heard: L("restaurant", 9), right: L("restaurant", 10), wrong: [L("restaurant", 14), L("post-office", 3), L("appointment", 5)], lesson: "question-word", listen: { word: "boisson", means: "drink" } },
  { id: "c-est-pour-quoi", heard: L("appointment", 4), right: L("appointment", 5), wrong: [L("appointment", 3), L("restaurant", 1), L("municipality", 15)], lesson: "question-word", listen: { word: "pour quoi", means: "what for" } },
  { id: "depuis-quand-en-suisse", heard: L("health-insurance", 2), right: L("health-insurance", 3), wrong: [L("municipality", 12), L("doctor", 1), L("post-office", 8)], lesson: "question-word", listen: { word: "Depuis quand", means: "since when" } },
];
