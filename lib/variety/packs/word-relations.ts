import type { VarietyTag } from "../pack.ts";

type WordQuestion = readonly [answer: string, first: string, second: string, third: string];
type SpeedWords = { target: string; synonym: WordQuestion; antonym: WordQuestion };

// All options are adverbs. The questions ask specifically about speed, which
// keeps distinctions such as how soon versus how quickly clear.
export const SPEED_WORDS: Partial<Record<VarietyTag, SpeedWords>> = {
  "gsw-u-sd-chzh": { target: "schnäll", synonym: ["rasch", "gärn", "sicher", "wüesch"], antonym: ["langsam", "glii", "gärn", "ungefeer"] },
  "de-CH": { target: "schnell", synonym: ["rasch", "gerne", "sicher", "knapp"], antonym: ["langsam", "immer", "morgen", "meistens"] },
  "fr-CH": { target: "vite", synonym: ["rapidement", "souvent", "rarement", "constamment"], antonym: ["lentement", "souvent", "rarement", "gratuitement"] },
  en: { target: "quickly", synonym: ["rapidly", "lately", "gently", "presently"], antonym: ["slowly", "lately", "gently", "widely"] },
  "it-CH": { target: "velocemente", synonym: ["rapidamente", "certamente", "liberamente", "continuamente"], antonym: ["lentamente", "certamente", "liberamente", "spesso"] },
  rm: { target: "spert", synonym: ["rapidamain", "savens", "baud", "regularmain"], antonym: ["plaun", "savens", "baud", "gugent"] },
};
