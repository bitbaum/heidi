import { SCENES } from "../../situations/display.ts";
import { ASKED_ITEMS } from "../practice/published.ts";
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
export const RUN_SCENES: readonly RunScene[] = standardRuns(SCENES.map((scene) => runSceneOf(scene, ASKED_ITEMS)));

/** What progress is counted against, for every scene, in the order the index page shows them. */
export const OUTLINES: readonly SceneOutline[] = RUN_SCENES.map(outlineOf);

/** One scene by id, or undefined so a route can answer 404. */
export function runScene(id: string): RunScene | undefined {
  return RUN_SCENES.find((scene) => scene.id === id);
}
