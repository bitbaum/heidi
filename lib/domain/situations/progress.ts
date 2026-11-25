import type { Reason } from "../../situations/pack.ts";
import type { Memory } from "../practice/memory.ts";
import { lineKey, type LearnerModel, type Trace } from "../practice/model.ts";
import { LINE_MISS_RATE } from "../practice/situation-strength.ts";
import type { SceneOutline } from "./scene.ts";

/**
 * How far a learner is in one situation, from the first answer on.
 *
 * WHY THIS EXISTS BESIDE `situation-strength.ts`. That module answers "does
 * this situation HOLD" and is deliberately slow to say yes: a line counts
 * after two askings. Read as "where am I", the same rule made a learner who
 * had just gone through the whole handover read «Noch nicht begonnen» — true
 * of the claim, false of the afternoon. This module answers the earlier
 * question: which lines have you followed at all.
 *
 * ONE LEDGER, NOT TWO. Nothing here is stored. It reads the learner model's
 * per-line traces — the ones `observe` writes for every answer, whether it
 * was given in practice, in a test's review or in a guided run — and the
 * memory's due dates. A second record of "runs completed" would disagree with
 * the first the day somebody practised a scene without running it.
 *
 * NOT A SCORE (§8). "Followed 9 of 12" counts LINES of a situation, names the
 * three that are left, and is never a percentage of the person.
 */

export type SituationState =
  /** Nothing of the scene has been asked. */
  | "new"
  /** Something has been asked; not every askable line is followed. */
  | "started"
  /** Every askable heard line was followed, and none is due again. */
  | "followed"
  /** Every askable heard line was followed, and at least one is due again today. */
  | "due";

export const SITUATION_STATES: readonly SituationState[] = ["new", "started", "followed", "due"];

export type SituationProgress = {
  scene: string;
  domain: string;
  reasons: readonly Reason[];
  state: SituationState;
  /** x of «x von y gefolgt»: askable heard lines whose answers hold so far. */
  followed: number;
  /** y: the heard lines a question exists for. Read-only lines are not in it. */
  total: number;
  /** Askable lines asked at least once, followed or not. */
  met: number;
  /** Lines asked and missed, in the order they are said: worth another look. */
  revisit: number[];
  /** Askable lines not yet asked. */
  open: number[];
  /** Followed lines whose question has come due again. */
  due: number;
  /** When the next question of this scene falls due, in ms; null when none is scheduled ahead. */
  dueAt: number | null;
};

/**
 * Whether a line has been followed: asked at least once, and missed no more
 * than one time in three — the rate `situation-strength.ts` holds a line to,
 * without its wait for a second asking.
 */
export function followedLine(trace: Trace | undefined): boolean {
  return Boolean(trace && trace.asked >= 1 && trace.missed / trace.asked <= LINE_MISS_RATE);
}

export type Ledger = { model: LearnerModel; memory: Memory };

export function situationProgress(scene: SceneOutline, ledger: Ledger, now: Date): SituationProgress {
  const at = now.getTime();
  const revisit: number[] = [];
  const open: number[] = [];
  let followed = 0;
  let due = 0;
  let dueAt: number | null = null;

  for (const { line, ids } of scene.askable) {
    const trace = ledger.model.lines[lineKey(scene.id, line)];
    const dues = ids.map((id) => ledger.memory[id]?.due).filter((when): when is number => when !== undefined);
    for (const when of dues) if (when > at && (dueAt === null || when < dueAt)) dueAt = when;

    if (!trace || trace.asked === 0) open.push(line);
    else if (followedLine(trace)) {
      followed += 1;
      if (dues.some((when) => when <= at)) due += 1;
    } else revisit.push(line);
  }

  const total = scene.askable.length;
  const met = total - open.length;
  const touched = met > 0 || (ledger.model.scenes[scene.id]?.asked ?? 0) > 0;
  const state: SituationState =
    total > 0 && followed === total ? (due > 0 ? "due" : "followed") : touched ? "started" : "new";

  return { scene: scene.id, domain: scene.domain, reasons: scene.reasons, state, followed, total, met, revisit, open, due, dueAt };
}

/** Every scene's progress, in the order given. */
export function progressAcross(scenes: readonly SceneOutline[], ledger: Ledger, now: Date): SituationProgress[] {
  return scenes.map((scene) => situationProgress(scene, ledger, now));
}
