/**
 * Points in a live round: a right answer, and how quickly it came.
 *
 * The shape Kahoot made familiar, because the people in a room already know
 * it: a right answer is worth between half and all of `MAX_POINTS`, falling
 * in a straight line from the moment the question appears to the moment the
 * clock runs out. A wrong answer, and no answer, is worth nothing. Speed only
 * ever adds to being right; it never makes a wrong answer worth anything.
 *
 * The time is the SERVER's: when the answer arrived, minus when the question
 * opened. A phone does not get to say how fast it was.
 *
 * A challenge (asynchronous) is scored differently on purpose: the number of
 * right answers, and the total time only to order equal scores. Nobody is
 * racing anybody there, and a point system would reward a quick tap over a
 * read sentence.
 */
export const MAX_POINTS = 1000;

/** How long a question stays open, in a live round. */
export const QUESTION_MS = 20_000;

/** Points for one answer, from whether it was right and how long it took. */
export function points(right: boolean, ms: number, limitMs: number = QUESTION_MS): number {
  if (!right) return 0;
  const share = Math.min(1, Math.max(0, ms / limitMs));
  return Math.round(MAX_POINTS * (1 - share / 2));
}

/** One line of a board. */
export type Standing = { id: string; nickname: string; score: number; ms?: number };

/**
 * The board, best first: more points, then less time, then who came first
 * (the order given). Ranks are shared by exact ties, as people expect: two
 * players on 2,400 are both second.
 */
export function ranked<T extends Standing>(players: readonly T[]): (T & { rank: number })[] {
  const sorted = players
    .map((player, index) => ({ player, index }))
    .sort((a, b) => b.player.score - a.player.score || (a.player.ms ?? 0) - (b.player.ms ?? 0) || a.index - b.index)
    .map(({ player }) => player);
  const out: (T & { rank: number })[] = [];
  for (const [i, player] of sorted.entries()) {
    const before = out[i - 1];
    const tie = before !== undefined && before.score === player.score && (before.ms ?? 0) === (player.ms ?? 0);
    out.push({ ...player, rank: tie ? before.rank : i + 1 });
  }
  return out;
}
