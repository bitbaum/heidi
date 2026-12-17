/**
 * Which Romansh words belong to the same small field of meaning: the bank a
 * word question's wrong options are drawn from (`practice/kinds/question.ts`),
 * as `gsw-zh-semantic.ts` is for Zurich German.
 *
 * WHY THIS COURSE NEEDS IT. A word in no field gets no meaning question, and
 * a heard line is asked in a guided run through the meaning of its words. So
 * without fields every heard line of the five first-steps scenes was shown
 * with «nothing to answer here, just read it» (24 of 24, counted 2026-12-16).
 *
 * A HAND LIST. Each word is a headword of the Romansh vocabulary (`rm.ts`,
 * each row with its Pledari Grond entry), put in a field by reading its
 * English meaning; one kind of word per field. No Romansh is written here:
 * the decoys are English meanings, the same kind of thing as the field and
 * the meaning of none of its words.
 *
 * WHAT IS LEFT OUT. Greetings and set phrases (two can both be right), the
 * pronouns («ti» and «Vus» are both "you"), «in» (one, and the indefinite
 * article), «dus» and «duas» (both "two"), «medi» and «media» (both
 * "doctor"), «è» (a form, not a headword's meaning) and every headword of
 * more than one word.
 */
export const RM_SEMANTIC_FIELDS: Readonly<Record<string, readonly string[]>> = {
  // Nouns
  weekdays: ["glindesdi", "mardi", "mesemna", "gievgia", "venderdi", "sonda", "dumengia"],
  time: ["emna", "di", "ura"],
  relatives: ["mamma", "bab", "uffant", "figl", "figlia", "frar", "sora", "um", "dunna", "tatta", "tat", "famiglia"],
  food: ["paun", "chaschiel", "charn", "mail", "ov", "paintg", "tartuffel", "verdura", "sal", "zutger", "schuppa"],
  drinks: ["aua", "latg", "café", "té", "vin", "biera"],
  money: ["daners", "quint", "cassa", "pretsch"],
  travel: ["staziun", "tren", "fermada", "bigliet", "urari", "binari", "via", "posta"],
  places: ["butia", "apoteca", "ospital", "vischnanca", "abitaziun"],
  ailments: ["dolur", "fevra"],
  body: ["chau", "venter"],
  counter: ["formular", "adressa", "num", "pass", "termin"],
  remedies: ["medicament"],
  // Verbs
  buying: ["cumprar", "pajar", "custar"],
  office: ["annunziar", "suttascriver", "emplenir"],
  talk: ["chapir", "discurrer", "repeter"],
  moving: ["ir", "vegnir", "prender", "spetgar", "star"],
  basic: ["esser", "avair", "pudair", "vulair"],
  // Adjectives
  state: ["char", "avert", "serrà", "malsaun"],
  // Small words
  when: ["oz", "damaun", "ier", "dalunga"],
  questions: ["co", "tge", "quant", "danunder"],
  numbers: ["trais", "quatter", "tschintg", "sis", "set", "otg", "nov", "diesch", "indesch", "dudesch", "tredesch", "quattordesch", "quindesch", "sedesch", "deschset", "deschdotg", "deschnov", "ventg"],
};

/** More wrong meanings, in English, for fields with too few of their own. */
export const RM_FIELD_DECOYS: Readonly<Record<string, readonly string[]>> = {
  time: ["month", "year", "minute"],
  ailments: ["cough", "cold", "rash"],
  body: ["back", "arm", "foot"],
  remedies: ["plaster", "ointment", "bandage"],
  buying: ["to sell", "to borrow"],
  office: ["to send", "to post"],
  talk: ["to listen", "to explain"],
  when: ["soon", "later", "never"],
  questions: ["who", "when", "why"],
};
