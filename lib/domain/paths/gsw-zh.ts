import type { LearningPath } from "./path.ts";

export const ZURICH_PATHS: readonly LearningPath[] = [
  {
    id: "conversation",
    course: "gsw-zh",
    reasons: ["everyday", "family", "moving"],
    lessons: ["neighbours", "small-talk", "apero"],
  },
  {
    id: "work",
    course: "gsw-zh",
    reasons: ["work", "care"],
    lessons: ["at-work", "coffee-break", "team-meeting"],
  },
];
