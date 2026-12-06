import { INTERESTS, type Interest } from "../../listening/interests.ts";
import type { ReadState } from "./progress.ts";

/**
 * «Für dich»: the reading feed, ordered by what the learner said they like
 * and how much they said they follow (`lib/domain/profile/profile.ts`,
 * `interests` and `hears`).
 *
 * WHAT A TEXT IS ABOUT IS READ FROM ITS WORDS, not guessed: a text is about an
 * interest when it uses words of that interest's word field (the pack's own
 * `fieldsFor`, `lib/domain/interests/fields.ts`). A machine text written for
 * an interest, or an article retold under one, says so itself (`declared`).
 *
 * THE ORDER, in this priority:
 *
 *   1. not yet read, or due again, before read
 *   2. about more of the learner's interests before fewer
 *   3. nearer the learner's level before farther; at the same distance the
 *      easier one, because a text a little too easy is read and one a little
 *      too hard is closed
 *   4. the order the entries came in (the shelf is easiest first)
 *
 * With no interests chosen every text counts as matching none, and the feed
 * is the shelf by level: it works before the profile is filled in.
 *
 * Pure: the caller hands in the read state.
 */
export type FeedEntry = {
  id: string;
  /** 1 easiest, 3 ordinary speech (`ReadingText.level`). */
  level: 1 | 2 | 3;
  interests: readonly Interest[];
};

export type Fields = Readonly<Record<Interest, { words: readonly string[] }>>;

const WORD = /\p{L}+/gu;

/** Distinct words of a field a text must use to be about it: one shared word is chance. */
export const FIELD_HITS = 2;

/**
 * The interests a text is about, in `INTERESTS` order: those whose word field
 * it uses at least `FIELD_HITS` distinct words of, plus any it declares.
 */
export function interestsOfText(sentences: readonly { target: string }[], fields: Fields, declared: readonly Interest[] = []): Interest[] {
  const words = new Set(sentences.flatMap((s) => [...s.target.matchAll(WORD)].map((m) => m[0].toLocaleLowerCase())));
  return INTERESTS.filter((interest) => {
    if (declared.includes(interest)) return true;
    let hits = 0;
    for (const word of new Set(fields[interest].words.map((w) => w.toLocaleLowerCase()))) {
      if (!/\s/.test(word) && words.has(word)) hits += 1;
      if (hits >= FIELD_HITS) return true;
    }
    return false;
  });
}

export type Wanted = { interests: readonly Interest[]; level: 1 | 2 | 3 };

/** The learner's interests a text shares, in their order of `INTERESTS`. */
export function sharedInterests(entry: Pick<FeedEntry, "interests">, wanted: Pick<Wanted, "interests">): Interest[] {
  return INTERESTS.filter((i) => wanted.interests.includes(i) && entry.interests.includes(i));
}

/** The feed, best first. `state` says whether each entry was read (absent: new). */
export function forYou<T extends FeedEntry>(entries: readonly T[], wanted: Wanted, state: (id: string) => ReadState = () => "new"): T[] {
  const keyed = entries.map((entry, at) => ({
    entry,
    at,
    read: state(entry.id) === "read" ? 1 : 0,
    shared: sharedInterests(entry, wanted).length,
    distance: Math.abs(entry.level - wanted.level),
  }));
  keyed.sort((a, b) => a.read - b.read || b.shared - a.shared || a.distance - b.distance || a.entry.level - b.entry.level || a.at - b.at);
  return keyed.map((k) => k.entry);
}
