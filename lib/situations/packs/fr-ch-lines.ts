import type { DeclaredLevel } from "../../variety/pack.ts";
import type { Phrase, Register } from "../pack.ts";

/**
 * How the Swiss French scenes write a line: the French, its English meaning,
 * which way it travels, its level, and who vouches for its words.
 *
 * WHO VOUCHES FOR WHAT. `tlfi-cnrtl` for a line in general French (every
 * word is in the TLFi as used), `wiktionnaire-suisse` for a line whose point
 * is a word of Romandie that only Wiktionnaire describes (natel, cornet,
 * fourre, s'annoncer, agender, votation, galetas, service). A line with a
 * Romandie word the TLFi marks (septante, dîner, souper, panosse, foehn)
 * cites the TLFi. The SENTENCES are ours, written for this course by a
 * writer of French; nobody from Romandie has read them yet.
 */
export const TLFI = "tlfi-cnrtl";
export const WIKT = "wiktionnaire-suisse";

type Extra = { source?: string; register?: Register; skill?: string; acceptedAnswers?: Phrase["acceptedAnswers"] };

function line(direction: Phrase["direction"], level: DeclaredLevel, target: string, bridge: string, extra: Extra = {}): Phrase {
  return {
    target,
    bridge,
    direction,
    level,
    source: extra.source ?? TLFI,
    ...(extra.register ? { register: extra.register } : {}),
    ...(extra.skill ? { skill: extra.skill } : {}),
    ...(extra.acceptedAnswers ? { acceptedAnswers: extra.acceptedAnswers } : {}),
  };
}

/** Lines of one level: `hear` is said to the learner, `say` by them. */
export function at(level: DeclaredLevel) {
  return {
    hear: (target: string, bridge: string, extra?: Extra) => line("hear", level, target, bridge, extra),
    say: (target: string, bridge: string, extra?: Extra) => line("say", level, target, bridge, extra),
  };
}
