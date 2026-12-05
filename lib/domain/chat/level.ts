import type { ChatLevel } from "../../variety/prompt.ts";

export const CHAT_LEVELS: readonly ChatLevel[] = ["beginner", "middle", "advanced"];

/** Anything a client sent, as a level. Unknown, absent or signed out is the beginner: the learner the course was built for. */
export function readLevel(raw: unknown): ChatLevel {
  return CHAT_LEVELS.includes(raw as ChatLevel) ? (raw as ChatLevel) : "beginner";
}

/**
 * The profile's «how hard» setting (easier, fit, harder: `practice/difficulty.ts`)
 * as the level Heidi's sentences are pitched at. No setting made yet is the beginner.
 */
export function levelOfDifficulty(difficulty: string | null | undefined): ChatLevel {
  return difficulty === "harder" ? "advanced" : difficulty === "fit" ? "middle" : "beginner";
}
