/**
 * Which Swiss Italian words belong to the same small field of meaning: the
 * bank a word question's wrong options are drawn from (`practice/kinds/
 * question.ts`), as `gsw-zh-semantic.ts` is for Zurich German.
 *
 * WHY THIS COURSE NEEDS IT. A word in no field gets no meaning question, and
 * a heard line is asked in a guided run through the meaning of its words. So
 * without fields every heard line of every Swiss Italian scene was shown with
 * «nothing to answer here, just read it» (156 of 156, counted 2026-12-16).
 *
 * A HAND LIST. Each word is a headword of `IT_CH_VOCABULARY` (`it-ch.ts`),
 * put in a field by reading its English meaning; one kind of word per field.
 * No Italian is written here: the decoys are English meanings, the same kind
 * of thing as the field and the meaning of none of its words.
 *
 * WHAT IS LEFT OUT. Greetings (two can both be right), «sì», «vicino» (the
 * neighbour, and «nearby» in «un compagno che abita vicino»), the Swiss words
 * (their meaning says what Italy calls them, which would give the answer
 * away beside a bare English word) and every headword of more than one word.
 */
export const IT_CH_SEMANTIC_FIELDS: Readonly<Record<string, readonly string[]>> = {
  // Nouns
  food: ["pane"],
  travel: ["biglietto", "abbonamento", "fermata", "binario"],
  papers: ["modulo", "permesso", "scontrino", "ricetta"],
  containers: ["sacchetto"],
  people: ["collega", "docente"],
  diary: ["riunione", "scadenza", "appuntamento"],
  ailments: ["febbre"],
  renting: ["affitto"],
  waste: ["spazzatura"],
  school: ["compiti"],
  weekdays: ["lunedì"],
  // Verbs
  talk: ["ripetere", "capire"],
  doing: ["abitare", "lavorare", "pagare", "prenotare"],
  // Small words
  adverbs: ["già", "più"],
  conjunctions: ["perché", "però"],
};

/** More wrong meanings, in English, for fields with too few of their own. */
export const IT_CH_FIELD_DECOYS: Readonly<Record<string, readonly string[]>> = {
  food: ["cheese", "milk", "butter"],
  travel: ["timetable", "connection"],
  containers: ["basket", "box", "trolley"],
  people: ["landlord", "boss", "flatmate"],
  diary: ["holiday", "lesson"],
  ailments: ["cough", "headache", "cold"],
  renting: ["deposit", "insurance", "contract"],
  waste: ["paper", "glass", "compost"],
  school: ["school trip", "report card", "lesson"],
  weekdays: ["Tuesday", "Wednesday", "Sunday"],
  talk: ["to explain", "to listen", "to translate"],
  adverbs: ["still", "never", "soon"],
  conjunctions: ["and", "or", "so"],
};
