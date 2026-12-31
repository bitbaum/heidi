import type { Interest } from "../../listening/interests.ts";
import type { WordField } from "../../domain/interests/fields.ts";

/**
 * Which words and scenes of the courses entered from zero belong to an
 * interest: what a challenge by topic asks (`domain/play/subject.ts`) and
 * what a round leans toward (`practice/lean.ts`), as `gsw-zh-fields.ts` is
 * for Zurich German.
 *
 * A HAND LIST. Each word is a one-word headword of the course's vocabulary
 * and each scene one of its own situation ids, put here by reading the
 * English meaning and the scene's title; a test holds both. An interest a
 * course has nothing for is left out, and the challenge does not offer it.
 */
type Fields = Partial<Record<Interest, WordField>>;

export const DE_CH_FIELDS: Fields = {
  everyday: {
    words: ["Milch", "Brot", "Aktion", "Kasse", "Sack", "Quittung", "Billett", "Halbtax", "Zug", "Gleis", "Paket", "Brief", "Briefmarke", "Wohnung", "Miete", "Waschküche", "Abfall", "Apotheke", "bezahlen", "brauchen"],
    scenes: ["supermarket", "new-neighbours", "train-counter", "parcel-pickup", "bank-account", "pharmacy-counter", "flat-viewing", "landlord-letter"],
  },
  food: { words: ["Milch", "Brot"], scenes: ["supermarket"] },
  work: { words: ["arbeiten", "Lohn", "Pause", "Pult", "Kasten", "Badge", "Arbeitgeber", "Arztzeugnis", "Kündigungsfrist", "Vorstellungsgespräch", "Ferien", "Termin"], scenes: ["first-workday", "email-to-manager", "job-interview"] },
  family: { words: ["Lehrerin", "Schulreise", "Kita"], scenes: ["parent-teacher-talk", "appointment-email"] },
  politics: { words: ["Gemeinde", "Einwohnerkontrolle", "Ausländerausweis", "Formular"], scenes: ["registration-office"] },
};

export const FR_CH_FIELDS: Fields = {
  everyday: {
    words: ["boulangerie", "caisse", "billet", "gare", "arrêt", "pharmacie", "appartement", "loyer", "commune", "natel", "bancomat", "cornet", "payer", "attendre", "prendre"],
    scenes: ["bakery", "shopping", "tram", "neighbours", "laundry-room", "post-office", "asking-the-way", "pharmacy"],
  },
  food: { words: ["pain", "œuf", "gâteau", "déjeuner", "dîner", "souper"], scenes: ["bakery", "restaurant", "shopping"] },
  work: { words: ["séance", "travailler", "agender", "fourre", "signer", "remplir"], scenes: ["at-work", "coffee-break", "office-phone", "team-meeting"] },
  family: { words: [], scenes: ["school-parents", "sick-call", "neighbours"] },
  politics: { words: ["votation", "commune", "s'annoncer"], scenes: ["municipality"] },
};

export const IT_CH_FIELDS: Fields = {
  everyday: {
    words: ["biglietto", "abbonamento", "fermata", "binario", "scontrino", "sacchetto", "spazzatura", "affitto", "pagare", "abitare"],
    scenes: ["bakery", "shopping", "tram", "post-office", "neighbours", "pharmacy"],
  },
  food: { words: ["pane"], scenes: ["bakery", "shopping"] },
  work: { words: ["riunione", "collega", "scadenza", "lavorare", "modulo"], scenes: ["at-work", "coffee-break", "office-phone", "team-meeting"] },
  family: { words: ["compiti", "docente"], scenes: ["school-parents", "sick-call"] },
  politics: { words: ["permesso"], scenes: ["municipality"] },
};

export const RM_FIELDS: Fields = {
  everyday: {
    words: ["butia", "cassa", "pretsch", "daners", "staziun", "tren", "fermada", "bigliet", "binari", "posta", "cumprar", "pajar", "custar"],
    scenes: ["rm-shop", "rm-way"],
  },
  food: { words: ["paun", "chaschiel", "charn", "mail", "ov", "paintg", "tartuffel", "verdura", "sal", "zutger", "schuppa", "aua", "latg", "café", "té", "vin", "biera"], scenes: ["rm-shop"] },
  family: { words: ["mamma", "bab", "uffant", "figl", "figlia", "frar", "sora", "um", "dunna", "tatta", "tat", "famiglia"], scenes: ["rm-greetings"] },
};

export const EN_FIELDS: Fields = {
  work: {
    words: ["meeting", "colleague", "manager", "boss", "customer", "deadline", "invoice", "offer", "training", "salary", "agenda", "minutes", "suggest", "agree", "postpone"],
    scenes: ["at-work", "coffee-break", "team-meeting", "video-call", "office-phone", "review-talk", "job-interview"],
  },
  everyday: { words: ["luggage", "suitcase", "ticket", "platform", "flight", "delay", "station", "corner", "receipt", "cellphone", "key"], scenes: ["airport", "hotel", "asking-the-way", "small-talk", "doctor"] },
  food: { words: ["breakfast", "lunch", "dinner", "appetizer", "menu", "dish", "check"], scenes: ["restaurant"] },
};
