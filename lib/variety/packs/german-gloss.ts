import type { Bridge } from "../pack.ts";
import { DAYS, GUARDED, NUMBERS, PAIRS } from "./near-miss-de.ts";
import { HEARD_MISSES_DE } from "./heard-misses-de.ts";
import { INFINITIVE, WORD_CLASSES } from "./word-class-de.ts";

/**
 * GERMAN AS THE GLOSS BRIDGE of a course entered from zero: English, whose
 * learners here read German and not English. The counterpart of
 * `english-gloss.ts`, on the German tables the Zurich course already has.
 */
export const GERMAN_GLOSS: Bridge = {
  tag: "de",
  name: "German",
  relation: "gloss",
  grammar: { wordClasses: WORD_CLASSES, infinitive: INFINITIVE, nearMiss: { days: DAYS, numbers: NUMBERS, pairs: PAIRS, guarded: GUARDED, written: HEARD_MISSES_DE } },
};
