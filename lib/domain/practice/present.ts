import { permutation, seeded, type Random } from "./random.ts";
import type { PracticeItem } from "./types.ts";

/**
 * The item as it is SHOWN this time: options, word banks and both columns of
 * a matching board in a fresh order, with every answer index remapped to the
 * order on screen.
 *
 * Every item used to be shown exactly as generated — the same options in the
 * same places every time it came back — so a learner could answer the second
 * time by remembering where, not what. This runs once per card, at display;
 * the stored item, its id and everything the model records are untouched.
 */
export function presented<T extends PracticeItem>(item: T, random: Random): T {
  if ("options" in item && typeof (item as { answer?: unknown }).answer === "number") {
    const { options, answer, alternatives } = item as unknown as { options: readonly string[]; answer: number; alternatives?: readonly (readonly string[])[] };
    return { ...item, ...laidOut(withWrongs({ options, answer }, alternatives, random), random) };
  }
  if (item.kind === "match") {
    const rows = permutation(item.targets.length, random);
    const cols = permutation(item.bridges.length, random);
    return {
      ...item,
      targets: rows.map((i) => item.targets[i]),
      bridges: cols.map((i) => item.bridges[i]),
      answer: rows.map((i) => cols.indexOf(item.answer[i])),
    };
  }
  if (item.kind === "gaptext") {
    const order = permutation(item.bank.length, random);
    return { ...item, bank: order.map((i) => item.bank[i]), answer: item.answer.map((b) => order.indexOf(b)) };
  }
  return item;
}

/**
 * One set of wrong options for this showing: the stored one, or one of the
 * question's other fair sets (`alternatives`), drawn. The right option stays
 * the right option; only its company changes.
 */
export function withWrongs(
  choice: { options: readonly string[]; answer: number },
  alternatives: readonly (readonly string[])[] | undefined,
  random: Random,
): { options: readonly string[]; answer: number } {
  if (!alternatives || alternatives.length === 0) return choice;
  const pick = Math.floor(random() * (alternatives.length + 1));
  if (pick === 0) return choice;
  const wrongs = alternatives[pick - 1]!;
  return { options: [choice.options[choice.answer]!, ...wrongs], answer: 0 };
}

/** Options and the index of the right one, in a fresh order. */
export function laidOut<C extends { options: readonly string[]; answer: number }>(choice: C, random: Random): C {
  const order = permutation(choice.options.length, random);
  return { ...choice, options: order.map((i) => choice.options[i]!), answer: order.indexOf(choice.answer) };
}

/**
 * WHERE THE OPTIONS GO, ONE RULE FOR EVERY SCREEN (owner, 2026-12-03:
 * "change the order of the options").
 *
 * Generation places options by content — by length in `pair.ts`, by a hash
 * of the text in the run's choices — and some screens showed them that way,
 * so the right answer of a question that came back sat where it sat last
 * time. The order is now drawn when the question is SHOWN, from a seed of
 * the sitting and the question's id:
 *
 *   - inside one sitting, and in the review at the end of a test, the same
 *     question is laid out the same way: a learner who goes back finds it as
 *     they left it, and a test can name the layout it expects;
 *   - in the next sitting the seed is new, so no position can be learnt.
 *
 * The sitting's seed is drawn once per page (`layoutSeed`); a caller that
 * starts a new sitting on the same page calls `newLayout`.
 */
let sitting: number | undefined;

export function layoutSeed(): number {
  sitting ??= Math.floor(Math.random() * 2 ** 32);
  return sitting;
}

/** A new sitting: the next layouts are drawn from a new seed. */
export function newLayout(seed?: number): void {
  sitting = seed;
}

function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** The randomness that lays out one question in one sitting. */
export function layoutRandom(seed: number, id: string): Random {
  return seeded(hash(`${seed >>> 0}:${id}`));
}

/** `presented`, drawn from the sitting's seed and the item's id. */
export function presentedIn<T extends PracticeItem>(item: T, seed: number = layoutSeed()): T {
  return presented(item, layoutRandom(seed, item.id));
}

/** `laidOut`, drawn from the sitting's seed and a key naming the question (a run step's id). */
export function laidOutIn<C extends { options: readonly string[]; answer: number }>(choice: C, key: string, seed: number = layoutSeed()): C {
  return laidOut(choice, layoutRandom(seed, key));
}
