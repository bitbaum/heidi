import { INTERESTS } from "../listening/interests.ts";
import { REASONS, scenesFor } from "../domain/profile/reasons.ts";
import { GOAL_KINDS } from "../domain/profile/goal.ts";
import type { LeanField, LeanTable } from "../domain/practice/lean.ts";
import type { LearningPath } from "../domain/paths/path.ts";
import type { WordField } from "../domain/interests/fields.ts";
import type { Interest } from "../listening/interests.ts";
import type { Reason } from "../domain/profile/reasons.ts";
import type { GoalKind } from "../domain/profile/goal.ts";
import { fieldsFor } from "../variety/fields.ts";
import { industryScenes, INDUSTRY_IDS, type IndustryId } from "../situations/industries/index.ts";
import type { CourseData } from "./data.ts";

/** Under this many situations an industry has too little of its own to fill a round, and work in general stands in. */
const ENOUGH = 3;

/**
 * ONE COURSE'S ANSWERS TO THE LEAN'S LISTS (`practice/lean.ts`), from its own
 * data and nothing else:
 *
 *   interests  the pack's word fields: situations and words per interest
 *   reasons    the situations whose `reasons` include each reason
 *   goals      the lessons of the guided paths marked for each goal kind
 *              (`LearningPath.goals`), e.g. a course's exam preparation
 *   roles      the situations of each industry the course has lines for
 *
 * A course that has not written a field, a reason's situations or a goal's
 * path has nothing there, and a round in it simply does not lean that way.
 * Only scenes that a sitting can be opened on are kept (`practisable`), so
 * the start line never names a lean with nothing behind it.
 *
 * Pure over its inputs (`leanTable`); `courseLean` reads them from a course.
 */
export function leanTable(input: {
  fields: Partial<Record<Interest, WordField>>;
  scenes: readonly { id: string; reasons: readonly Reason[] }[];
  paths: readonly Pick<LearningPath, "lessons" | "goals">[];
  practisable: readonly string[];
  /** The situations of an industry, by its id. */
  industry?: (id: IndustryId) => readonly string[];
}): LeanTable {
  const can = new Set(input.practisable);
  const keep = (ids: readonly string[]) => [...new Set(ids.filter((id) => can.has(id)))];
  const interests: Partial<Record<Interest, LeanField>> = {};
  for (const interest of INTERESTS) {
    const field = input.fields[interest];
    if (!field) continue;
    const scenes = keep(field.scenes);
    if (scenes.length > 0 || field.words.length > 0) interests[interest] = { scenes, words: [...field.words] };
  }
  const reasons: Partial<Record<Reason, readonly string[]>> = {};
  for (const reason of REASONS) {
    const scenes = keep(scenesFor(reason, input.scenes));
    if (scenes.length > 0) reasons[reason] = scenes;
  }
  const goals: Partial<Record<GoalKind, readonly string[]>> = {};
  for (const kind of GOAL_KINDS) {
    const scenes = keep(input.paths.filter((path) => path.goals?.includes(kind)).flatMap((path) => path.lessons));
    if (scenes.length > 0) goals[kind] = scenes;
  }
  const roles: LeanTable["roles"] = {};
  for (const id of INDUSTRY_IDS) {
    const scenes = keep(input.industry?.(id) ?? []);
    if (scenes.length >= ENOUGH) roles[id] = scenes;
  }
  return { interests, reasons, goals, roles };
}

const built = new WeakMap<CourseData, LeanTable>();

export function courseLean(data: CourseData): LeanTable {
  const known = built.get(data);
  if (known) return known;
  const table = leanTable({
    fields: fieldsFor(data.pack),
    scenes: data.scenes,
    paths: data.guided.paths.filter((path) => path.course === data.course.id),
    practisable: data.pool.practisable.scene,
    industry: industryScenes,
  });
  built.set(data, table);
  return table;
}

/**
 * The table a START line needs (`whyOfStart`), for the bar on every page:
 * which tags have something behind them and in which scenes. A field's
 * words matter there only as «it has some», so one is kept; the session
 * screen, which matches items, gets the whole table.
 */
export function startLean(table: LeanTable): LeanTable {
  const interests: Partial<Record<Interest, LeanField>> = {};
  for (const [interest, field] of Object.entries(table.interests) as [Interest, LeanField][]) {
    interests[interest] = { scenes: field.scenes, words: field.words.slice(0, 1) };
  }
  return { ...table, interests };
}
