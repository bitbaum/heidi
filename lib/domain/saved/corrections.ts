import { identity, isKeepable } from "./collection.ts";
import { EMPTY, MAX_WORDS, SAVED_VERSION, type SavedCollection, type SavedWord } from "./types.ts";

/**
 * A mistake corrected in «Talk with Heidi», filed into the review.
 *
 * WHEN: at the moment the answer with the fix arrives, once. It used to be
 * written by the component that draws the fix, in an effect, so whether a
 * mistake was in the review depended on that list being on screen with
 * storage readable, and reopening an old conversation filed it again, even
 * after the learner had removed the word.
 *
 * WHAT: the right form, what it means, and what the learner wrote as its
 * sentence. Two cases the old path got wrong while the page said «in your
 * review» under both:
 *
 * - The form is ALREADY kept. `add` leaves a kept word alone, so one reviewed
 *   last week and not due for a month stayed out of the queue. A mistake made
 *   again is the reason to ask again: the word is due now, from the first
 *   step, and what they just wrote becomes its sentence.
 * - The fix is too long to be a word to keep (`isKeepable`). It is not filed,
 *   and `isFiled` says so, so the page does not claim it.
 */
export type Fix = { said: string; better: string; means: string };

export function fileCorrections(collection: SavedCollection, fixes: readonly Fix[], now: string): SavedCollection {
  let words = collection.words;
  for (const fix of fixes) {
    const word: SavedWord = { target: fix.better.trim(), bridge: fix.means.trim(), savedAt: now, ...(fix.said.trim() ? { context: fix.said.trim() } : {}) };
    if (!isKeepable(word)) continue;
    const key = identity(word);
    const kept = words.find((w) => identity(w) === key);
    if (!kept) {
      words = [word, ...words].slice(0, MAX_WORDS);
      continue;
    }
    // Kept already: due again, from the start. Its meaning, date and examples stay the learner's own.
    if (kept.dueAt === undefined && (kept.step ?? 0) === 0) continue;
    const { dueAt: _due, step: _step, ...rest } = kept;
    void _due;
    void _step;
    words = words.map((w) => (w === kept ? rest : w));
  }
  return words === collection.words ? collection : { version: SAVED_VERSION, words };
}

/** Is this fix in the learner's list? What the page may say «in your review» about. */
export function isFiled(collection: SavedCollection | null, fix: Pick<Fix, "better">): boolean {
  const key = identity({ target: fix.better });
  return (collection?.words ?? []).some((w) => identity(w) === key);
}

/** The write itself, against whatever holds the list: the browser's store, or a map in a test. */
export function fileInto(store: { read(): SavedCollection | null; write(value: SavedCollection): void }, fixes: readonly Fix[], now: string): boolean {
  if (fixes.length === 0) return false;
  const current = store.read() ?? EMPTY;
  const next = fileCorrections(current, fixes, now);
  if (next === current) return false;
  store.write(next);
  return true;
}
