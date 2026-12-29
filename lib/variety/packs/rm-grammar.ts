import { build, choose } from "../drill-kit.ts";
import type { GrammarDrill, GrammarTopic } from "../pack.ts";

/** First Rumantsch Grischun patterns from the sourced first-steps situations. */
export const RM_GRAMMAR: readonly GrammarTopic[] = [
  {
    id: "esser", band: "blocks", level: "A1",
    note: "jau sun or el/ella è, forms of esser (Pledari Grond 52f6155ce4b0972e80934ef2)",
    examples: [
      { target: "Jau sun da Berna.", bridge: "I’m from Bern." },
      { target: "Perstgisai, nua è la staziun?", bridge: "Excuse me, where is the station?" },
    ],
  },
  {
    id: "articles", band: "marks", level: "A1",
    note: "il and la before consonants, l’ before vowels (Caduff et al. §152)",
    examples: [
      { target: "Cura parta il tren?", bridge: "When does the train leave?" },
      { target: "Perstgisai, nua è la staziun?", bridge: "Excuse me, where is the station?" },
    ],
  },
  {
    id: "negation", band: "blocks", level: "A1",
    note: "na before and betg after the verb (Caduff et al. §285)",
    examples: [
      { target: "Jau na chapesch betg.", bridge: "I don’t understand." },
      { target: "Jau sun da Berna.", bridge: "I’m from Bern." },
    ],
  },
];

export const RM_DRILLS: Readonly<Record<string, readonly GrammarDrill[]>> = {
  esser: [
    choose("jau-sun", "Jau sun da Berna.", "I’m from Bern.", "sun", ["è", "es", "èn"]),
    choose("nua-e", "Perstgisai, nua è la staziun?", "Excuse me, where is the station?", "è", ["sun", "es", "èn"]),
    build("sun-staziun", "Jau sun a la staziun.", "I am at the station.", "è"),
    build("es-berna", "Ti es ussa a Berna.", "You are in Bern now.", "sun"),
    build("e-qua", "La staziun è qua.", "The station is here.", "èn"),
    build("essan-coira", "Nus essan oz a Cuira.", "We are in Chur today.", "essas"),
    build("essas-lai", "Vus essas sper il lai.", "You are by the lake.", "essan"),
    build("en-butia", "Els èn en la butia.", "They are in the shop.", "è"),
    build("e-bun", "Il paun è fitg bun.", "The bread is very good.", "èn"),
    build("sun-chasa", "Jau sun ussa a chasa.", "I am at home now.", "es"),
  ],
  articles: [
    choose("il-tren", "Cura parta il tren?", "When does the train leave?", "il", ["la", "ils", "las"]),
    choose("la-staziun", "Perstgisai, nua è la staziun?", "Excuse me, where is the station?", "la", ["il", "ils", "las"]),
    build("il-paun", "Il paun è fitg bun.", "The bread is very good.", "La"),
    build("la-butia", "La butia è averta oz.", "The shop is open today.", "Il"),
    build("ils-trens", "Ils trens partan da Cuira.", "The trains leave from Chur.", "Las"),
    build("las-portas", "Las portas èn serradas.", "The doors are closed.", "Ils"),
    build("l-aua", "L’aua è fitg fraida.", "The water is very cold.", "Il"),
    build("il-lai", "Nus essan sper il lai.", "We are by the lake.", "la"),
    build("da-staziun", "Jau vegn da la staziun.", "I am coming from the station.", "il"),
    build("la-chasa", "La chasa è a Cuira.", "The house is in Chur.", "Il"),
  ],
  negation: [
    choose("na-chapesch", "Jau na chapesch betg.", "I don’t understand.", "betg", ["bain", "anc", "gea"]),
    build("na-sun", "Jau na sun betg a Cuira.", "I am not in Chur.", "bain"),
    build("na-discurr", "Jau na discurr betg tudestg.", "I do not speak German.", "bain"),
    build("na-vendain", "Nus na vendain betg paun oz.", "We are not selling bread today.", "bain"),
    build("na-vegn", "El na vegn betg oz.", "He is not coming today.", "bain"),
    build("na-part", "Il tren na parta betg ussa.", "The train is not leaving now.", "bain"),
    build("na-e-averta", "La butia n’è betg averta.", "The shop is not open.", "bain"),
    build("na-pudain", "Nus na pudain betg vegnir.", "We cannot come.", "bain"),
    build("na-e-lunsch", "La staziun n’è betg lunsch.", "The station is not far away.", "bain"),
    build("na-sai", "Jau na sai betg quai.", "I do not know that.", "bain"),
  ],
};
