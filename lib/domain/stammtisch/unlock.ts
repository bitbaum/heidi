import type { Rulebook } from "./rulebook.ts";

/**
 * THE MORE YOU LEARN, THE MORE YOU CAN PLAY, as one function.
 *
 * What somebody has learned is the list of situations they can follow
 * (`situationProgress`: every askable line followed). It is counted in their
 * browser, where their progress lives (HEIDI.md §10), and sent along when
 * they ask for a table. So this is an incentive and not a lock: somebody who
 * edits the list cheats themselves out of the practice and gains a topic.
 * What it can cost US is bounded here, by the day's ceiling.
 *
 * What learning buys, each from the rulebook:
 *
 *   topics    the starter situations, plus every situation learned
 *   own topic from `ownTopicAt` situations
 *   groups    from `groupAt` situations
 *   messages  `messagesBase` a day, plus `messagesPerScene` for each
 *             situation learned, up to `messagesMax`; Plus and Max multiply it
 *
 * Pure; runs in the browser (to show what the next situation unlocks) and on
 * the server (to hold a request to it).
 */
export type Unlocked = {
  /** Situations this person may open a table about, in the build's order. */
  topics: string[];
  ownTopic: boolean;
  groups: boolean;
  messagesPerDay: number;
  /** How many situations they have learned, of the ones this build has. */
  learned: number;
  /** What one more situation learned would add, for the lobby's one line of "what next". */
  next: { messages: number; ownTopic: boolean; groups: boolean };
};

/** Messages a day for somebody who has learned this many situations. */
export function messagesFor(rules: Rulebook, learned: number, paid: boolean): number {
  const { messagesBase, messagesPerScene, messagesMax, paidFactor } = rules.unlock;
  const free = Math.min(messagesMax, messagesBase + messagesPerScene * learned);
  return paid ? free * paidFactor : free;
}

/**
 * @param sceneIds  every situation of the build, in its order
 * @param learnedIds what the browser says it can follow; ids the build does not have are ignored
 */
export function unlocked(rules: Rulebook, sceneIds: readonly string[], learnedIds: readonly unknown[], paid = false): Unlocked {
  const has = new Set(learnedIds.filter((id): id is string => typeof id === "string"));
  const learnedScenes = sceneIds.filter((id) => has.has(id));
  const learned = learnedScenes.length;
  const starter = sceneIds.slice(0, rules.unlock.starterScenes);
  const open = new Set([...starter, ...learnedScenes]);
  const { ownTopicAt, groupAt } = rules.unlock;
  return {
    topics: sceneIds.filter((id) => open.has(id)),
    ownTopic: learned >= ownTopicAt,
    groups: learned >= groupAt,
    messagesPerDay: messagesFor(rules, learned, paid),
    learned,
    next: {
      messages: messagesFor(rules, learned + 1, paid) - messagesFor(rules, learned, paid),
      ownTopic: learned < ownTopicAt && learned + 1 >= ownTopicAt,
      groups: learned < groupAt && learned + 1 >= groupAt,
    },
  };
}

/** The day a person's messages are counted on: UTC, so it is the same day on every server. */
export function dayOf(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

/** What is left of the day, given the row's day and count. A row from another day counts nothing. */
export function messagesLeft(perDay: number, row: { day: string | null; used: number }, now: number): number {
  return Math.max(0, perDay - (row.day === dayOf(now) ? row.used : 0));
}
