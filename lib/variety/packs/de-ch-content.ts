import type { PackContent } from "../content.ts";
import type { LearningPath } from "../../domain/paths/path.ts";
import { SWISS_STANDARD_GERMAN } from "./de-ch.ts";
import { ZURICH_LESSONS } from "./gsw-zh-guided.ts";
import { DE_CH_SITUATIONS } from "../../situations/packs/de-ch.ts";

/**
 * What the Swiss Standard German course teaches beyond its pack (A09
 * scaffold): one beginner path for work and daily life.
 *
 * Its lessons are scenes the course has lines for (`situations/packs/de-ch.ts`,
 * the Zurich course's Standard German lines), and each lesson's goal is the
 * Zurich course's own: a goal names a task («Follow a short instruction at
 * work»), not a language, so it holds for either. A lesson whose scene this
 * course does not have is left out rather than pointed at nothing.
 *
 * No role plays, no checkpoints and no reading yet: those are written for a
 * course, and nobody has written them for this one.
 */
const WANTED = ["at-work", "neighbours", "small-talk", "coffee-break", "appointment", "pharmacy", "team-meeting"] as const;

const SCENES = new Set(DE_CH_SITUATIONS.flatMap((pack) => pack.situations.map((s) => s.id)));
const LESSONS = WANTED.filter((id) => SCENES.has(id) && ZURICH_LESSONS[id]);

export const SWISS_STANDARD_PATHS: readonly LearningPath[] = [
  {
    id: "work-and-daily-life",
    title: { de: "Arbeit und Alltag", en: "Work and daily life" },
    course: "de-ch",
    reasons: ["work", "everyday", "moving"],
    interests: ["work", "everyday"],
    lessons: LESSONS,
  },
];

export const SWISS_STANDARD_CONTENT: PackContent = {
  tag: SWISS_STANDARD_GERMAN.tag,
  guided: {
    paths: SWISS_STANDARD_PATHS,
    rolePlays: {},
    lessons: Object.fromEntries(LESSONS.map((id) => [id, ZURICH_LESSONS[id]!])),
    checkpoints: {},
    conversationPrompt: () => undefined,
  },
};
