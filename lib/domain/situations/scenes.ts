import { SCENES, type DisplayScene } from "../../situations/display.ts";
import { ASKED_ITEMS } from "../practice/published.ts";
import type { PracticeItem } from "../practice/types.ts";
import { preparedCourse } from "../../course/prepared.ts";
import { COURSE } from "../../variety/active.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import { inPack } from "../../variety/scope.ts";
import { outlineOf, runSceneOf, standardRuns, type RunScene, type SceneOutline } from "./scene.ts";

/**
 * Every situation of this build, ready for a guided run.
 *
 * SERVER-SIDE ONLY, for `pool.ts`'s reason: this reads the packs and the
 * published items, and neither travels to the browser whole. A page passes on
 * one `RunScene` (the run) or the `OUTLINES` (the list); the functions that
 * read them — `planRun`, `situationProgress`, `nextSituation` — are pure and
 * run wherever the learner's model is, which is the browser.
 */
/**
 * A course's runs, from its scenes and the questions its practice asks, built
 * in its pack's scope (`variety/scope.ts`) so the run's word questions, its
 * standard and the listening check's held lines are that course's.
 */
export function runScenesOf(variety: VarietyPack, scenes: readonly DisplayScene[], asked: readonly PracticeItem[]): readonly RunScene[] {
  return inPack(variety, () => standardRuns(scenes.map((scene) => runSceneOf(scene, asked))));
}

export const RUN_SCENES: readonly RunScene[] = preparedCourse(COURSE.id)?.runScenes ?? standardRuns(SCENES.map((scene) => runSceneOf(scene, ASKED_ITEMS)));

/** What progress is counted against, for every scene, in the order the index page shows them. */
export const OUTLINES: readonly SceneOutline[] = RUN_SCENES.map(outlineOf);

/** One scene by id, or undefined so a route can answer 404. */
export function runScene(id: string): RunScene | undefined {
  return RUN_SCENES.find((scene) => scene.id === id);
}
