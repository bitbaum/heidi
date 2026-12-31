import type { CourseId } from "../course/registry.ts";

/**
 * AN EXAM, as one record of facts and no prose. Its page, its place in the
 * list, which course prepares for it and what to practise follow from it, in
 * every language of the site: the words are one closed list (`words.ts`), so
 * another exam is a record here and needs no translation.
 *
 * NOTHING HERE FROM MEMORY. Every figure was read on the page in `source`; what
 * could not be read is left out, and the page then sends the reader to the
 * provider. Which certificates count comes from the list of the State
 * Secretariat for Migration (`recognition.ts`).
 */
export const EXAM_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type ExamLevel = (typeof EXAM_LEVELS)[number];

export const SKILLS = ["listening", "reading", "writing", "speaking"] as const;
export type Skill = (typeof SKILLS)[number];

/** What a speaking part asks for: a closed list, each with the situation that practises it (`moments.ts`). */
export const TASKS = ["introduce", "askInfo", "rolePlay", "plan", "talk", "opinion", "discuss"] as const;
export type Task = (typeof TASKS)[number];

/** One part of an exam. Skills tested together stand together. */
export type Part = { skills: readonly Skill[]; minutes?: number | readonly [number, number]; tasks?: readonly Task[]; partner?: true };

export type Result =
  /** Points needed of points possible; `each` is the least in every part. */
  | { kind: "points"; need: number; of: number; each?: { need: number; of: number } }
  /** Percent, in the whole or in every module. */
  | { kind: "percent"; need: number; perModule?: true }
  /** No pass mark: the result is the level somebody reached. */
  | { kind: "level" };

export type Exam = {
  id: string;
  /** Proper names, the same in every language. */
  name: string;
  provider: string;
  /** The courses that prepare for it. */
  courses: readonly CourseId[];
  levels: readonly ExamLevel[];
  /** Parts per level, where they could be read. */
  parts?: Partial<Record<ExamLevel, readonly Part[]>>;
  result?: Partial<Record<ExamLevel, Result>> | Result;
  /** Whether parts may be taken on different days. */
  modular?: true;
  /** «Never expires», where the provider says so. */
  unlimited?: true;
  source: { url: string; seen: string };
};
