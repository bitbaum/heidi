import type { Run } from "../../db/run.ts";

/**
 * Where a person who was sent the review link should start, and how long it
 * has really taken others.
 *
 * WHY. The link used to open a list of every situation: a decision before the
 * first tap, for somebody who owes us nothing. Now the page offers one
 * situation, says how many sentences it has, and, once enough people have
 * answered, how long that many took them. The time is MEASURED from the
 * answers, never written down: the old copy promised "about ten minutes",
 * which nobody had measured.
 */

/** Two answers further apart than this were not one sitting. */
export const SITTING_GAP_SECONDS = 300;
/** Fewer gaps than this and the page says no time at all. */
export const MIN_GAPS = 30;

export type Answer = { reader: string; scene: string; at: Date };

/**
 * Median seconds between one answer and the next by the same reader in the
 * same scene, within one sitting. Null while there are too few to say.
 */
export function secondsPerLine(answers: readonly Answer[]): { seconds: number; gaps: number } | null {
  const runs = new Map<string, number[]>();
  for (const a of answers) {
    const key = `${a.reader}\u0000${a.scene}`;
    const list = runs.get(key) ?? [];
    list.push(a.at.getTime());
    runs.set(key, list);
  }
  const gaps: number[] = [];
  for (const times of runs.values()) {
    times.sort((x, y) => x - y);
    for (let i = 1; i < times.length; i++) {
      const gap = (times[i]! - times[i - 1]!) / 1000;
      if (gap > 0 && gap <= SITTING_GAP_SECONDS) gaps.push(gap);
    }
  }
  if (gaps.length < MIN_GAPS) return null;
  gaps.sort((x, y) => x - y);
  const mid = Math.floor(gaps.length / 2);
  const median = gaps.length % 2 ? gaps[mid]! : (gaps[mid - 1]! + gaps[mid]!) / 2;
  return { seconds: median, gaps: gaps.length };
}

/** Whole minutes for `lines` sentences at that pace, never less than one. */
export function minutesFor(lines: number, secondsEach: number): number {
  return Math.max(1, Math.round((lines * secondsEach) / 60));
}

export type Candidate = { id: string; lines: number };

/**
 * The scene to offer first: the one whose lines have been answered least
 * (counted as answered lines over its lines), in the given order on a tie,
 * so care, listed first, is where a fresh reviewer lands.
 */
export function startScene(scenes: readonly Candidate[], answeredLines: ReadonlyMap<string, number>): Candidate | undefined {
  let best: Candidate | undefined;
  let bestShare = Infinity;
  for (const scene of scenes) {
    if (scene.lines === 0) continue;
    const share = (answeredLines.get(scene.id) ?? 0) / scene.lines;
    if (share < bestShare) {
      best = scene;
      bestShare = share;
    }
  }
  return best;
}

/** What the database knows: answered lines per scene, and every answer's time. */
export async function reviewActivity(run: Run): Promise<{ answeredLines: Map<string, number>; answers: Answer[] }> {
  const rows = await run(`select reader, scene, line, updated_at from line_reviews`, []);
  const lines = new Map<string, Set<number>>();
  const answers: Answer[] = [];
  for (const r of rows) {
    const scene = String(r.scene);
    const set = lines.get(scene) ?? new Set<number>();
    set.add(Number(r.line));
    lines.set(scene, set);
    answers.push({ reader: String(r.reader), scene, at: new Date(String(r.updated_at)) });
  }
  return { answeredLines: new Map([...lines].map(([scene, set]) => [scene, set.size])), answers };
}
