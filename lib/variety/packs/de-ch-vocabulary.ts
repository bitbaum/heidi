import type { DeclaredLevel, VocabularyEntry, WordClass, WordForm } from "../pack.ts";

/**
 * The words the Swiss Standard German scenes rely on (A09), for a learner
 * with no German: English meanings, the article of every noun (der, die,
 * das: the first thing a beginner has to learn with a noun), and the present
 * forms of the verbs a beginner needs first.
 *
 * GROUPS are keys the dictionaries already label: greetings, the small
 * words, verbs, everyday things. The Swiss words (Velo, Billett, Pult,
 * Abwart, Offerte, Arztzeugnis, das E-Mail, das Tram …) sit among the
 * everyday things, because for this learner they are not variants: they are
 * simply the words.
 *
 * SOURCE. Genders, forms and meanings as in the Duden dictionary, which
 * marks the Swiss words «schweizerisch»; the Swiss genders («das E-Mail»,
 * «das Tram») are the Federal Chancellery's and the course's
 * (`de-ch-conventions.ts`, `SWISS_GENDERS`). Every noun and verb names its
 * source; a bare word inherits `vocabularySources`.
 */
const DUDEN = "duden-online";

const noun = (target: string, article: "der" | "die" | "das", bridge: string, level: DeclaredLevel): VocabularyEntry => ({
  target,
  bridge,
  article,
  group: "everyday",
  level,
  source: DUDEN,
});

const word = (target: string, bridge: string, group: "greetings" | "function" | "everyday" | "verbs", wordClass: WordClass, level: DeclaredLevel): VocabularyEntry => ({
  target,
  bridge,
  group,
  wordClass,
  level,
});

const PERSONS = ["ich", "du", "er", "wir", "ihr", "sie"] as const;
const EN = ["I", "you", "he / she", "we", "you all", "they"] as const;

/** A verb with its six present forms: `forms` in person order, `en` the English for each («live», «lives»). */
function verb(target: string, bridge: string, forms: readonly [string, string, string, string, string, string], en: readonly [string, string], level: DeclaredLevel): VocabularyEntry {
  const rows: WordForm[] = PERSONS.map((label, i) => ({
    label,
    target: forms[i]!,
    bridge: `${EN[i]} ${label === "er" ? en[1] : en[0]}`,
  }));
  return { target, bridge, group: "verbs", forms: rows, level, source: DUDEN };
}

/** «sein» and «haben» do not follow one English verb form: written out. */
const BE: VocabularyEntry = {
  target: "sein",
  bridge: "to be",
  group: "verbs",
  level: "A1",
  source: DUDEN,
  forms: [
    { label: "ich", target: "bin", bridge: "I am" },
    { label: "du", target: "bist", bridge: "you are" },
    { label: "er", target: "ist", bridge: "he / she is" },
    { label: "wir", target: "sind", bridge: "we are" },
    { label: "ihr", target: "seid", bridge: "you all are" },
    { label: "sie", target: "sind", bridge: "they are" },
  ],
};

export const DE_CH_VOCABULARY: readonly VocabularyEntry[] = [
  { ...word("schnell", "quickly", "everyday", "adverb", "A1"), relationOnly: true },
  // Greetings and politeness: the first things said in every scene.
  word("Guten Tag", "hello (formal)", "greetings", "phrase", "A1"),
  word("Guten Morgen", "good morning", "greetings", "phrase", "A1"),
  word("Guten Abend", "good evening", "greetings", "phrase", "A1"),
  word("Auf Wiedersehen", "goodbye", "greetings", "phrase", "A1"),
  word("bitte", "please", "greetings", "particle", "A1"),
  word("danke", "thank you", "greetings", "particle", "A1"),
  word("Entschuldigung", "excuse me, sorry", "greetings", "phrase", "A1"),
  word("Freut mich.", "Nice to meet you.", "greetings", "phrase", "A1"),
  word("Gern geschehen.", "You're welcome.", "greetings", "phrase", "A1"),
  word("Gute Besserung!", "Get well soon!", "greetings", "phrase", "A2"),
  word("Sehr geehrte Damen und Herren", "Dear Sir or Madam (letter)", "greetings", "phrase", "A2"),
  word("Freundliche Grüsse", "Kind regards (letter)", "greetings", "phrase", "A2"),

  // The small words: question words, yes and no, and what holds a sentence together.
  word("ja", "yes", "function", "particle", "A1"),
  word("nein", "no", "function", "particle", "A1"),
  word("nicht", "not", "function", "particle", "A1"),
  word("kein", "no, not a", "function", "pronoun", "A1"),
  word("und", "and", "function", "conjunction", "A1"),
  word("oder", "or", "function", "conjunction", "A1"),
  word("aber", "but", "function", "conjunction", "A1"),
  word("weil", "because", "function", "conjunction", "A2"),
  word("wo", "where", "function", "adverb", "A1"),
  word("woher", "where from", "function", "adverb", "A1"),
  word("wann", "when", "function", "adverb", "A1"),
  word("seit", "since, for (time)", "function", "preposition", "A1"),
  word("innert", "within (time)", "function", "preposition", "B1"),
  word("heute", "today", "function", "adverb", "A1"),
  word("morgen", "tomorrow", "function", "adverb", "A1"),
  word("gestern", "yesterday", "function", "adverb", "A1"),

  // Verbs a beginner needs first, with their present forms.
  BE,
  {
    target: "haben",
    bridge: "to have",
    group: "verbs",
    level: "A1",
    source: DUDEN,
    forms: [
      { label: "ich", target: "habe", bridge: "I have" },
      { label: "du", target: "hast", bridge: "you have" },
      { label: "er", target: "hat", bridge: "he / she has" },
      { label: "wir", target: "haben", bridge: "we have" },
      { label: "ihr", target: "habt", bridge: "you all have" },
      { label: "sie", target: "haben", bridge: "they have" },
    ],
  },
  verb("heissen", "to be called", ["heisse", "heisst", "heisst", "heissen", "heisst", "heissen"], ["am called", "is called"], "A1"),
  verb("wohnen", "to live (somewhere)", ["wohne", "wohnst", "wohnt", "wohnen", "wohnt", "wohnen"], ["live", "lives"], "A1"),
  verb("kommen", "to come", ["komme", "kommst", "kommt", "kommen", "kommt", "kommen"], ["come", "comes"], "A1"),
  verb("arbeiten", "to work", ["arbeite", "arbeitest", "arbeitet", "arbeiten", "arbeitet", "arbeiten"], ["work", "works"], "A1"),
  verb("brauchen", "to need", ["brauche", "brauchst", "braucht", "brauchen", "braucht", "brauchen"], ["need", "needs"], "A1"),
  verb("können", "can, to be able to", ["kann", "kannst", "kann", "können", "könnt", "können"], ["can", "can"], "A1"),
  verb("müssen", "must, to have to", ["muss", "musst", "muss", "müssen", "müsst", "müssen"], ["must", "must"], "A1"),
  verb("möchten", "would like", ["möchte", "möchtest", "möchte", "möchten", "möchtet", "möchten"], ["would like", "would like"], "A1"),
  verb("sprechen", "to speak", ["spreche", "sprichst", "spricht", "sprechen", "sprecht", "sprechen"], ["speak", "speaks"], "A1"),
  verb("nehmen", "to take", ["nehme", "nimmst", "nimmt", "nehmen", "nehmt", "nehmen"], ["take", "takes"], "A2"),
  verb("verstehen", "to understand", ["verstehe", "verstehst", "versteht", "verstehen", "versteht", "verstehen"], ["understand", "understands"], "A1"),
  word("bezahlen", "to pay", "verbs", "verb", "A1"),
  word("unterschreiben", "to sign", "verbs", "verb", "A1"),
  word("wiederholen", "to repeat", "verbs", "verb", "A1"),
  word("buchstabieren", "to spell", "verbs", "verb", "A1"),
  word("umsteigen", "to change (trains)", "verbs", "verb", "A1"),
  word("schicken", "to send", "verbs", "verb", "A1"),
  word("parkieren", "to park", "verbs", "verb", "A2"),
  word("eröffnen", "to open (an account)", "verbs", "verb", "A2"),
  word("abmachen", "to arrange (an appointment)", "verbs", "verb", "A2"),

  // At the municipality, the shop, the station and the post office.
  noun("Gemeinde", "die", "municipality, commune", "A1"),
  noun("Einwohnerkontrolle", "die", "residents' registration office", "A2"),
  noun("Pass", "der", "passport", "A1"),
  noun("Ausweis", "der", "ID card", "A1"),
  noun("Ausländerausweis", "der", "foreign national ID card", "A2"),
  noun("Mietvertrag", "der", "rental agreement", "A1"),
  noun("Adresse", "die", "address", "A1"),
  noun("Formular", "das", "form", "A1"),
  noun("Bestätigung", "die", "confirmation", "A1"),
  noun("Handynummer", "die", "mobile number", "A1"),
  noun("Milch", "die", "milk", "A1"),
  noun("Brot", "das", "bread", "A1"),
  noun("Aktion", "die", "special offer", "A1"),
  noun("Kasse", "die", "till, checkout", "A1"),
  noun("Sack", "der", "bag", "A1"),
  noun("Quittung", "die", "receipt", "A1"),
  noun("Waschküche", "die", "laundry room", "A1"),
  noun("Keller", "der", "basement, cellar", "A1"),
  noun("Abfall", "der", "rubbish", "A1"),
  noun("Strasse", "die", "street", "A1"),
  noun("Billett", "das", "ticket", "A1"),
  noun("Halbtax", "das", "half-fare travelcard", "A1"),
  noun("Zug", "der", "train", "A1"),
  noun("Gleis", "das", "platform, track", "A1"),
  noun("Verspätung", "die", "delay", "A2"),
  noun("Tram", "das", "tram", "A1"),
  noun("Velo", "das", "bicycle", "A1"),
  noun("Paket", "das", "parcel", "A1"),
  noun("Brief", "der", "letter", "A1"),
  noun("Briefmarke", "die", "stamp", "A1"),
  noun("Abholungseinladung", "die", "collection notice (post)", "A2"),
  noun("Konto", "das", "account", "A2"),
  noun("Lohn", "der", "salary, wage", "A2"),

  // Health and insurance.
  noun("Termin", "der", "appointment", "A1"),
  noun("Praxis", "die", "doctor's practice", "A2"),
  noun("Fieber", "das", "fever", "A1"),
  noun("Versichertenkarte", "die", "health insurance card", "A2"),
  noun("Apotheke", "die", "pharmacy", "A1"),
  noun("Rezept", "das", "prescription", "A2"),
  noun("Medikament", "das", "medicine", "A2"),
  noun("Tablette", "die", "tablet, pill", "A2"),
  noun("Krankenkasse", "die", "health insurer", "A2"),
  noun("Prämie", "die", "premium", "B1"),
  noun("Franchise", "die", "deductible (health insurance)", "B1"),
  noun("Police", "die", "insurance policy", "B1"),
  noun("Offerte", "die", "quote, offer", "B1"),

  // The flat.
  noun("Wohnung", "die", "flat, apartment", "A1"),
  noun("Miete", "die", "rent", "A2"),
  noun("Zimmer", "das", "room", "A1"),
  noun("Küche", "die", "kitchen", "A1"),
  noun("Einstellhalle", "die", "underground car park", "A2"),
  noun("Betreibungsregisterauszug", "der", "extract from the debt collection register", "B1"),
  noun("Heizung", "die", "heating", "A2"),
  noun("Abwart", "der", "caretaker", "A2"),
  noun("Verwaltung", "die", "property management", "B1"),

  // Work.
  noun("Pult", "das", "desk", "A2"),
  noun("Badge", "der", "badge, ID pass", "A2"),
  noun("Kasten", "der", "cupboard, locker", "A2"),
  noun("Pause", "die", "break", "A1"),
  noun("Arztzeugnis", "das", "doctor's certificate", "B1"),
  noun("Arbeitgeber", "der", "employer", "A2"),
  noun("Kündigungsfrist", "die", "notice period", "B1"),
  noun("Vorstellungsgespräch", "das", "job interview", "B1"),
  word("Ferien", "holidays, vacation", "everyday", "noun", "A2"),

  // School, day care and writing.
  noun("Lehrerin", "die", "teacher (woman)", "A1"),
  noun("Schulreise", "die", "school trip", "A2"),
  noun("Kita", "die", "day-care centre", "A2"),
  noun("E-Mail", "das", "e-mail", "A1"),
  noun("Betreff", "der", "subject (of an e-mail or letter)", "A2"),

  // Words that describe.
  word("neu", "new", "everyday", "adjective", "A1"),
  word("frei", "free, available", "everyday", "adjective", "A1"),
  word("günstig", "cheap, good value", "everyday", "adjective", "A2"),
  word("krank", "ill, sick", "everyday", "adjective", "A1"),
  word("defekt", "broken, out of order", "everyday", "adjective", "A2"),
  word("regelmässig", "regular, regularly", "everyday", "adjective", "A2"),
  word("zuverlässig", "reliable", "everyday", "adjective", "B1"),
];
