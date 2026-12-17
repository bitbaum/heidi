/**
 * The warm-up's questions, from gentle to between-the-lines: which of the
 * course's existing questions it asks, and in which order.
 *
 * THE COURSE SAYS WHICH (`PackContent.warmup`, `lib/variety/content.ts`):
 * the ladder names question ids of the course's own bank, chosen and ordered
 * by an editor, so it is course data like a guided path. Engine code names
 * none. A course without a ladder, or whose bank has none of its ids, has no
 * warm-up and its pages send the learner to practice
 * (`app/[locale]/warmup/items.ts`).
 *
 * Pure.
 */
export type WarmupLadder = {
  /** Asked first, always: the server and the browser agree on the first question. */
  opener: string;
  /** Tiers of question ids, gentlest first. */
  tiers: readonly (readonly string[])[];
};

/** No warm-up: no opener, no tier. */
export const NO_LADDER: WarmupLadder = { opener: "", tiers: [] };

/** Every id the ladder asks, the opener first. */
export function ladderIds(ladder: WarmupLadder): string[] {
  return ladder.opener ? [ladder.opener, ...ladder.tiers.flat()] : ladder.tiers.flat();
}

/** The tier a question is on; the opener counts as the gentlest. */
export function tierOf(id: string, ladder: WarmupLadder): number {
  if (id === ladder.opener) return 0;
  const tier = ladder.tiers.findIndex((ids) => ids.includes(id));
  return tier === -1 ? 0 : tier;
}
