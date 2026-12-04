import { check } from "../../variety/check.ts";
import { readDialect } from "../../variety/detect.ts";
import type { VarietyPack } from "../../variety/pack.ts";

/**
 * Is this message Zurich German? Read from the variety gate, never guessed,
 * and never by a model alone (HEIDI.md §6: a model must not be the only
 * grader of dialect).
 *
 * THREE ANSWERS, because the honest reading of a chat message is usually
 * "cannot tell". The pack teaches a few hundred forms; «Ja», «lol» and a
 * perfectly good Zurich sentence made of words it has never written all
 * carry none of them.
 *
 *   own      at least one form the pack teaches, and no word Zurich German
 *            never says. What a learner is rewarded for.
 *   not      words Zurich German never says («habe», «heute», «nicht») and
 *            no more taught forms than those, or a script the language is
 *            not written in. `sure` when two such words say so: only a sure
 *            miss may ever cost the sender anything (`decide.ts`).
 *   unknown  nothing either way. Never punished. Where a model is asked
 *            about the message anyway, its opinion of the language decides
 *            only whether a suggestion is OFFERED.
 *
 * Pure: the same message and pack always read the same.
 */
export type Reading = {
  kind: "own" | "not" | "unknown";
  sure: boolean;
  words: number;
  /** Forms the pack teaches, found in the message. */
  known: number;
  /** Words of the bridge language the dialect never says. */
  leaks: number;
};

/** A message this short («Ja», «Merci vilmal») says nothing about its language, and is let through as it is. */
export const SHORT_WORDS = 2;

const LETTER = /\p{L}/gu;
const LATIN = /\p{Script=Latin}/gu;

export function readMessage(text: string, pack: VarietyPack): Reading {
  const words = text.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
  const letters = text.match(LETTER)?.length ?? 0;
  const latin = text.match(LATIN)?.length ?? 0;
  // Mostly written in another script: not this language, whatever else is in it.
  if (letters > 0 && latin * 2 < letters) return { kind: "not", sure: true, words, known: 0, leaks: 0 };

  // Words at the gate's own threshold (`foreign`): the bridge's words and other dialects' forms.
  const leaks = new Set(
    check(text, pack)
      .findings.filter((f) => f.severity === "foreign" || f.severity === "unattested")
      .map((f) => f.index),
  ).size;
  const known = readDialect(text, pack).known.length;

  if (leaks === 0 && known >= 1) return { kind: "own", sure: true, words, known, leaks };
  if (leaks >= 1 && leaks >= known) return { kind: "not", sure: leaks >= 2, words, known, leaks };
  return { kind: "unknown", sure: false, words, known, leaks };
}
