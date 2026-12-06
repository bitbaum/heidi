import { MATCH_DECOYS, decoyCount, type MatchLevel } from "../practice/match-decoys.ts";
import type { PracticeItem } from "../practice/types.ts";
import { featuresOf, tierOf, type Tier, type Way } from "./difficulty.ts";

/**
 * THE LEVEL THE BADGE SAYS: the question AS IT IS ASKED.
 *
 * QA, 2026-12-06, live: with the sitting set to «harder» a matching board
 * came with four extra meanings, the Hard board of `match-decoys.ts`
 * (Easy +0, Medium +2, Hard +4), and its badge said MEDIUM. Two sources for
 * one word: the board took its level from the learner's setting
 * (`matchLevelOf`), the badge from the points (`tierOf`), where nothing
 * chosen is ever Hard. Each is right about its own thing, and the learner
 * read both on one screen.
 *
 * So for a matching board the badge says the level the board was BUILT at,
 * read back from the board as shown (`boardLevelOf`), not from the setting:
 * a board the course could give fewer extra meanings than the setting asks
 * for is badged by what is on the screen. Every other question is `tierOf`
 * of its features for the way it is asked, as before.
 *
 * ONLY THE BADGE. What an answer counts for in mastery (`evidence.ts`) is
 * still `difficultyOf` of the question as generated, where Hard needs typing
 * (`docs/difficulty.md`): a board answered at its Hard level is a harder
 * board, not a typed sentence.
 */
export function boardLevelOf(board: { targets: readonly string[]; bridges: readonly string[] }): MatchLevel {
  const extra = decoyCount(board);
  return extra >= MATCH_DECOYS.hard ? "hard" : extra >= MATCH_DECOYS.medium ? "medium" : "easy";
}

/** `shown` is the question as the card presents it (`withDecoys` applied to a board). */
export function badgeTier(shown: PracticeItem, way: Way): Tier {
  return shown.kind === "match" ? boardLevelOf(shown) : tierOf(featuresOf(shown, way));
}
