/**
 * Points in a live round: a right answer, and how quickly it came.
 *
 * Accuracy first, speed a small bonus. A right answer is worth `RIGHT_POINTS`
 * whenever it comes, plus up to `SPEED_POINTS` more, falling in a straight
 * line from the moment the question appears to the moment the clock runs out.
 * A wrong answer, and no answer, is worth nothing.
 *
 * Why not Kahoot's 500–1000: there, the slowest right answer is worth half the
 * fastest, so racing pays and reading does not. Students' main complaints about
 * Kahoot are time pressure and guessing (Wang & Tahir 2020, a review of 93
 * studies), and retrieval without enough time to retrieve teaches little
 * (Rowland 2014, a meta-analysis: retrieval practice with low accuracy and no feedback showed no benefit). Here the
 * fastest right answer beats the slowest right answer by a quarter, and any
 * right answer beats any wrong one by far, so the board still moves on speed
 * among people who know, but nobody gains by tapping before reading.
 *
 * The time is the SERVER's: when the answer arrived, minus when the question
 * opened. A phone does not get to say how fast it was.
 *
 * A challenge (asynchronous) is scored differently on purpose: the number of
 * right answers, and the total time only to order equal scores. Nobody is
 * racing anybody there, and a point system would reward a quick tap over a
 * read sentence.
 */
export const RIGHT_POINTS = 800;
/** The most a right answer can add for speed. */
export const SPEED_POINTS = 200;
/** The most one answer can be worth. */
export const MAX_POINTS = RIGHT_POINTS + SPEED_POINTS;

/** How long a question stays open, in a live round. */
export const QUESTION_MS = 20_000;

/** Points for one answer, from whether it was right and how long it took. */
export function points(right: boolean, ms: number, limitMs: number = QUESTION_MS): number {
  if (!right) return 0;
  const share = Math.min(1, Math.max(0, ms / limitMs));
  return RIGHT_POINTS + Math.round(SPEED_POINTS * (1 - share));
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
