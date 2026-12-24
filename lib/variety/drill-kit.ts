import type { GrammarDrill, GrammarTopic } from "./pack.ts";

/**
 * HOW A COURSE WRITES ITS GRAMMAR PRACTICE, for every course.
 *
 * These three lines were private to the Zurich course's drill file, so a
 * second course's grammar would have begun by copying them. A course's
 * grammar is content: a list of topics (`GrammarTopic`), a drill set per
 * topic written with these, and the topics' words (`i18n/dictionaries/topics/`).
 *
 *   choose  one word cut out, four forms to pick from. The three decoys are
 *           the mistakes a learner makes (another person's form, the
 *           neighbouring word), never random words.
 *   build   the sentence from its tiles, for word order; the decoys are one
 *           or two tiles that do not belong.
 *   write   the whole sentence from its meaning.
 *
 * IDS ARE PERMANENT. A drill's id is part of its question's id, which keys a
 * learner's history; reword a sentence freely, never rename it.
 */
export const choose = (id: string, target: string, bridge: string, gap: string, decoys: readonly [string, string, string]): GrammarDrill => ({
  id,
  target,
  bridge,
  ask: "choose",
  gap,
  decoys,
});
export const build = (id: string, target: string, bridge: string, ...decoys: string[]): GrammarDrill => ({ id, target, bridge, ask: "build", decoys });
export const write = (id: string, target: string, bridge: string): GrammarDrill => ({ id, target, bridge, ask: "write" });

/** Each topic with its drill set attached; a topic without one is returned as it is. */
export function withDrills(topics: readonly GrammarTopic[], drills: Readonly<Record<string, readonly GrammarDrill[]>>): GrammarTopic[] {
  return topics.map((topic) => (drills[topic.id] ? { ...topic, drills: drills[topic.id] } : topic));
}
