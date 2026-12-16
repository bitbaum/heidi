import type { WrittenConventions } from "../../variety/pack.ts";
import { citation } from "../practice/kinds/convention.ts";
import { failures } from "../questions/standard.ts";
import type { PracticeItem } from "../practice/types.ts";

/**
 * WRITING THE WAY THE REGION WRITES: a path of lessons on its written
 * conventions and words — the written half of the fide test, and of work
 * (owner, 2026-12-16: «lessons dedicated to writing emails, letters»).
 *
 * A lesson is a set of topics of the pack's `writtenConventions` (a
 * convention's topic, or a word's field), and everything in it — questions
 * and reading — is the pack's sourced entries. Reordering, splitting or
 * adding a lesson is editing `WRITING_LESSONS`; nothing else changes.
 */
export const WRITING_PATH = "writing";

export type WritingLesson = { id: string; topics: readonly string[] };

export const WRITING_LESSONS: readonly WritingLesson[] = [
  // All the written conventions in one: on their own, times, dates and letters have too few fair questions for a test.
  { id: "writing-forms", topics: ["spelling", "quotes", "numbers", "money", "time", "date", "letters"] },
  { id: "writing-transport", topics: ["transport"] },
  { id: "writing-work", topics: ["work", "administration", "school"] },
  { id: "writing-everyday", topics: ["everyday", "food", "home", "health"] },
];

/**
 * A lesson's questions: the course's «convention» questions of its topics,
 * each meeting the standard on its own (`questions/standard.ts`). Not the
 * sitting-balanced bank: a lesson is a small fixed set, and a two-way
 * «14.30 Uhr» or «14:30 Uhr» is exactly the knowledge, even where a sitting's
 * balance would rather ask a four-way word question.
 */
export function writingPool(lesson: WritingLesson, items: readonly PracticeItem[]): PracticeItem[] {
  const topics = new Set(lesson.topics);
  return items.filter(
    (item) =>
      item.kind === "convention" &&
      item.source.kind === "convention" &&
      topics.has(item.source.topic) &&
      failures({ prompt: item.german ?? null, options: item.options, answer: item.answer }).length === 0,
  );
}

/** One thing a writing lesson reads: the region's form, the other one, and where it is written down. */
export type WritingPoint = { form: string; other?: string; quote?: string; source: string; url: string };

/** A lesson's reading: its conventions (with the source's own words), then its words. */
export function writingReading(lesson: WritingLesson, written: WrittenConventions, most = 10): WritingPoint[] {
  const topics = new Set(lesson.topics);
  const where = (source: string, at: string) => ({ source: citation(written, source, at), url: written.sources[source]?.url ?? "" });
  const conventions: WritingPoint[] = written.conventions
    .filter((c) => topics.has(c.topic))
    .map((c) => ({ form: c.right.join(" · "), ...(c.wrong?.length ? { other: c.wrong.join(" · ") } : {}), quote: c.quote, ...where(c.source, c.at) }));
  const words: WritingPoint[] = written.words
    .filter((w) => topics.has(w.category))
    .map((w) => ({ form: w.regional, other: w.elsewhere, ...where(w.source, w.at) }));
  return [...conventions, ...words].slice(0, most);
}
