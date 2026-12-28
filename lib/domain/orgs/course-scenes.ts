import { SECTORS } from "../../config/sectors.ts";
import { courseData } from "../../course/data.ts";
import type { CourseId } from "../../course/registry.ts";
import type { CourseScene } from "./journey.ts";
import { sceneIdsOf } from "./sector-courses.ts";
import type { LearnerModel } from "../practice/model.ts";
import { askableLines, strengthOf } from "../practice/situation-strength.ts";
import { sumModels } from "../progress/sync.ts";

/**
 * The situations a seat's course is made of, in their order: what the sector's
 * public page lists (`Sector.scenes`), or the whole pack for an area that is
 * no sector (`everyday`). Only those Heidi can ask about.
 */
export function orgScenes(sector: string, course: CourseId): string[] {
  const data = courseData(course);
  const known = SECTORS.find((s) => s.id === sector);
  const ids = known ? sceneIdsOf(known, course) : (data.situations.find((pack) => pack.id === sector)?.situations ?? []).map((scene) => scene.id);
  const askable = askableLines(data.bank.items);
  return ids.filter((id) => (askable.get(id)?.size ?? 0) > 0);
}

/** How the learner stands in each of them, from what their devices saved. */
export function sceneStandings(sector: string, course: CourseId, models: readonly LearnerModel[]): CourseScene[] {
  const askable = askableLines(courseData(course).bank.items);
  const model = sumModels(models);
  return orgScenes(sector, course).map((id) => {
    const s = strengthOf(id, model, askable.get(id)!);
    return { id, standing: s.standing, held: s.held, askable: s.askable };
  });
}
