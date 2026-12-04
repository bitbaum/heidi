import { stateOf, type Card } from "../practice/memory.ts";
import type { Glossary } from "./meaning.ts";

/**
 * A SIDE LANGUAGE: one more language a learner picks up along the way, as an
 * extra line beside a meaning. «Velo: Fahrrad», and under it the French.
 *
 * ONLY ON A WORD THAT ALREADY HOLDS. The course teaches one thing, and a
 * second new word shown beside a first one that is not yet remembered
 * competes with it for the same attention. That two similar new things
 * learned together get in each other's way is OUR working assumption here,
 * not a finding this repo has opened a source for; it is why the line waits,
 * and it costs nothing if it is wrong, since the line only arrives later.
 *
 * WHEN A WORD HOLDS: its card's stability is at least `SIDE_AFTER_DAYS`.
 * Stability is FSRS's own measure (`practice/memory.ts`): the number of days
 * after which recall is expected to have fallen to 90%. A first right answer
 * gives about three days and a first typed one about fifteen, so a week means
 * the question came back after a gap at least once and was answered right
 * again, or was produced from memory by typing: either way more than
 * recognised once. A test holds those two facts about the constant.
 *
 * GENERIC: «the glossary of language X beside the meaning». Which languages
 * may be a side language is the course's (`sideLocales`), and the glossary is
 * the same set a reader of that language is shown. Nothing here names one.
 */
export const SIDE_AFTER_DAYS = 7;

/**
 * Whether the side language's line may be shown for the question this card
 * belongs to.
 *
 * `missed` is the answer JUST given, where the caller knows it: a question
 * answered wrong a moment ago does not hold, whatever its card still says.
 * The card is written when the learner moves on, so under a verdict it is the
 * card from BEFORE the answer, and reading it alone showed the extra line
 * right after a miss (seen live on 2026-12-04).
 */
export function sideReady(card: Card | undefined, missed = false): boolean {
  return !missed && card !== undefined && stateOf(card).s >= SIDE_AFTER_DAYS;
}

/** The side language a stored choice names, where the course offers it; else none. */
export function sideLanguage(chosen: string | null | undefined, offered: readonly string[]): string | null {
  return chosen && offered.includes(chosen) ? chosen : null;
}

/** The extra line: the side language's word for this meaning, or null when there is none to show. */
export function sideGloss(bridge: string, glossary: Glossary | null, ready: boolean): string | null {
  if (!ready || !glossary || !Object.hasOwn(glossary, bridge)) return null;
  return glossary[bridge]!.trim() || null;
}
