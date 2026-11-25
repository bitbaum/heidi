/**
 * What a learner is asked to say.
 *
 * A task is a MEANING to get across, not a sentence to repeat. It is shown in
 * the bridge — «Sag: …» — because a learner who reads the target sentence and
 * reads it out has practised reading. The pack's own target line is kept on
 * the task as the model line, shown only after the attempt.
 *
 * WHERE THEY COME FROM: the `say` phrases of the situation packs, which are
 * exactly the lines somebody decided are worth being able to produce. No new
 * content is written here, and nothing is generated.
 *
 * `points` are what the meaning check is held to: the things the line says,
 * one per clause. A verdict may only name points from this list
 * (`meaning.ts`), so the model cannot invent a requirement the task never
 * had. The free task has none — there is nothing to compare free talk with,
 * and the screen does not pretend otherwise.
 *
 * Structural types on purpose: the page passes the projected scenes
 * (`lib/situations/display.ts`), the tests pass two lines.
 */
export type TaskScene = {
  id: string;
  phrases: readonly { target: string; bridge: string; direction: "hear" | "say" }[];
};

export type SpeakingTask = {
  /** Stable for a pack: the scene and the phrase's place in it. */
  id: string;
  kind: "say" | "free";
  /** The meaning, in the bridge. Empty for the free task. */
  meaning: string;
  /** The pack's line in the target, shown after the attempt. */
  model: string;
  /** What the line says, one per clause; empty for the free task. */
  points: string[];
  /** The scene it comes from. */
  scene: string | null;
};

export const FREE_TASK_ID = "free";

export const FREE_TASK: SpeakingTask = { id: FREE_TASK_ID, kind: "free", meaning: "", model: "", points: [], scene: null };

/** A clause boundary: sentence marks, semicolons, a dash between spaces, a comma. */
const CLAUSE = /[.!?;]+|\s[–—-]\s|,\s/u;

/** The things a line says. A two-word tail ("…, bitte.") stays with what came before. */
export function pointsOf(meaning: string): string[] {
  const parts = meaning.split(CLAUSE).map((p) => p.trim()).filter(Boolean);
  const points: string[] = [];
  for (const part of parts) {
    if (points.length > 0 && part.split(/\s+/).length < 3) points[points.length - 1] = `${points[points.length - 1]}, ${part}`;
    else points.push(part);
  }
  return points;
}

/** Every `say` line of every scene, as a task, in the packs' own order. */
export function sayTasks(scenes: readonly TaskScene[]): SpeakingTask[] {
  return scenes.flatMap((scene) =>
    scene.phrases.flatMap((phrase, index) => {
      if (phrase.direction !== "say" || !phrase.bridge.trim() || !phrase.target.trim()) return [];
      return [{ id: `${scene.id}:${index}`, kind: "say" as const, meaning: phrase.bridge.trim(), model: phrase.target.trim(), points: pointsOf(phrase.bridge), scene: scene.id }];
    }),
  );
}

/**
 * The tasks on offer: the free one first, then the packs'.
 *
 * With a `scene`, only that scene's lines. `nextTask` always could keep to
 * one scene, but only if every caller remembered to say which on every call —
 * and the one screen that calls it never did, so a learner who came from the
 * handover was next asked for a line from the till. A list that holds one
 * scene cannot rotate out of it, whoever calls `nextTask` and however.
 */
export function tasksFrom(scenes: readonly TaskScene[], scene?: string | null): SpeakingTask[] {
  return [FREE_TASK, ...sayTasks(scene ? scenes.filter((s) => s.id === scene) : scenes)];
}

/** The scene a task belongs to, read from its id; null for the free task or an id that is not a task's. */
export function sceneOfTask(tasks: readonly SpeakingTask[], id: string | null | undefined): string | null {
  return tasks.find((t) => t.id === id)?.scene ?? null;
}

export function taskById(tasks: readonly SpeakingTask[], id: string | null | undefined): SpeakingTask {
  return tasks.find((t) => t.id === id) ?? FREE_TASK;
}

/**
 * The task after this one, round and round; `scene` keeps it within one
 * scene when the learner chose one. The free task leads to the first.
 */
export function nextTask(tasks: readonly SpeakingTask[], current: string, scene?: string | null): SpeakingTask {
  const pool = tasks.filter((t) => t.kind === "say" && (!scene || t.scene === scene));
  if (pool.length === 0) return FREE_TASK;
  const at = pool.findIndex((t) => t.id === current);
  return pool[(at + 1) % pool.length];
}
