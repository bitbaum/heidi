import { choose } from "../drill-kit.ts";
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
  ],
  articles: [
    choose("il-tren", "Cura parta il tren?", "When does the train leave?", "il", ["la", "ils", "las"]),
    choose("la-staziun", "Perstgisai, nua è la staziun?", "Excuse me, where is the station?", "la", ["il", "ils", "las"]),
  ],
  negation: [
    choose("na-chapesch", "Jau na chapesch betg.", "I don’t understand.", "betg", ["bain", "anc", "gea"]),
  ],
};
