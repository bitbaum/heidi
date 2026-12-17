/**
 * Which Swiss Standard German words belong to the same small field of
 * meaning: the bank a word question's wrong options are drawn from
 * (`practice/kinds/question.ts`), as `fr-ch-semantic.ts` is for Swiss French.
 *
 * WHY THIS COURSE NEEDS IT. A word in no field gets no meaning question, and
 * a heard line is asked in a guided run through the meaning of its words, and
 * a reading text ends on one. So without fields every heard line of every
 * Swiss Standard German scene was shown with «nothing to answer here, just
 * read it» (154 of 154), and all 16 of its reading texts waited off the shelf
 * (counted 2026-12-17).
 *
 * A HAND LIST. Each word is a headword of `de-ch-vocabulary.ts` (its gender,
 * forms and meaning as in the Duden dictionary), put in a field by reading
 * its English meaning; one kind of word per field, so a verb is never offered
 * beside nouns. No German is written here: the decoys are English meanings,
 * the same kind of thing as the field and the meaning of none of its words,
 * and they are never shown as German.
 *
 * WHAT IS LEFT OUT, AND WHY.
 *   greetings          two greetings can both be right (`meaningItems`)
 *   ja, nein           nothing to hesitate between
 *   nicht, kein        "not" and "no, not a": each is a fair answer for the other
 *   morgen             the check ignores case, and «Guten Morgen» is the morning
 *   Keller, frei       also family names in the course («Ruth Keller», «Sandra Frei»)
 *   sein, haben        «sein» is also "his"; «haben» is a tense in «Haben Sie uns
 *                      gut gefunden?» ("Did you find us …?"), not "to have"
 *   Tablette           a tablet is a medicine: «medicine» would be a second right answer
 *   regelmässig        glossed as two kinds of word («regular, regularly»)
 *   Tram, E-Mail       the English is the same word: nothing to ask
 * and every headword of more than one word, which the question cannot ask alone.
 */
export const DE_CH_SEMANTIC_FIELDS: Readonly<Record<string, readonly string[]>> = {
  // Nouns
  food: ["Milch", "Brot"],
  shop: ["Kasse", "Sack"],
  offers: ["Aktion"],
  details: ["Adresse", "Handynummer", "Strasse"],
  documents: ["Pass", "Ausweis", "Ausländerausweis", "Versichertenkarte"],
  papers: ["Formular", "Bestätigung", "Quittung", "Mietvertrag", "Rezept", "Police", "Offerte", "Arztzeugnis", "Betreibungsregisterauszug"],
  post: ["Paket", "Brief", "Briefmarke", "Abholungseinladung"],
  places: ["Gemeinde", "Einwohnerkontrolle", "Apotheke", "Praxis", "Krankenkasse", "Verwaltung", "Kita"],
  vehicles: ["Zug", "Velo"],
  tickets: ["Billett", "Halbtax"],
  station: ["Gleis"],
  timing: ["Verspätung"],
  money: ["Miete", "Lohn", "Prämie", "Franchise"],
  bank: ["Konto"],
  rooms: ["Wohnung", "Zimmer", "Küche", "Waschküche", "Einstellhalle"],
  services: ["Heizung"],
  waste: ["Abfall"],
  people: ["Abwart", "Arbeitgeber", "Lehrerin"],
  workplace: ["Pult", "Kasten", "Badge"],
  diary: ["Termin", "Pause", "Ferien", "Schulreise", "Vorstellungsgespräch", "Kündigungsfrist"],
  ailments: ["Fieber"],
  remedies: ["Medikament"],
  letters: ["Betreff"],
  // Verbs
  counter: ["bezahlen", "unterschreiben", "schicken", "eröffnen", "abmachen"],
  talk: ["sprechen", "verstehen", "wiederholen", "buchstabieren"],
  moving: ["kommen", "umsteigen", "parkieren"],
  living: ["wohnen", "arbeiten", "heissen"],
  having: ["brauchen", "nehmen"],
  modal: ["können", "müssen", "möchten"],
  // Adjectives
  things: ["neu", "defekt", "günstig"],
  persons: ["krank", "zuverlässig"],
  // Small words
  conjunctions: ["und", "oder", "aber", "weil"],
  questions: ["wo", "woher", "wann"],
  days: ["heute", "gestern"],
  spans: ["seit", "innert"],
};

/** More wrong meanings, in English, for fields with too few of their own. */
export const DE_CH_FIELD_DECOYS: Readonly<Record<string, readonly string[]>> = {
  food: ["cheese", "butter", "eggs"],
  shop: ["basket", "trolley", "shelf"],
  offers: ["price rise", "short supply", "season"],
  details: ["postcode", "date of birth", "first name"],
  documents: ["driving licence", "birth certificate", "library card"],
  post: ["envelope", "postcard"],
  vehicles: ["bus", "boat", "car"],
  tickets: ["timetable", "seat reservation", "connection"],
  station: ["waiting room", "departure board", "exit"],
  timing: ["cancellation", "stop", "early arrival"],
  money: ["fee", "deposit", "tax"],
  bank: ["loan", "transfer", "statement"],
  rooms: ["attic", "balcony", "bathroom"],
  services: ["lighting", "hot water", "lift"],
  waste: ["paper", "glass", "compost"],
  people: ["neighbour", "landlord", "colleague"],
  workplace: ["chair", "printer", "drawer"],
  diary: ["lesson", "party", "shift"],
  ailments: ["cough", "headache", "cold"],
  remedies: ["plaster", "bandage", "thermometer"],
  letters: ["signature", "greeting", "attachment"],
  talk: ["to explain", "to listen", "to translate"],
  moving: ["to go", "to wait", "to drive"],
  living: ["to cook", "to sleep", "to study"],
  having: ["to buy", "to bring", "to keep"],
  modal: ["should", "will", "might"],
  things: ["old", "expensive", "clean"],
  persons: ["tired", "busy", "friendly"],
  conjunctions: ["if", "so"],
  questions: ["who", "why", "how"],
  days: ["now", "soon", "later"],
  spans: ["until", "after", "during"],
};
