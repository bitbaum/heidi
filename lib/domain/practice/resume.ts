import type { PracticeItem } from "./types.ts";

/**
 * A sitting that was left half way, and the way back into it.
 *
 * The session screen has a close button, and a phone has a back gesture, a
 * lock button and a tram stop. Before this, any of them threw the sitting
 * away: the next visit dealt eight new questions and the three answered ones
 * were simply gone. An app keeps your place. So the sitting is written down
 * after every answer and picked up again when the same sitting is opened.
 *
 * WHAT IS STORED IS IDS, NOT QUESTIONS. The questions come from the pack and
 * from the learner's own words, both of which are already on the page; storing
 * copies would be a second, stale source for the same thing. A restore that
 * cannot find every id — the pack changed, a kept word was deleted — is not a
 * restore, and a fresh sitting starts instead of a shorter one pretending to
 * be the same.
 *
 * "THE SAME SITTING" is the `key`: mode and scope, as the session page puts
 * them together. Half a sitting on the article system does not resume inside
 * a sitting on one scene.
 */

export type Outcome = "right" | "wrong" | "skipped";

export type SavedSession = {
  key: string;
  ids: string[];
  at: number;
  outcomes: { id: string; outcome: Outcome }[];
  savedAt: string;
  /**
   * Why the questions are here (`session.ts`, `Plan`): which were new, which
   * came from next to the scope, and how many new ones the scope had left. So
   * a sitting picked up again can still say what was new at its end. Absent
   * on a record written before plans existed — the sitting resumes all the
   * same, and simply names nothing as new.
   */
  plan?: SittingPlan;
};

export type SittingPlan = {
  fresh: string[];
  beyond: string[];
  left: number;
  /** A «Nail it» drill's subjects, as the first question of each (`nail.ts`). Absent for a round. */
  nail?: string[];
  /** Of a drill: how many subjects of the scope were not known yet when it began (more than `nail` when capped). */
  unknown?: number;
  /** Of a drill: a fresh mix (`nail.ts`), each question asked once. */
  once?: boolean;
};

export const NO_PLAN: SittingPlan = { fresh: [], beyond: [], left: 0 };

function decodePlan(value: unknown): SittingPlan | undefined {
  if (!value || typeof value !== "object") return undefined;
  const { fresh, beyond, left, nail, unknown, once } = value as Record<string, unknown>;
  const ids = (list: unknown) =>
    Array.isArray(list) && list.length <= MAX_ITEMS && list.every((id) => typeof id === "string") ? (list as string[]) : null;
  const a = ids(fresh);
  const b = ids(beyond);
  if (!a || !b || typeof left !== "number" || !Number.isInteger(left) || left < 0) return undefined;
  const drill = nail === undefined ? undefined : ids(nail);
  if (drill === null) return undefined;
  const open = typeof unknown === "number" && Number.isInteger(unknown) && unknown >= 0 ? unknown : undefined;
  return { fresh: a, beyond: b, left, ...(drill ? { nail: drill } : {}), ...(drill && open !== undefined ? { unknown: open } : {}), ...(drill && once === true ? { once: true } : {}) };
}

/** A sitting older than this is yesterday's, and starts fresh. */
export const RESUME_WITHIN_MS = 12 * 60 * 60 * 1000;

/**
 * Enough for a card run and its requeues, and for a «Nail it» drill: thirty
 * subjects, each asked at least twice, and the misses (`nail.ts`). Anything
 * longer is not ours.
 */
const MAX_ITEMS = 240;

const OUTCOMES: readonly string[] = ["right", "wrong", "skipped"];

export function decodeSaved(raw: string): SavedSession | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object") return null;
  const { key, ids, at, outcomes, savedAt, plan: rawPlan } = value as Record<string, unknown>;
  if (typeof key !== "string" || typeof savedAt !== "string" || Number.isNaN(Date.parse(savedAt))) return null;
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_ITEMS) return null;
  if (!ids.every((id) => typeof id === "string")) return null;
  if (typeof at !== "number" || !Number.isInteger(at) || at < 0 || at > ids.length) return null;
  if (!Array.isArray(outcomes) || outcomes.length > MAX_ITEMS) return null;
  const clean: SavedSession["outcomes"] = [];
  for (const o of outcomes) {
    if (!o || typeof o !== "object") return null;
    const { id, outcome } = o as Record<string, unknown>;
    if (typeof id !== "string" || typeof outcome !== "string" || !OUTCOMES.includes(outcome)) return null;
    clean.push({ id, outcome: outcome as Outcome });
  }
  const plan = decodePlan(rawPlan);
  return { key, ids: ids as string[], at, outcomes: clean, savedAt, ...(plan ? { plan } : {}) };
}

/**
 * The sitting to continue, or null for a fresh one.
 *
 * A finished sitting (`at` at the end) does not resume: reopening the screen
 * after the summary means "again", not "show me the summary once more".
 */
/**
 * WHY A SAVED SITTING WAS NOT PICKED UP (L05: «a stale session opens a fresh
 * practice route with understandable wording»). Null when there was nothing
 * of THIS sitting to pick up (none saved, another sitting's, already
 * finished) or when it can be restored: then nothing needs saying.
 *
 *   stale    left more than `RESUME_WITHIN_MS` ago
 *   changed  a question it held is no longer in the course (the pack changed)
 */
export type FreshReason = "stale" | "changed";

export function restoreMiss(saved: SavedSession | null, key: string, pool: readonly PracticeItem[], now: Date): FreshReason | null {
  if (!saved || saved.key !== key || saved.at >= saved.ids.length) return null;
  if (now.getTime() - Date.parse(saved.savedAt) > RESUME_WITHIN_MS) return "stale";
  const ids = new Set(pool.map((item) => item.id));
  return saved.ids.every((id) => ids.has(id)) ? null : "changed";
}

export function restore(
  saved: SavedSession | null,
  key: string,
  pool: readonly PracticeItem[],
  now: Date,
): { session: PracticeItem[]; at: number; outcomes: SavedSession["outcomes"]; plan: SittingPlan } | null {
  if (!saved || saved.key !== key) return null;
  if (now.getTime() - Date.parse(saved.savedAt) > RESUME_WITHIN_MS) return null;
  if (saved.at >= saved.ids.length) return null;
  const byId = new Map(pool.map((item) => [item.id, item]));
  const session: PracticeItem[] = [];
  for (const id of saved.ids) {
    const item = byId.get(id);
    if (!item) return null;
    session.push(item);
  }
  return { session, at: saved.at, outcomes: saved.outcomes, plan: saved.plan ?? NO_PLAN };
}
