/**
 * The learner's own sentence, as something to build.
 *
 * WHY. The moment a learner cares most about a Zurich sentence is the moment
 * they asked for it: «How do I tell my landlord the heating is broken?». The
 * chat answered, they copied the line, and nothing was learnt: the one
 * sentence they will certainly need went past without a single act of
 * recall. Every course teaches somebody else's sentences. This turns the
 * answer they just got into a thirty-second exercise on the spot, while the
 * motivation is there: the line is hidden, its words are dealt out of order,
 * and they put it back together.
 *
 * WHAT IT IS NOT. It is not marked on spelling (the words are given), not
 * stored anywhere, and never offered on a line the dialect check refused: a
 * learner must not drill a form the product itself would not print.
 *
 * Pure: the words, an order, and whether a rebuilt order is right.
 */

/** Short enough to hold in mind, long enough that the order is a question. */
export const MIN_WORDS = 3;
export const MAX_WORDS = 12;

/** The tiles of a sentence: its words as written, punctuation staying on the word it follows. */
export function tilesOf(line: string): string[] {
  return line.trim().split(/\s+/).filter(Boolean);
}

export function buildable(line: string | undefined, clean: boolean): boolean {
  if (!line || !clean) return false;
  const n = tilesOf(line).length;
  return n >= MIN_WORDS && n <= MAX_WORDS;
}

/**
 * An order to deal the tiles in: every index once, and never the sentence's
 * own order (a heap that is already the answer asks nothing). `random` is
 * 0..1; the same draws give the same deal.
 */
export function dealt(count: number, random: () => number): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  if (count > 1 && order.every((at, i) => at === i)) order.push(order.shift()!);
  return order;
}

const bare = (word: string) => word.toLocaleLowerCase().replace(/[^\p{L}\p{N}'’]+/gu, "");

/** Right when the words are the sentence's, in its order; two tiles that are the same word may swap. */
export function rebuilt(placed: readonly string[], line: string): boolean {
  const want = tilesOf(line);
  return placed.length === want.length && placed.every((word, i) => bare(word) === bare(want[i]!));
}
