import { VARIETY } from "../../variety/active.ts";
import { runScene } from "../situations/scenes.ts";
import { ASKED_ITEMS } from "../practice/published.ts";
import { readingOf, type ReadingPoint } from "./reading.ts";

/** The reading of a situation's lesson in the course this build teaches (`reading.ts`). Empty for an unknown situation. */
export function readingFor(scene: string): ReadingPoint[] {
  const run = runScene(scene);
  return run ? readingOf(run, ASKED_ITEMS, VARIETY.vocabulary ?? []) : [];
}
