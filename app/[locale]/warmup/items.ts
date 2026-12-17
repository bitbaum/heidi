import type { CourseData } from "@/lib/course/data";
import { LADDER, OPENER } from "@/lib/domain/warmup/ladder";
import { sceneLookup } from "@/lib/domain/warmup/run";
import type { PracticeItem } from "@/lib/domain/practice/types";

/**
 * A course's warm-up: its questions, and which scene each one comes from.
 *
 * Only the warm-up's own questions travel to the browser, not the whole pool.
 * The ladder names its lines by id (`warmup/ladder.ts`), so a course whose
 * bank has none of them has no warm-up, and its pages send the learner to
 * practice instead. Built once per course: the bank is one object per course
 * (`courseData`).
 */
type Warmup = { items: readonly PracticeItem[]; scenes: Readonly<Record<string, string>> };

const WARMUP_IDS = new Set([OPENER, ...LADDER.flat()]);
const BUILT = new WeakMap<CourseData["bank"], Warmup>();

function warmupOf(bank: CourseData["bank"]): Warmup {
  let warmup = BUILT.get(bank);
  if (!warmup) {
    const items = bank.items.filter((item) => WARMUP_IDS.has(item.id));
    const sceneOf = sceneLookup(items);
    warmup = { items, scenes: Object.fromEntries(items.flatMap((item) => (sceneOf(item.id) ? [[item.id, sceneOf(item.id)!]] : []))) };
    BUILT.set(bank, warmup);
  }
  return warmup;
}

/** The course's warm-up questions; empty for a course without the warm-up's lines. */
export function warmupItems(course: Pick<CourseData, "bank">): readonly PracticeItem[] {
  return warmupOf(course.bank).items;
}

/** Which scene each warm-up line comes from: the one small map the warm-up's portrait is read with. */
export function warmupScenes(course: Pick<CourseData, "bank">): Readonly<Record<string, string>> {
  return warmupOf(course.bank).scenes;
}
