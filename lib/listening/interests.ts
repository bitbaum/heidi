import type { ListeningSource, Topic } from "./sources.ts";

/**
 * What a learner is interested in, and which of the register that leads to.
 *
 * WHY. A learner listens to what they would listen to anyway: somebody who
 * follows sport hears more dialect from a sports channel in a week than from
 * a recommended podcast they never open. Until now they had to find those
 * rows in a catalogue of fifty-six themselves.
 *
 * AN INTEREST IS A NAME FOR TOPICS THE REGISTER ALREADY CARRIES. Every row in
 * `sources.ts` has said what it is about since the first commit (`topics`, a
 * closed list). That field is the tag, and it stays the only one: a second
 * field per row would be a second place the same fact is true. What is added
 * here is the short list a person is asked to choose from, and which topics
 * each choice gathers. A test holds both directions: every row answers to at
 * least one interest, and every interest has rows behind it, some of which
 * can be followed.
 *
 * NOTHING HERE IS INVENTED. There is no «Fussball»: the register has sport as
 * a whole and no row that is football alone, so the choice offered is sport.
 *
 * NOT ONLY LISTENING since 2026-12-01 (practice plan §6: "interests drive
 * practice, not only podcasts"). The same choice now also picks a word field
 * (`lib/domain/interests/fields.ts`) and what Heidi writes on request. Five
 * interests came with that — food, family, work, nature, games — which the
 * register has no rows for yet: their topics are empty here, so they suggest
 * nothing to listen to, and each has a word field of course words instead.
 * A test holds every interest to one or the other.
 *
 * Pure, and it imports the register's TYPES only: the list itself is server
 * data, and this file is read in the browser.
 */
export const INTERESTS = [
  "politics",
  "sport",
  "everyday",
  "food",
  "family",
  "work",
  "nature",
  "games",
  "comedy",
  "culture",
  "film",
  "science",
  "language",
  "kids",
] as const;
export type Interest = (typeof INTERESTS)[number];

/** Each topic belongs to exactly one interest, so no row is counted for a choice twice by accident. */
export const INTEREST_TOPICS: Record<Interest, readonly Topic[]> = {
  politics: ["news", "politics"],
  sport: ["sport"],
  everyday: ["everyday", "consumer", "health"],
  food: [],
  family: [],
  work: [],
  nature: [],
  games: [],
  comedy: ["comedy"],
  culture: ["culture", "music"],
  film: ["drama", "documentary"],
  science: ["science", "tech"],
  language: ["language"],
  kids: ["kids"],
};

/** The interests a row answers to, in the order they are offered. */
export function interestsOf(source: Pick<ListeningSource, "topics">): Interest[] {
  return INTERESTS.filter((interest) => INTEREST_TOPICS[interest].some((topic) => source.topics.includes(topic)));
}

/** A stored list, checked: known values only, each once, in the offered order. Not a list: undefined. */
export function decodeInterests(value: unknown): Interest[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return INTERESTS.filter((interest) => value.includes(interest));
}

/** The same list with one interest added or taken out. */
export function toggleInterest(chosen: readonly Interest[], interest: Interest): Interest[] {
  return INTERESTS.filter((i) => (i === interest ? !chosen.includes(i) : chosen.includes(i)));
}

/**
 * A row that can be suggested, as the browser needs it: which interests it
 * answers to, how much Heidi can ask about it, and whether it is Standard
 * German. The server builds the list, best first (`suggestable` in `flow.ts`).
 */
export type Suggestable = {
  id: string;
  interests: readonly Interest[];
  /** `full`: text that can be trusted line by line. `gist`: one question about the whole. */
  scope: "full" | "gist";
  /**
   * Heard only in the language the learner already has, not the one they
   * learn: Swiss Standard German for a dialect course (`course.ts`,
   * `inTarget`). For a Swiss Standard German course it is never set.
   */
  standard: boolean;
};

export type Suggestion = { id: string; because: Interest; scope: "full" | "gist" };

/** At most this many Standard German rows among the suggestions, while dialect ones are left. */
const STANDARD_AT_MOST = 1;

/**
 * The few rows to lead with for somebody who chose these interests.
 *
 * ONE PER INTEREST BEFORE A SECOND FOR ANY. Somebody who chose sport and
 * politics is shown both, although politics has five times the rows. The
 * interests take turns in the order they are offered, and each takes its best
 * row not yet shown.
 *
 * "BEST" IS THE ORDER OF `candidates`, which the server has already put
 * trusted text first. That order alone would lead with Standard German every
 * time (it is the audio a recogniser reads faithfully), and a page whose
 * argument is "half of this is not dialect" would open with the half that is
 * not. So one Standard German row at most, while a dialect row is left; the
 * rest of the turn goes to the next dialect row of that interest.
 *
 * Nothing chosen: nothing suggested. The caller shows the day's picks.
 */
export function forYou(chosen: readonly Interest[], candidates: readonly Suggestable[], take = 3): Suggestion[] {
  const wanted = INTERESTS.filter((interest) => chosen.includes(interest));
  const picked: Suggestion[] = [];
  const used = new Set<string>();
  let standard = 0;

  const next = (interest: Interest, allowStandard: boolean) =>
    candidates.find((c) => !used.has(c.id) && c.interests.includes(interest) && (allowStandard || !c.standard));

  const round = (capped: boolean) => {
    let moved = true;
    while (moved && picked.length < take) {
      moved = false;
      for (const interest of wanted) {
        if (picked.length === take) break;
        const found = next(interest, !capped || standard < STANDARD_AT_MOST);
        if (!found) continue;
        used.add(found.id);
        if (found.standard) standard += 1;
        picked.push({ id: found.id, because: interest, scope: found.scope });
        moved = true;
      }
    }
  };

  round(true);
  // Only Standard German is left for what they chose: better that than fewer.
  round(false);
  return picked;
}
