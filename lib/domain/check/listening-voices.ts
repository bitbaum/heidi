import type { Run } from "../../db/run.ts";
import type { CourseId } from "../../course/registry.ts";
import { voicesOf } from "../review/recordings.ts";
import { sceneById } from "../../situations/display.ts";
import { courseVoice } from "../../voice/read-aloud.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import { voicedSet, type ListenItem, type ListeningForms, type Voiced } from "./listening.ts";

/** The approved recordings of these lines, in their current wording (`review/recordings.ts`). */
export async function voicesFor(run: Run, course: CourseId, items: readonly ListenItem[]): Promise<Voiced[]> {
  const out: Voiced[] = [];
  for (const id of new Set(items.map((i) => i.scene))) {
    const scene = sceneById(id);
    if (!scene) continue;
    const voices = await voicesOf(run, course, id, scene.phrases.map((p) => p.target));
    out.push(...voices.map((v) => ({ id: v.id, scene: id, line: v.line })));
  }
  return out;
}

export type ListeningStatus = { ready: boolean; recorded: number; needed: number; size: number; voices: Voiced[]; /** A machine reads the lines: the course's own language, not yet recorded by people. */ machine: boolean };

/** Whether a machine voice may read this course's lines (`voice/read-aloud.ts`). Never a dialect. */
export const machineMayRead = (pack: Pick<VarietyPack, "speech" | "capabilities" | "bridges">): boolean => courseVoice(pack).reads === "target";

/**
 * Whether a sector's listening check can be heard: BOTH sets fully recorded,
 * because a «before» that cannot be followed by its «after» measures nothing.
 * `mayRead`: a machine reads both sets while people have not recorded them.
 */
export async function listeningStatus(run: Run, course: CourseId, forms: ListeningForms, mayRead: boolean): Promise<ListeningStatus> {
  const all = [...forms.A, ...forms.B];
  const voices = await voicesFor(run, course, all);
  const recorded = all.filter((i) => voices.some((v) => v.scene === i.scene && v.line === i.line)).length;
  const people = voicedSet(forms.A, voices).ready && voicedSet(forms.B, voices).ready;
  return { ready: people || mayRead, machine: !people && mayRead, recorded, needed: all.length, size: forms.A.length, voices };
}
