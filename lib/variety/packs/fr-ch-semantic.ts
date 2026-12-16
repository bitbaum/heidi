/**
 * Which Swiss French words belong to the same small field of meaning: the
 * bank a word question's wrong options are drawn from (`practice/kinds/
 * question.ts`), as `gsw-zh-semantic.ts` is for Zurich German.
 *
 * WHY THIS COURSE NEEDS IT. A word in no field gets no meaning question, and
 * a heard line is asked in a guided run through the meaning of its words. So
 * without fields every heard line of every Swiss French scene was shown with
 * «nothing to answer here, just read it» (188 of 188, counted 2026-12-16).
 *
 * A HAND LIST. Each word is a headword of `fr-ch-words.ts`, put in a field by
 * reading its English meaning; one kind of word per field, so a verb is never
 * offered beside nouns. No French is written here: the decoys are English
 * meanings, the same kind of thing as the field and the meaning of none of
 * its words, and they are never shown as French.
 *
 * WHAT IS LEFT OUT, AND WHY. Greetings (two greetings can both be right),
 * «oui», «non» and «aussi» (nothing to hesitate between), a word whose
 * article depends on the person («le collègue», «le syndic»), «foehn»
 * (the course gives "hairdryer", and its one scene line means the wind) and
 * every headword of more than one word, which the question cannot ask alone.
 */
export const FR_CH_SEMANTIC_FIELDS: Readonly<Record<string, readonly string[]>> = {
  // Nouns
  food: ["pain", "œuf", "gâteau"],
  meals: ["déjeuner", "dîner", "souper"],
  places: ["boulangerie", "pharmacie", "gare", "commune", "arrêt"],
  renting: ["loyer", "bail"],
  rooms: ["appartement", "galetas"],
  diary: ["rendez-vous", "séance"],
  papers: ["ordonnance", "billet", "fourre"],
  household: ["lavette", "panosse", "cornet"],
  money: ["bancomat", "bonne-main", "caisse"],
  people: ["médecin"],
  devices: ["natel"],
  civic: ["votation"],
  // Verbs
  basic: ["être", "avoir", "aller", "faire"],
  modal: ["vouloir", "pouvoir", "devoir"],
  counter: ["payer", "attendre", "remplir", "signer", "prendre", "agender", "s'annoncer"],
  talk: ["comprendre", "répéter"],
  living: ["habiter", "travailler", "poutzer"],
  // Small words
  time: ["aujourd'hui", "demain", "hier", "maintenant", "déjà", "encore"],
  questions: ["combien", "où", "quand", "pourquoi"],
  prepositions: ["avec", "sans", "pour", "chez"],
  numbers: ["septante", "nonante", "huitante"],
};

/** More wrong meanings, in English, for fields with too few of their own. */
export const FR_CH_FIELD_DECOYS: Readonly<Record<string, readonly string[]>> = {
  food: ["cheese", "butter", "jam"],
  meals: ["afternoon snack", "dessert"],
  renting: ["deposit", "insurance", "bill"],
  rooms: ["cellar", "balcony", "kitchen"],
  diary: ["holiday", "lesson", "party"],
  papers: ["receipt", "letter"],
  household: ["broom", "bucket", "towel"],
  money: ["coins", "wallet", "card machine"],
  people: ["nurse", "dentist", "pharmacist"],
  devices: ["laptop", "charger", "landline"],
  civic: ["election", "petition", "tax return"],
  modal: ["to be allowed to", "to need", "to like"],
  talk: ["to explain", "to listen", "to translate"],
  living: ["to cook", "to shop", "to sleep"],
  numbers: ["sixty", "fifty", "a hundred"],
};
