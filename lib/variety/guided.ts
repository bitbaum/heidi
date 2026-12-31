import type { LearningPath, LessonFocus } from "../domain/paths/path.ts";
import type { Activity } from "../domain/exchange/activity.ts";
import type { VarietyPack } from "./pack.ts";
import { contentFor } from "./content.ts";
import { VARIETY } from "./active.ts";
import { COURSES } from "../course/registry.ts";
import { withMoments } from "../situations/scripts/guided.ts";
import { scriptScenes } from "../situations/scripts/index.ts";
import type { Texts } from "../i18n/hand-written.ts";

/**
 * A course's guided paths, by pack — a seam, like `authored.ts`.
 *
 * This file used to re-export Zurich's paths under neutral names, so every
 * course would have shown Zurich's lessons. A pack's paths now come from its
 * content (`content.ts`); a course without any has none.
 */
/** German and English always, another interface language where the course wrote it (`i18n/hand-written.ts`). */
type Bilingual = Texts;

export type Guided = {
  paths: readonly LearningPath[];
  rolePlays: Readonly<Record<string, Bilingual>>;
  /** `after`: the lesson this one builds on; `why`: one line on why it follows (L03). */
  lessons: Readonly<Record<string, { focus: LessonFocus; after?: string; why?: Bilingual } & Bilingual>>;
  checkpoints: Readonly<Record<string, Bilingual>>;
  /** The chat's opening draft for a lesson or a checkpoint, in the explanation language. */
  conversationPrompt: (lesson: unknown, checkpoint: unknown, language: "de" | "en") => string | undefined;
  /** Authored pair activities (`domain/exchange/activity.ts`): started from a lesson or from a partner conversation. */
  activities?: readonly Activity[];
};

export const NO_GUIDED: Guided = { paths: [], rolePlays: {}, lessons: {}, checkpoints: {}, conversationPrompt: () => undefined };

/** One per course, assembled once: its own paths and the shared ones are the same object however it is asked for. */
const assembled = new Map<string, Guided>();

export function guidedFor(pack: Pick<VarietyPack, "tag">): Guided {
  const known = assembled.get(pack.tag);
  if (known) return known;
  const made = assemble(pack);
  assembled.set(pack.tag, made);
  return made;
}

function assemble(pack: Pick<VarietyPack, "tag">): Guided {
  const own = contentFor(pack).guided ?? NO_GUIDED;
  const course = COURSES.find((c) => c.pack === pack.tag);
  return course ? withMoments(own, course.id, scriptScenes(pack.tag)) : own;
}

/** The guided paths of the course this deployment teaches; what pages ask for, so they never hold the pack. */
export function activeGuided(): Guided {
  return guidedFor(VARIETY);
}
