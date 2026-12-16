import type { VocabularyEntry } from "../pack.ts";

/**
 * The first words of Swiss French, for an adult starting from nothing.
 *
 * WHAT IS CLAIMED, AND BY WHOM. A plain pair (French word, English meaning)
 * is general French and inherits the pack's `vocabularySources` (the TLFi).
 * A Swiss word, a Swiss sense, a register or a false friend names the entry
 * it was read in (`source`, an id in `lib/research/sources.ts`), and the
 * comment says where. The examples are written for this product.
 *
 * NO ARTICLES. French gender is checkable, but nobody has checked these
 * rows against a dictionary entry by entry yet, and an absent article is
 * honest where a guessed one is not (`VocabularyEntry.article`).
 *
 * LEVELS are declared because the course is entered from zero: A1 for what
 * a newcomer needs in the first week, A2 for the first months.
 */
const TLFI = "tlfi-cnrtl";
const WIKT = "wiktionnaire-suisse";

export const FR_CH_VOCABULARY: readonly VocabularyEntry[] = [
  // Greetings and politeness
  { target: "bonjour", bridge: "hello, good morning", group: "greetings", wordClass: "phrase", level: "A1" },
  { target: "bonsoir", bridge: "good evening", group: "greetings", wordClass: "phrase", level: "A1" },
  { target: "salut", bridge: "hi, bye (to friends)", group: "greetings", wordClass: "phrase", level: "A1", register: "casual", source: TLFI },
  { target: "au revoir", bridge: "goodbye", group: "greetings", wordClass: "phrase", level: "A1" },
  { target: "à tout à l'heure", bridge: "see you later today", group: "greetings", wordClass: "phrase", level: "A1" },
  { target: "merci", bridge: "thank you", group: "greetings", wordClass: "phrase", level: "A1" },
  { target: "s'il vous plaît", bridge: "please (polite)", group: "greetings", wordClass: "phrase", level: "A1" },
  { target: "s'il te plaît", bridge: "please (to a friend)", group: "greetings", wordClass: "phrase", level: "A1" },
  { target: "excusez-moi", bridge: "excuse me", group: "greetings", wordClass: "phrase", level: "A1" },
  { target: "bonne journée", bridge: "have a nice day", group: "greetings", wordClass: "phrase", level: "A1" },
  { target: "bien sûr", bridge: "of course", group: "greetings", wordClass: "phrase", level: "A1" },
  { target: "volontiers", bridge: "gladly, with pleasure", group: "greetings", wordClass: "adverb", level: "A2" },
  {
    // Wiktionnaire «service»: «Formule de politesse utilisée après avoir aidé quelqu'un» (Suisse, Luxembourg, Lorraine, Alsace).
    target: "service",
    bridge: "there you go, at your service (said after helping someone)",
    group: "helvetisms",
    wordClass: "phrase",
    level: "A1",
    example: { target: "Merci beaucoup ! – Service !", bridge: "Thank you very much! – You're welcome!" },
    source: WIKT,
  },

  // Small words
  { target: "oui", bridge: "yes", group: "function", wordClass: "particle", level: "A1" },
  { target: "non", bridge: "no", group: "function", wordClass: "particle", level: "A1" },
  { target: "aussi", bridge: "also, too", group: "function", wordClass: "adverb", level: "A1" },
  { target: "avec", bridge: "with", group: "function", wordClass: "preposition", level: "A1" },
  { target: "sans", bridge: "without", group: "function", wordClass: "preposition", level: "A1" },
  { target: "pour", bridge: "for", group: "function", wordClass: "preposition", level: "A1" },
  { target: "chez", bridge: "at the home or shop of", group: "function", wordClass: "preposition", level: "A1" },
  { target: "aujourd'hui", bridge: "today", group: "function", wordClass: "adverb", level: "A1" },
  { target: "demain", bridge: "tomorrow", group: "function", wordClass: "adverb", level: "A1" },
  { target: "hier", bridge: "yesterday", group: "function", wordClass: "adverb", level: "A1" },
  { target: "maintenant", bridge: "now", group: "function", wordClass: "adverb", level: "A1" },
  { target: "combien", bridge: "how much, how many", group: "function", wordClass: "adverb", level: "A1" },
  { target: "où", bridge: "where", group: "function", wordClass: "adverb", level: "A1" },
  { target: "quand", bridge: "when", group: "function", wordClass: "adverb", level: "A1" },
  { target: "pourquoi", bridge: "why", group: "function", wordClass: "adverb", level: "A1" },
  { target: "déjà", bridge: "already", group: "function", wordClass: "adverb", level: "A2" },
  { target: "encore", bridge: "still, again, more", group: "function", wordClass: "adverb", level: "A2" },

  // Verbs
  { target: "être", bridge: "to be", group: "verbs", wordClass: "verb", level: "A1" },
  { target: "avoir", bridge: "to have", group: "verbs", wordClass: "verb", level: "A1" },
  { target: "aller", bridge: "to go", group: "verbs", wordClass: "verb", level: "A1" },
  { target: "faire", bridge: "to do, to make", group: "verbs", wordClass: "verb", level: "A1" },
  { target: "vouloir", bridge: "to want", group: "verbs", wordClass: "verb", level: "A1" },
  { target: "pouvoir", bridge: "can, to be able to", group: "verbs", wordClass: "verb", level: "A1" },
  { target: "devoir", bridge: "must, to have to", group: "verbs", wordClass: "verb", level: "A1" },
  { target: "payer", bridge: "to pay", group: "verbs", wordClass: "verb", level: "A1" },
  { target: "attendre", bridge: "to wait", group: "verbs", wordClass: "verb", level: "A1" },
  { target: "comprendre", bridge: "to understand", group: "verbs", wordClass: "verb", level: "A1" },
  { target: "répéter", bridge: "to repeat", group: "verbs", wordClass: "verb", level: "A1" },
  { target: "habiter", bridge: "to live (somewhere)", group: "verbs", wordClass: "verb", level: "A1" },
  { target: "travailler", bridge: "to work", group: "verbs", wordClass: "verb", level: "A1" },
  { target: "prendre", bridge: "to take", group: "verbs", wordClass: "verb", level: "A1" },
  { target: "remplir", bridge: "to fill in", group: "verbs", wordClass: "verb", level: "A2" },
  { target: "signer", bridge: "to sign", group: "verbs", wordClass: "verb", level: "A2" },
  {
    // Wiktionnaire «annoncer», pronominal, Suisse: «S'inscrire».
    target: "s'annoncer",
    bridge: "to register, to report (at an office)",
    group: "helvetisms",
    wordClass: "verb",
    level: "A2",
    example: { target: "Vous devez vous annoncer au contrôle des habitants.", bridge: "You have to register with the residents' office." },
    mistakenFor: "to announce oneself",
    source: WIKT,
  },
  {
    // Wiktionnaire «agender» (Suisse): «Écrire dans un agenda, fixer un rendez-vous».
    target: "agender",
    bridge: "to schedule, to put in the diary",
    group: "helvetisms",
    wordClass: "verb",
    level: "A2",
    example: { target: "On agende une séance pour jeudi ?", bridge: "Shall we schedule a meeting for Thursday?" },
    source: WIKT,
  },

  // Everyday things
  { target: "la boulangerie", bridge: "bakery", group: "everyday", wordClass: "noun", level: "A1" },
  { target: "le pain", bridge: "bread", group: "everyday", wordClass: "noun", level: "A1" },
  { target: "l'œuf", bridge: "egg", group: "everyday", wordClass: "noun", level: "A1" },
  { target: "le gâteau", bridge: "cake", group: "everyday", wordClass: "noun", level: "A1" },
  { target: "la caisse", bridge: "checkout, till", group: "everyday", wordClass: "noun", level: "A1" },
  { target: "le billet", bridge: "ticket; banknote", group: "everyday", wordClass: "noun", level: "A1" },
  { target: "la gare", bridge: "railway station", group: "everyday", wordClass: "noun", level: "A1" },
  { target: "l'arrêt", bridge: "stop (bus, tram)", group: "everyday", wordClass: "noun", level: "A1" },
  { target: "la pharmacie", bridge: "pharmacy", group: "everyday", wordClass: "noun", level: "A1" },
  { target: "l'ordonnance", bridge: "prescription", group: "everyday", wordClass: "noun", level: "A2" },
  { target: "le rendez-vous", bridge: "appointment", group: "everyday", wordClass: "noun", level: "A1" },
  { target: "le médecin", bridge: "doctor", group: "everyday", wordClass: "noun", level: "A1" },
  { target: "l'appartement", bridge: "flat, apartment", group: "everyday", wordClass: "noun", level: "A1" },
  { target: "le loyer", bridge: "rent", group: "everyday", wordClass: "noun", level: "A2" },
  { target: "les charges", bridge: "service charges (on top of the rent)", group: "everyday", wordClass: "noun", level: "A2" },
  { target: "le bail", bridge: "lease, tenancy agreement", group: "everyday", wordClass: "noun", level: "A2" },
  { target: "la commune", bridge: "municipality", group: "everyday", wordClass: "noun", level: "A2" },
  { target: "la séance", bridge: "meeting", group: "everyday", wordClass: "noun", level: "A2" },
  { target: "le collègue", bridge: "colleague", group: "everyday", wordClass: "noun", level: "A1" },

  // Words of Romandie
  {
    // TLFi «septante»: «vieilli ou région. (notamment Belgique, Suisse romande…)»; «s'emploie toujours en Belgique, en Suisse».
    target: "septante",
    bridge: "seventy",
    group: "helvetisms",
    wordClass: "number",
    level: "A1",
    example: { target: "Ça fait septante-cinq francs.", bridge: "That's seventy-five francs." },
    source: TLFI,
  },
  {
    // Académie 9e (on CNRTL) «nonante»: «En Belgique, au Canada et en Suisse».
    target: "nonante",
    bridge: "ninety",
    group: "helvetisms",
    wordClass: "number",
    level: "A1",
    example: { target: "Le bus nonante-deux part de la gare.", bridge: "The number ninety-two bus leaves from the station." },
    source: TLFI,
  },
  {
    // Wiktionnaire «huitante», Usage: «principalement dans les cantons de Vaud, du Valais et de Fribourg».
    target: "huitante",
    bridge: "eighty (Vaud, Valais, Fribourg)",
    group: "helvetisms",
    wordClass: "number",
    level: "A1",
    example: { target: "Ma grand-mère a huitante ans.", bridge: "My grandmother is eighty." },
    source: WIKT,
  },
  {
    // TLFi «déjeuner» history; Wiktionnaire «déjeuner»: Suisse, «Repas du matin».
    target: "le déjeuner",
    bridge: "breakfast",
    group: "helvetisms",
    wordClass: "noun",
    level: "A1",
    mistakenFor: "lunch, as in France",
    source: TLFI,
  },
  {
    // TLFi «dîner»: «Prendre le repas du milieu de la journée […] conservée en Belgique, en Suisse».
    target: "le dîner",
    bridge: "lunch, the midday meal",
    group: "helvetisms",
    wordClass: "noun",
    level: "A1",
    mistakenFor: "dinner, as in France",
    source: TLFI,
  },
  {
    // TLFi «souper»: «Le sens 1 s'est maintenu dans les parlers de la Belgique, du Canada et de la Suisse romande».
    target: "le souper",
    bridge: "dinner, the evening meal",
    group: "helvetisms",
    wordClass: "noun",
    level: "A1",
    source: TLFI,
  },
  {
    // Wiktionnaire «natel» (Suisse): «Téléphone portable»; a Swisscom brand name.
    target: "le natel",
    bridge: "mobile phone",
    group: "helvetisms",
    wordClass: "noun",
    level: "A1",
    example: { target: "Je vous donne mon numéro de natel.", bridge: "I'll give you my mobile number." },
    source: WIKT,
  },
  {
    // TLFi «panosse»: «Région. (Suisse romande). Serpillière».
    target: "la panosse",
    bridge: "floor cloth, mop",
    group: "helvetisms",
    wordClass: "noun",
    level: "A2",
    example: { target: "Passe un coup de panosse dans la cuisine.", bridge: "Give the kitchen floor a quick mop." },
    source: TLFI,
  },
  {
    // Wiktionnaire «cornet», sense 8 (Lorraine, Suisse, Franche-Comté, Savoie): «Sac en plastique ou en papier».
    target: "le cornet",
    bridge: "carrier bag (plastic or paper)",
    group: "helvetisms",
    wordClass: "noun",
    level: "A1",
    example: { target: "Vous voulez un cornet ?", bridge: "Would you like a bag?" },
    mistakenFor: "ice-cream cone only",
    source: WIKT,
  },
  {
    // TLFi «foehn»: «Région. (Suisse romande), p. anal. Sèche-cheveux électrique».
    target: "le foehn",
    bridge: "hairdryer",
    group: "helvetisms",
    wordClass: "noun",
    level: "A2",
    mistakenFor: "only the warm Alpine wind",
    source: TLFI,
  },
  {
    // Wiktionnaire «galetas» (Suisse): «Grenier».
    target: "le galetas",
    bridge: "attic, loft",
    group: "helvetisms",
    wordClass: "noun",
    level: "A2",
    source: WIKT,
  },
  {
    // Wiktionnaire «chambre à lessive» (Suisse): «Local aménagé pour faire la lessive».
    target: "la chambre à lessive",
    bridge: "laundry room",
    group: "helvetisms",
    wordClass: "noun",
    level: "A2",
    source: WIKT,
  },
  {
    // Wiktionnaire «bancomat» (Suisse): «Guichet automatique bancaire».
    target: "le bancomat",
    bridge: "cash machine",
    group: "helvetisms",
    wordClass: "noun",
    level: "A1",
    source: WIKT,
  },
  {
    // Wiktionnaire «bonne-main» (Suisse): «Pourboire».
    target: "la bonne-main",
    bridge: "tip (money)",
    group: "helvetisms",
    wordClass: "noun",
    level: "A2",
    source: WIKT,
  },
  {
    // Wiktionnaire «fourre», sense 2 (Suisse): a plastic folder for A4 documents.
    target: "la fourre",
    bridge: "plastic folder",
    group: "helvetisms",
    wordClass: "noun",
    level: "A2",
    source: WIKT,
  },
  {
    // Wiktionnaire «lavette» (Suisse, Alsace, …): «Gant de toilette».
    target: "la lavette",
    bridge: "washcloth",
    group: "helvetisms",
    wordClass: "noun",
    level: "A2",
    source: WIKT,
  },
  {
    // Wiktionnaire «votation» (Suisse): «Scrutin, vote».
    target: "la votation",
    bridge: "popular vote, ballot",
    group: "helvetisms",
    wordClass: "noun",
    level: "A2",
    source: WIKT,
  },
  {
    // Wiktionnaire «syndic»: head of a commune's executive in the cantons of Fribourg and Vaud.
    target: "le syndic",
    bridge: "mayor (Vaud, Fribourg)",
    group: "helvetisms",
    wordClass: "noun",
    level: "A2",
    source: WIKT,
  },
  {
    // Wiktionnaire «cheni» (Suisse, Savoie, Franche-Comté): «Désordre», also rubbish, dust.
    target: "le cheni",
    bridge: "mess, clutter",
    group: "helvetisms",
    wordClass: "noun",
    level: "A2",
    register: "casual",
    source: WIKT,
  },
  {
    // Wiktionnaire «poutzer» (Suisse): «Nettoyer, épousseter, astiquer…».
    target: "poutzer",
    bridge: "to clean, to scrub",
    group: "helvetisms",
    wordClass: "verb",
    level: "A2",
    register: "casual",
    source: WIKT,
  },
];
