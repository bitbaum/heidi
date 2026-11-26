import type { SceneReviewState } from "../../situations/lines.ts";
import type { Register, Role } from "../../situations/pack.ts";
import { meaningOf, shownMeaning, DEFAULT_BRIDGE_LEVEL, type BridgeLevel, type Glossary, type ShownMeaning } from "../meaning/meaning.ts";
import type { Memory } from "../practice/memory.ts";
import { lineKey, type LearnerModel } from "../practice/model.ts";
import type { BuildItem, PracticeItem } from "../practice/types.ts";
import type { SpeakingTask } from "../speaking/tasks.ts";
import type { NextSituation } from "./next.ts";
import type { SituationProgress } from "./progress.ts";
import type { FollowItem, ReadOnlyReason, RunScene } from "./scene.ts";

/**
 * The guided run of ONE situation: about five minutes, in the order the
 * moment unfolds, recognition first.
 *
 *   brief     what this is, how many lines, how long
 *   follow    each heard line alone, one "what is meant?", then the German
 *   your turn up to two lines to build from their words, then to say aloud
 *   replay    the whole exchange once more, without the German
 *   ending    how much you followed, what to look at again, what is next
 *
 * WHY NOT A SITTING. A sitting on a scene draws eight questions, balanced by
 * kind and by what is due — the right machine for keeping forty things alive,
 * and the wrong one for meeting a situation: the handover came out as line 14,
 * then a typing task, then line 3. A situation has an order and the order is
 * content (`Situation.phrases`). This walks it.
 *
 * RECOGNITION FIRST, AND NOTHING TYPED. §1: understanding comes before
 * speaking. Every heard line is met as a line to follow. Production is two
 * lines at most, built from the line's own words — which this product can
 * mark — and then said aloud to the speaking screen's own task, which listens
 * for the meaning and never scores pronunciation.
 *
 * THE SAME LEDGER. A step that asks something carries the practice item it
 * asks (`ledgerItem`); the screen records the answer with `recordAnswer`,
 * exactly as practice does. So a run feeds the learner model, and progress
 * (`progress.ts`) is read from that model. The run itself stores only where
 * the learner is in it (`StoredRun`).
 *
 * DETERMINISTIC AND RESUMABLE. `planRun` is a function of the scene, the
 * learner's state and a seed. A stored run keeps its step ids, and
 * `resumeRun` rebuilds the same plan from them — not by planning again, since
 * the learner's state has moved on with every answer since.
 *
 * NO AUDIO IS ASSUMED. There is no voice for this variety; a step is text.
 */

export type LearnerState = {
  model: LearnerModel;
  memory: Memory;
  now: Date;
  /** Which of a line's questions is asked. Defaults to `runSeed`: a new draw each time the scene has been asked more. */
  seed?: string;
  /** How good the learner said their German is: decides what `reveal.shown` holds. */
  bridge?: BridgeLevel;
  /** The glosses of the learner's own language for this course, when it has them. */
  glossary?: Glossary | null;
};

/** What is shown once a heard line has been answered: the German, and the same in the learner's language. */
export type Reveal = {
  german: string;
  /** The line in the learner's meaning language, when the gloss set has it. */
  gloss?: string;
  /** German, gloss or both, by how good the learner's German is (`shownMeaning`). */
  shown: ShownMeaning;
  /** One Zurich word of the line and what it means, when the question carries one. */
  listen?: { word: string; means: string };
};

export type FollowStep = {
  kind: "follow";
  id: string;
  line: number;
  beat: number;
  /** The Zurich line, alone. */
  said: string;
  speaker: Role;
  register?: Register;
  /** The one question about it; null when the line is only read. */
  question: FollowItem | null;
  /** Why there is no question, when there is none. */
  readOnly?: ReadOnlyReason;
  reveal: Reveal;
};

export type BuildStep = {
  kind: "build";
  id: string;
  line: number;
  beat: number;
  item: BuildItem;
  /** The heard line this one replies to, when a reply question pairs them. */
  after?: { line: number; said: string };
};

export type SpeakStep = {
  kind: "speak";
  id: string;
  line: number;
  /** The speaking screen's own task for this line. */
  task: SpeakingTask;
  /** The scene the speaking rotation is held to: `tasksFrom(scenes, scene)`. */
  scene: string;
};

export type ReplayStep = {
  kind: "replay";
  id: string;
  /**
   * Every line of the scene in order, without the German.
   *
   * `met` says whether this run showed the line before the replay. It is false
   * for the learner's own lines beyond the two they built: in a scene that is
   * mostly things to say (the morning care is twelve of twenty) those are met
   * here for the first time, and a screen may want to let them be opened.
   */
  lines: { index: number; target: string; speaker: Role; beat: number; met: boolean }[];
};

export type RunStep = FollowStep | BuildStep | SpeakStep | ReplayStep;

/** What the run could not offer for this scene, and so does not claim. */
export type Shortfall =
  | { kind: "read-only"; lines: number[] }
  | { kind: "build"; have: number; want: number }
  | { kind: "speak"; have: number; want: number };

export type RunBrief = {
  /** The scene id: its title and its one sentence are the dictionaries' (`situations.scenes`). */
  scene: string;
  lines: number;
  hear: number;
  say: number;
  /** Heard lines the run asks about. */
  askable: number;
  minutes: number;
  /** Whether a speaker of the variety has read the scene. The screen prints it. */
  review: SceneReviewState;
};

export type RunPlan = {
  scene: string;
  seed: string;
  brief: RunBrief;
  steps: RunStep[];
  /** Empty for a full run. */
  shortfall: Shortfall[];
};

/** How many lines the learner builds and says. Two: the run is about following. */
export const TURN_LINES = 2;

/** What each kind of step is taken to cost, in seconds. An estimate, said as "about". */
export const STEP_SECONDS = { follow: 12, read: 5, build: 25, speak: 30, replayLine: 2 } as const;

function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** The default seed: the scene, and how often it has been asked about — so it moves on as the learner does. */
export function runSeed(scene: Pick<RunScene, "id">, model: LearnerModel): string {
  return `${scene.id}:${model.scenes[scene.id]?.asked ?? 0}`;
}

const READ = "-";

const followId = (line: number, item: FollowItem | null) => `follow:${line}:${item ? item.id : READ}`;
const buildId = (line: number) => `build:${line}`;
const speakId = (line: number) => `speak:${line}`;
const REPLAY_ID = "replay";

function lineOfItem(item: PracticeItem): number {
  return item.source.kind === "situation" && item.source.line !== undefined ? item.source.line : -1;
}

/**
 * The step ids of a run, in order. This is the whole of the planning; the
 * steps themselves are looked up from the ids (`stepOf`), which is what makes
 * a stored run rebuildable.
 */
function chooseSteps(scene: RunScene, learner: LearnerState, seed: string): string[] {
  const ids: string[] = [];
  const asked = (line: number) => learner.model.lines[lineKey(scene.id, line)]?.asked ?? 0;

  // Follow: every heard line, in the order it is said.
  for (const line of scene.lines) {
    if (line.direction !== "hear") continue;
    const items = scene.follow.find((f) => f.line === line.index)?.items ?? [];
    if (items.length === 0) {
      ids.push(followId(line.index, null));
      continue;
    }
    // A line met for the first time gets its authored question when it has
    // one: four meanings to choose from says more than right-or-not.
    const authored = items.filter((item) => item.kind !== "verify");
    const from = asked(line.index) === 0 && authored.length > 0 ? authored : items;
    ids.push(followId(line.index, from[hash(`${seed}:${line.index}`) % from.length]!));
  }

  // Your turn: the lines least asked so far, said in the order they come.
  const least = (lines: readonly number[]) =>
    [...lines].sort((a, b) => asked(a) - asked(b) || a - b).slice(0, TURN_LINES).sort((a, b) => a - b);
  const built = least(scene.build.map(lineOfItem));
  const sayable = scene.speak.map((task) => Number(task.id.slice(task.id.lastIndexOf(":") + 1)));
  const spoken = [...built.filter((line) => sayable.includes(line))];
  for (const line of least(sayable.filter((l) => !spoken.includes(l)))) {
    if (spoken.length < TURN_LINES) spoken.push(line);
  }
  for (const line of built) ids.push(buildId(line));
  for (const line of spoken.sort((a, b) => a - b)) ids.push(speakId(line));

  ids.push(REPLAY_ID);
  return ids;
}

function revealOf(scene: RunScene, line: number, question: FollowItem | null, learner: Pick<LearnerState, "bridge" | "glossary">): Reveal {
  const german = scene.lines[line]!.bridge;
  const meaning = meaningOf(german, learner.glossary);
  const listen = question && question.kind !== "verify" ? question.listen : undefined;
  return {
    german,
    ...(meaning.gloss ? { gloss: meaning.gloss } : {}),
    shown: shownMeaning(meaning, learner.bridge ?? DEFAULT_BRIDGE_LEVEL),
    ...(listen ? { listen } : {}),
  };
}

/** One step from its id, or undefined when the scene no longer has what the id names. */
function stepOf(
  scene: RunScene,
  id: string,
  learner: Pick<LearnerState, "bridge" | "glossary">,
  all: readonly string[] = [],
): RunStep | undefined {
  if (id === REPLAY_ID) {
    const met = new Set(all.filter((other) => other !== REPLAY_ID).map((other) => Number(other.split(":")[1])));
    return {
      kind: "replay",
      id,
      lines: scene.lines.map((line) => ({
        index: line.index,
        target: line.target,
        speaker: line.speaker,
        beat: line.beat,
        met: met.has(line.index),
      })),
    };
  }
  const [kind, at, ...rest] = id.split(":");
  const line = scene.lines[Number(at)];
  if (!line || String(line.index) !== at) return undefined;

  if (kind === "follow") {
    if (line.direction !== "hear") return undefined;
    const itemId = rest.join(":");
    const items = scene.follow.find((f) => f.line === line.index)?.items ?? [];
    const question = itemId === READ ? null : items.find((item) => item.id === itemId);
    if (question === undefined) return undefined;
    const readOnly = question === null ? scene.readOnly.find((r) => r.line === line.index)?.why : undefined;
    return {
      kind: "follow",
      id,
      line: line.index,
      beat: line.beat,
      said: line.target,
      speaker: line.speaker,
      ...(line.register ? { register: line.register } : {}),
      question,
      ...(readOnly ? { readOnly } : {}),
      reveal: revealOf(scene, line.index, question, learner),
    };
  }
  if (kind === "build" && rest.length === 0) {
    const item = scene.build.find((b) => lineOfItem(b) === line.index);
    if (!item) return undefined;
    const heard = line.answers !== undefined ? scene.lines[line.answers] : undefined;
    return {
      kind: "build",
      id,
      line: line.index,
      beat: line.beat,
      item,
      ...(heard ? { after: { line: heard.index, said: heard.target } } : {}),
    };
  }
  if (kind === "speak" && rest.length === 0) {
    const task = scene.speak.find((t) => t.id === `${scene.id}:${line.index}`);
    return task ? { kind: "speak", id, line: line.index, task, scene: scene.id } : undefined;
  }
  return undefined;
}

function secondsOf(steps: readonly RunStep[]): number {
  let total = 0;
  for (const step of steps) {
    if (step.kind === "follow") total += step.question ? STEP_SECONDS.follow : STEP_SECONDS.read;
    else if (step.kind === "build") total += STEP_SECONDS.build;
    else if (step.kind === "speak") total += STEP_SECONDS.speak;
    else total += step.lines.length * STEP_SECONDS.replayLine;
  }
  return total;
}

function planOf(scene: RunScene, seed: string, steps: RunStep[]): RunPlan {
  const follow = steps.filter((s): s is FollowStep => s.kind === "follow");
  const readOnly = follow.filter((s) => s.question === null).map((s) => s.line);
  const builds = steps.filter((s) => s.kind === "build").length;
  const speaks = steps.filter((s) => s.kind === "speak").length;
  const hear = scene.lines.filter((line) => line.direction === "hear").length;
  return {
    scene: scene.id,
    seed,
    brief: {
      scene: scene.id,
      lines: scene.lines.length,
      hear,
      say: scene.lines.length - hear,
      askable: follow.length - readOnly.length,
      minutes: Math.max(1, Math.round(secondsOf(steps) / 60)),
      review: scene.review,
    },
    steps,
    shortfall: [
      ...(readOnly.length > 0 ? [{ kind: "read-only" as const, lines: readOnly }] : []),
      ...(builds < TURN_LINES ? [{ kind: "build" as const, have: builds, want: TURN_LINES }] : []),
      ...(speaks < TURN_LINES ? [{ kind: "speak" as const, have: speaks, want: TURN_LINES }] : []),
    ],
  };
}

/** The guided run of one situation for this learner. The same inputs give the same run. */
export function planRun(scene: RunScene, learner: LearnerState): RunPlan {
  const seed = learner.seed ?? runSeed(scene, learner.model);
  const ids = chooseSteps(scene, learner, seed);
  const steps = ids.map((id) => stepOf(scene, id, learner, ids)!);
  return planOf(scene, seed, steps);
}

/** Whether a run offers everything a run can: every heard line asked, two lines built, two said. */
export function fullRun(plan: RunPlan): boolean {
  return plan.shortfall.length === 0;
}

/**
 * The practice item a step asks, for `recordAnswer` — or null for a step that
 * asks nothing the ledger keeps: a line only read, a line said aloud (the
 * speaking screen keeps its own takes) and the replay.
 */
export function ledgerItem(step: RunStep): PracticeItem | null {
  if (step.kind === "follow") return step.question;
  if (step.kind === "build") return step.item;
  return null;
}

/**
 * How a step ended. `done` is for the steps with nothing to get right — a line
 * read, a line said, the replay watched. Nothing here marks pronunciation.
 */
export type RunOutcome = "right" | "wrong" | "skipped" | "done";

export const RUN_OUTCOMES: readonly RunOutcome[] = ["right", "wrong", "skipped", "done"];

/** The outcomes a step can have: a question is right, wrong or skipped; the rest are done or skipped. */
export function outcomesFor(step: RunStep): readonly RunOutcome[] {
  return ledgerItem(step) ? ["right", "wrong", "skipped"] : ["done", "skipped"];
}

/**
 * A run in progress, as the browser keeps it: which steps, how far, what was
 * answered. The answers themselves are in the learner model; this is only the
 * place in the run, so that closing the screen does not lose it.
 */
export type StoredRun = {
  scene: string;
  seed: string;
  /** The step ids, in order. The run is rebuilt from these. */
  steps: string[];
  /** The index of the step the learner is on; `steps.length` when the run is over. */
  at: number;
  answers: { step: string; outcome: RunOutcome }[];
  startedAt: string;
  savedAt: string;
};

/** A run left unfinished is offered again for this long — the sitting's own rule (`resume.ts`). */
export const RUN_RESUME_WITHIN_MS = 12 * 60 * 60 * 1000;

/** Far above any real scene; a guard against a crafted record. */
const MAX_STEPS = 200;

export function beginRun(plan: RunPlan, now: Date): StoredRun {
  const at = now.toISOString();
  return { scene: plan.scene, seed: plan.seed, steps: plan.steps.map((s) => s.id), at: 0, answers: [], startedAt: at, savedAt: at };
}

/** The current step answered, and the run moved on by one. A finished run is returned as it is. */
export function answerRun(run: StoredRun, outcome: RunOutcome, now: Date): StoredRun {
  const step = run.steps[run.at];
  if (step === undefined) return run;
  return { ...run, at: run.at + 1, answers: [...run.answers, { step, outcome }], savedAt: now.toISOString() };
}

export function runOver(run: Pick<StoredRun, "at" | "steps">): boolean {
  return run.at >= run.steps.length;
}

export function decodeRun(raw: string): StoredRun | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const { scene, seed, steps, at, answers, startedAt, savedAt } = value as Record<string, unknown>;
  const iso = (v: unknown): v is string => typeof v === "string" && !Number.isNaN(Date.parse(v));
  if (typeof scene !== "string" || !scene || typeof seed !== "string" || !iso(startedAt) || !iso(savedAt)) return null;
  if (!Array.isArray(steps) || steps.length === 0 || steps.length > MAX_STEPS) return null;
  if (!steps.every((id): id is string => typeof id === "string" && id.length > 0)) return null;
  if (new Set(steps).size !== steps.length) return null;
  if (typeof at !== "number" || !Number.isInteger(at) || at < 0 || at > steps.length) return null;
  if (!Array.isArray(answers) || answers.length !== at) return null;
  const clean: StoredRun["answers"] = [];
  for (const [i, answer] of answers.entries()) {
    if (!answer || typeof answer !== "object") return null;
    const { step, outcome } = answer as Record<string, unknown>;
    if (step !== steps[i] || !(RUN_OUTCOMES as readonly unknown[]).includes(outcome)) return null;
    clean.push({ step, outcome: outcome as RunOutcome });
  }
  return { scene, seed, steps, at, answers: clean, startedAt, savedAt };
}

/**
 * The plan a stored run was on, rebuilt from its step ids.
 *
 * Null when the record is of another scene, or names a step the scene no
 * longer has (a question that was removed since) — then there is no honest
 * way to continue it and the caller plans a new run.
 */
export function planOfRun(scene: RunScene, run: StoredRun, learner: Pick<LearnerState, "bridge" | "glossary"> = {}): RunPlan | null {
  if (run.scene !== scene.id) return null;
  const steps: RunStep[] = [];
  for (const id of run.steps) {
    const step = stepOf(scene, id, learner, run.steps);
    if (!step) return null;
    steps.push(step);
  }
  return planOf(scene, run.seed, steps);
}

/**
 * A run to pick up again: the same plan, at the step it was left on.
 *
 * Null when there is nothing to resume — no record, another scene, a finished
 * run, one left more than twelve hours ago, or one that cannot be rebuilt.
 */
export function resumeRun(
  scene: RunScene,
  stored: StoredRun | null,
  learner: Pick<LearnerState, "bridge" | "glossary" | "now">,
): { plan: RunPlan; run: StoredRun } | null {
  if (!stored || stored.scene !== scene.id || runOver(stored)) return null;
  if (learner.now.getTime() - Date.parse(stored.savedAt) > RUN_RESUME_WITHIN_MS) return null;
  const plan = planOfRun(scene, stored, learner);
  return plan ? { plan, run: stored } : null;
}

/** The run to show: the one left unfinished, or a new one. */
export function openRun(scene: RunScene, stored: StoredRun | null, learner: LearnerState): { plan: RunPlan; run: StoredRun; resumed: boolean } {
  const back = resumeRun(scene, stored, learner);
  if (back) return { ...back, resumed: true };
  const plan = planRun(scene, learner);
  return { plan, run: beginRun(plan, learner.now), resumed: false };
}

const DAY_MS = 86_400_000;

/** What the last screen of a run says. */
export type RunEnding = {
  scene: string;
  /** x of «x von y gefolgt», for THIS run: heard lines whose question was answered right. */
  followed: number;
  /** y: heard lines this run asked about. Lines only read are not counted either way. */
  of: number;
  /** The lines missed or skipped, in order, with their German: worth another look. */
  revisit: { line: number; said: string; german: string }[];
  /** Lines built from their words: how many came out right, of how many. */
  built: { right: number; of: number };
  /** Lines said aloud. A count, never a mark. */
  spoken: number;
  /** The situation as a whole after this run, from the learner model. */
  progress: SituationProgress;
  /** The one situation to go to next, with its reason; null when there is none left. */
  next: NextSituation | null;
  /** When the first of these lines comes due again; null when nothing was recorded. */
  comeBack: { at: number; days: number } | null;
};

/**
 * The ending of a run.
 *
 * `after` is the learner's state once the run's answers are recorded: the
 * scene's progress, the next situation, and the memory that now holds the due
 * dates. The run only reports them — it decides nothing about the learner.
 */
export function endRun(
  plan: RunPlan,
  run: Pick<StoredRun, "answers">,
  after: { progress: SituationProgress; next: NextSituation | null; memory: Memory; now: Date },
): RunEnding {
  const outcome = new Map(run.answers.map((a) => [a.step, a.outcome]));
  const asked = plan.steps.filter((s): s is FollowStep => s.kind === "follow" && s.question !== null);
  const builds = plan.steps.filter((s): s is BuildStep => s.kind === "build");
  const at = after.now.getTime();

  let soonest: number | null = null;
  for (const step of plan.steps) {
    const item = ledgerItem(step);
    const due = item && outcome.has(step.id) ? after.memory[item.id]?.due : undefined;
    if (due !== undefined && due > at && (soonest === null || due < soonest)) soonest = due;
  }

  return {
    scene: plan.scene,
    followed: asked.filter((s) => outcome.get(s.id) === "right").length,
    of: asked.length,
    revisit: asked
      .filter((s) => outcome.has(s.id) && outcome.get(s.id) !== "right")
      .map((s) => ({ line: s.line, said: s.said, german: s.reveal.german })),
    built: { right: builds.filter((s) => outcome.get(s.id) === "right").length, of: builds.length },
    spoken: plan.steps.filter((s) => s.kind === "speak" && outcome.get(s.id) === "done").length,
    progress: after.progress,
    next: after.next,
    comeBack: soonest === null ? null : { at: soonest, days: Math.max(1, Math.round((soonest - at) / DAY_MS)) },
  };
}
