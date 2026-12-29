import type { DeclaredLevel } from "../../variety/pack.ts";
import type { Phrase, Register } from "../pack.ts";

/**
 * How the English scenes write a line: the English, its German meaning, which
 * way it travels and its level. The sentences are ours; the words are general
 * English, read in the English Wiktionary where a German speaker would
 * misread them (`en-words.ts`).
 */
export const WIKTIONARY = "wiktionary-en";

type Extra = { register?: Register; skill?: string; acceptedAnswers?: Phrase["acceptedAnswers"] };

const line = (direction: Phrase["direction"], level: DeclaredLevel, target: string, bridge: string, extra: Extra = {}): Phrase => ({ target, bridge, direction, level, source: WIKTIONARY, ...extra });

/** Lines of one level: `hear` is said to the learner, `say` by them. */
export function at(level: DeclaredLevel) {
  return {
    hear: (target: string, bridge: string, extra?: Extra) => line("hear", level, target, bridge, extra),
    say: (target: string, bridge: string, extra?: Extra) => line("say", level, target, bridge, extra),
  };
}
