/**
 * Lines whose «What is meant?» the listening check asks (`listening.ts`), so
 * nothing else asks it: a meaning chosen in a guided run is a key remembered,
 * and the check would measure the key, not the ear. The lines themselves are
 * practised as usual — understanding them is what the check is about.
 *
 * Filled once by `practice/published.ts`, read by the run and the reading
 * shelf (`situations/scene.ts`, `reading/questions.ts`). Keys are
 * `<scene>:<line>`.
 */
import { scopedMemo } from "../../variety/scope.ts";

/** Per pack (`variety/scope.ts`): one course's check holds none of another's lines. */
const held = () => scopedMemo("listening-held", () => new Set<string>());

export function holdListeningLines(keys: Iterable<string>): void {
  const set = held();
  for (const key of keys) set.add(key);
}

export function listeningHeld(scene: string, line: number): boolean {
  return held().has(`${scene}:${line}`);
}
