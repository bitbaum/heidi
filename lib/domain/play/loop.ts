import type { ChallengeEntry } from "./store.ts";

/**
 * A challenge as a loop (owner, 2026-12-16: «when they completed the
 * challenge, am I notified? How does that make it fun, and make us repeat
 * it?»). The rules, apart from the screen and the database: whom a player is
 * measured against at the end, and what the maker's browser keeps to say
 * «somebody new played yours».
 */

/** Whom the result line compares a player with. */
export type Rival = { nickname: string; right: number; creator: boolean };

/**
 * The maker, when the maker played it ON THE BOARD (G03: a private go is
 * never compared in front of anybody else); otherwise the best on the board
 * who is not this player. The maker themself is measured against the best
 * of the others. Null when there is nobody to compare with.
 */
export function rivalFor(board: readonly ChallengeEntry[], creator: ChallengeEntry | null, me: { entry: string; creator: boolean }): Rival | null {
  if (!me.creator && creator && creator.ranked && creator.id !== me.entry) return { nickname: creator.nickname, right: creator.right, creator: true };
  const best = board.find((entry) => entry.id !== me.entry);
  return best ? { nickname: best.nickname, right: best.right, creator: best.creator === true } : null;
}

/** How a score stands against another: ahead, behind or level, and by how many. */
export function standing(mine: number, theirs: number): { kind: "ahead" | "behind" | "level"; by: number } {
  if (mine > theirs) return { kind: "ahead", by: mine - theirs };
  if (mine < theirs) return { kind: "behind", by: theirs - mine };
  return { kind: "level", by: 0 };
}
