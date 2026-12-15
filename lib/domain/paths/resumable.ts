import { RESUME_WITHIN_MS, type SavedSession } from "../practice/resume.ts";
import { sittingKey } from "../practice/sitting.ts";
import { RUN_RESUME_WITHIN_MS, runOver, type StoredRun } from "../situations/run.ts";

/**
 * What a learner left half way that can still be picked up, as `guidedPlan`
 * and the next action read it: a sitting on one situation (the key a scene's
 * mixed sitting is saved under) and a guided run past its first step.
 */
export function resumableSitting(saved: SavedSession | null | undefined, now: number): { of: (id: string) => boolean; savedAt: number } | null {
  if (!saved || saved.at >= saved.ids.length || now - Date.parse(saved.savedAt) > RESUME_WITHIN_MS) return null;
  return { of: (id) => saved.key === sittingKey({ scope: { kind: "scene", id }, mode: "mixed" }), savedAt: Date.parse(saved.savedAt) };
}

export function resumableRun(run: StoredRun | null | undefined, now: number): { scene: string; savedAt: number } | null {
  if (!run || run.at === 0 || runOver(run) || now - Date.parse(run.savedAt) > RUN_RESUME_WITHIN_MS) return null;
  return { scene: run.scene, savedAt: Date.parse(run.savedAt) };
}
