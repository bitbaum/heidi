import { matchScenes } from "../prepare/prepare.ts";
import type { LearningPath } from "./path.ts";

/**
 * A PATH WITHOUT A MODEL: what somebody says they need («an interview at a
 * hospital in March»), matched word by word against the course's situations.
 * It is what is offered where no model answers, so making a path never ends
 * in an error; the screen says which of the two it was. With a model the path
 * is planned by `made/plan.ts`.
 */
export type DraftScene = {
  id: string;
  title: string;
  /** What happens in it, in the reader's language. */
  about: string;
  /** The words it is matched by: the reader's language and German. */
  words: string;
  /** 1 to 3, where the course knows. */
  level?: 1 | 2 | 3;
};

export type Level = 1 | 2 | 3;

export const NEED_MAX = 400;
export const DRAFT_MIN = 3;
export const DRAFT_MAX = 8;

export function cleanNeed(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.replace(/\s+/g, " ").trim().slice(0, NEED_MAX);
  return text.length >= 3 ? text : null;
}

/**
 * The situations that share words with the need,
 * then the neighbours the best one has on the course's own paths, easier ones
 * first. Empty when no word fits: a path about something else is no help.
 */
export function draftByRules(need: string, scenes: readonly DraftScene[], start: Level, paths: readonly LearningPath[] = []): string[] {
  const matched = matchScenes(need, scenes, { limit: DRAFT_MAX });
  if (matched.length === 0) return [];
  const byId = new Map(scenes.map((s) => [s.id, s]));
  const neighbours = paths.filter((p) => p.lessons.includes(matched[0]!)).flatMap((p) => p.lessons);
  const level = (id: string) => byId.get(id)?.level ?? start;
  const fill = [...new Set(neighbours)].filter((id) => byId.has(id) && !matched.includes(id) && level(id) >= start);
  const chosen = matched.length >= DRAFT_MIN ? matched : [...matched, ...fill].slice(0, DRAFT_MIN + 1);
  // The closest match is what the path leads to, so it comes last; the rest from easy to hard.
  const [goal, ...rest] = chosen;
  return [...rest.sort((a, b) => level(a) - level(b)), goal!];
}
