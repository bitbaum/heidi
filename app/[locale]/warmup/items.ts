import type { CourseData } from "@/lib/course/data";
import { contentFor } from "@/lib/variety/content";
import { NO_LADDER, ladderIds, type WarmupLadder } from "@/lib/domain/warmup/ladder";
import { sceneLookup } from "@/lib/domain/warmup/run";
import type { PracticeItem } from "@/lib/domain/practice/types";

/**
 * A course's warm-up: its ladder, its questions, and which scene each one
 * comes from.
 *
 * Only the warm-up's own questions travel to the browser, not the whole pool.
 * The ladder is the course's (`PackContent.warmup`) and names its lines by
 * id, so a course without one, or whose bank has none of its ids, has no
 * warm-up, and its pages send the learner to practice instead. Built once per
 * course: the bank is one object per course (`courseData`).
 */
type Warmup = { ladder: WarmupLadder; items: readonly PracticeItem[]; scenes: Readonly<Record<string, string>> };

const BUILT = new WeakMap<CourseData["bank"], Warmup>();

function warmupOf(course: Pick<CourseData, "bank" | "pack">): Warmup {
  let warmup = BUILT.get(course.bank);
  if (!warmup) {
    const ladder = contentFor(course.pack).warmup ?? NO_LADDER;
    const ids = new Set(ladderIds(ladder));
    const items = course.bank.items.filter((item) => ids.has(item.id));
    const sceneOf = sceneLookup(items);
    warmup = { ladder, items, scenes: Object.fromEntries(items.flatMap((item) => (sceneOf(item.id) ? [[item.id, sceneOf(item.id)!]] : []))) };
    BUILT.set(course.bank, warmup);
  }
  return warmup;
}

/** The course's warm-up questions; empty for a course without the warm-up's lines. */
export function warmupItems(course: Pick<CourseData, "bank" | "pack">): readonly PracticeItem[] {
  return warmupOf(course).items;
}

/** Which scene each warm-up line comes from: the one small map the warm-up's portrait is read with. */
export function warmupScenes(course: Pick<CourseData, "bank" | "pack">): Readonly<Record<string, string>> {
  return warmupOf(course).scenes;
}

/** The course's ladder: what the session asks next and what the portrait reads (`warmup/run.ts`). */
export function warmupLadder(course: Pick<CourseData, "bank" | "pack">): WarmupLadder {
  return warmupOf(course).ladder;
}
