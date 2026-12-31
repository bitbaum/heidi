import type { GuidedLesson } from "../paths/guided-plan.ts";
import type { Texts } from "../../i18n/hand-written.ts";
import { isMadeId, type MadeScene } from "./made.ts";

/**
 * MADE CONVERSATIONS AS LESSONS OF A PATH, in the shape the course's own ones
 * have, so the planner, the path's list and the next action read both alike.
 */
export type MadeLesson = { title: string; lines: number[]; playable: false; canTest: false; lesson: GuidedLesson & Texts };

const lessonOf = (scene: MadeScene): MadeLesson => {
  const heard = scene.written?.lines.flatMap((line, index) => (line.by === "hear" ? [index] : [])) ?? [];
  return {
    title: scene.title,
    // One line stands for a conversation nobody has written yet: a lesson without any would never come next.
    lines: heard.length > 0 ? heard : [0],
    playable: false,
    canTest: false,
    // In the language they read when it was made: the same text whatever the page asks for.
    lesson: { focus: "respond", de: scene.about, en: scene.about, [scene.locale]: scene.about },
  };
};

/** The course's lessons and the learner's own ones. The same object where there are none, so a memo keeps. */
export function withMadeLessons<S extends object>(scenes: Readonly<Record<string, S>>, made: readonly MadeScene[] | undefined): Readonly<Record<string, S | MadeLesson>> {
  return made?.length ? { ...scenes, ...Object.fromEntries(made.map((scene) => [scene.id, lessonOf(scene)])) } : scenes;
}

/** The same for a screen that only names lessons. */
export function withMadeTitles(titles: Readonly<Record<string, string>>, made: readonly MadeScene[] | undefined): Readonly<Record<string, string>> {
  return made?.length ? { ...titles, ...Object.fromEntries(made.map((scene) => [scene.id, scene.title])) } : titles;
}

/** Where a lesson opens, after the language: a made one has no page of the course. */
export const lessonPage = (id: string): string => (isMadeId(id) ? `practice/made/${id}` : `situations/${id}/lesson`);
