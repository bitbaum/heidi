import type { Authored } from "../i18n/authored.ts";
import type { LearningPath, LessonFocus } from "../domain/paths/path.ts";
import type { Activity } from "../domain/exchange/activity.ts";
import type { VarietyPack } from "./pack.ts";
import { contentFor } from "./content.ts";
import { VARIETY } from "./active.ts";

/**
 * A course's guided paths, by pack — a seam, like `authored.ts`.
 *
 * This file used to re-export Zurich's paths under neutral names, so every
 * course would have shown Zurich's lessons. A pack's paths now come from its
 * content (`content.ts`); a course without any has none.
 */

export type Guided = {
  paths: readonly LearningPath[];
  rolePlays: Readonly<Record<string, Authored>>;
  /** `after`: the lesson this one builds on; `why`: one line on why it follows (L03). */
  lessons: Readonly<Record<string, { focus: LessonFocus; after?: string; why?: Authored } & Authored>>;
  checkpoints: Readonly<Record<string, Authored>>;
  /** The chat's opening draft for a lesson or a checkpoint, in the explanation language. */
  conversationPrompt: (lesson: unknown, checkpoint: unknown, language: "de" | "en") => string | undefined;
  /** Authored pair activities (`domain/exchange/activity.ts`): started from a lesson or from a partner conversation. */
  activities?: readonly Activity[];
};

export const NO_GUIDED: Guided = { paths: [], rolePlays: {}, lessons: {}, checkpoints: {}, conversationPrompt: () => undefined };

export function guidedFor(pack: Pick<VarietyPack, "tag">): Guided {
  return contentFor(pack).guided ?? NO_GUIDED;
}

/** The guided paths of the course this deployment teaches; what pages ask for, so they never hold the pack. */
export function activeGuided(): Guided {
  return guidedFor(VARIETY);
}
