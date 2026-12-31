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
  /** How hard it is as a whole (`SceneOutline.level`). */
  level?: 1 | 2 | 3;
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

  return { scene: scene.id, domain: scene.domain, reasons: scene.reasons, state, followed, total, met, revisit, open, due, dueAt, ...(scene.level ? { level: scene.level } : {}) };
}

/** Every scene's progress, in the order given. */
export function progressAcross(scenes: readonly SceneOutline[], ledger: Ledger, now: Date): SituationProgress[] {
  return scenes.map((scene) => situationProgress(scene, ledger, now));
}

/** How far one part of a situation is: the same reading as `situationProgress`, per part. */
export type PartProgress = {
  /** Counted from 0. */
  part: number;
  /** The heard lines of this part a question exists for. */
  askable: number;
  /** Of those, not yet asked. */
  open: number;
  /** Asked and missed, or followed and due again: worth going through once more. */
  again: number;
  /** How often its lines have been asked, all together. */
  asked: number;
};

/**
 * A part counts as gone through once two thirds of its lines have been asked.
 * Not all of them: a question skipped is not recorded (`observe`), and a
 * learner who skipped one line would otherwise be handed the same part for
 * ever.
 */
export const PART_GONE_THROUGH = 2 / 3;

export function partProgress(scene: SceneOutline, ledger: Ledger, now: Date): PartProgress[] {
  const at = now.getTime();
  return scene.parts.map((part, index) => {
    const own = scene.askable.filter(({ line }) => line >= part.from && line <= part.to);
    let open = 0;
    let again = 0;
    let asked = 0;
    for (const { line, ids } of own) {
      const trace = ledger.model.lines[lineKey(scene.id, line)];
      asked += trace?.asked ?? 0;
      if (!trace || trace.asked === 0) open += 1;
      else if (!followedLine(trace) || ids.some((id) => (ledger.memory[id]?.due ?? Infinity) <= at)) again += 1;
    }
    return { part: index, askable: own.length, open, again, asked };
  });
}

/** Whether a part is still ahead of the learner. */
export function partAhead(part: PartProgress): boolean {
  return part.askable > 0 && part.askable - part.open < part.askable * PART_GONE_THROUGH;
}

/**
 * Which part the next run takes.
 *
 * READ FROM THE ONE LEDGER, like everything here: the first part still ahead.
 * When every part has been gone through, a run REVISITS — the part with the
 * most lines missed or due again, and among equals the one asked least, so a
 * situation that holds is heard in turn rather than always from its start.
 */
export function partToRun(scene: SceneOutline, ledger: Ledger, now: Date): number {
  const parts = partProgress(scene, ledger, now);
  const ahead = parts.find(partAhead);
  if (ahead) return ahead.part;
  const byNeed = [...parts].sort((a, b) => b.again + b.open - (a.again + a.open) || a.asked - b.asked || a.part - b.part);
  return byNeed[0]?.part ?? 0;
}

/**
 * The part to go on with once `done` has been run, or null when no part of
 * this situation is still ahead — then the next step is another situation.
 * The one after `done` first: a situation is gone through in its order.
 */
export function partAfter(scene: SceneOutline, ledger: Ledger, now: Date, done: number): number | null {
  const ahead = partProgress(scene, ledger, now).filter((part) => part.part !== done && partAhead(part));
  return (ahead.find((part) => part.part > done) ?? ahead[0])?.part ?? null;
}
