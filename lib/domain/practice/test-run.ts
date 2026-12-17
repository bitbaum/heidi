import { RESUME_WITHIN_MS, type Outcome } from "./resume.ts";
import { permutation, type Random } from "./random.ts";
import type { PracticeItem } from "./types.ts";

/**
 * A test run: which questions it asks, and how it survives a reload.
 *
 * Both used to live in the component. The draw was untestable there, and the
 * run was held only in React state, so a reload, a phone locking or a tab
 * discarded in the background threw away a twenty-question test at question
 * fourteen. The practice sitting has kept its place since `resume.ts`; the
 * test now does the same, by the same rules.
 */

/**
 * The questions, drawn once and never redrawn.
 *
 * SPREAD ACROSS THE KINDS RATHER THAN SAMPLED, because the pool is not
 * balanced: `pick` and `article` between them outnumber `pair` five to one,
 * so twenty items taken off the top would be a vocabulary test wearing a
 * dialect test's name. Round-robin over the kinds gives every kind a fair
 * share and is deterministic, which means a test can be reasoned about and
 * reproduced.
 *
 * The draw itself is in the order given: `forATest` mixes the pool first,
 * so the same pool gives a different test each time it is started.
 */
export function drawTest<T extends { kind: string }>(items: readonly T[], size: number): T[] {
  const total = Math.max(0, Math.min(size, items.length));
  const byKind = new Map<string, T[]>();
  for (const item of items) {
    const list = byKind.get(item.kind) ?? [];
    list.push(item);
    byKind.set(item.kind, list);
  }
  const queues = [...byKind.values()];
  const drawn: T[] = [];
  let round = 0;
  while (drawn.length < total && queues.some((q) => q.length > round)) {
    for (const queue of queues) {
      if (drawn.length >= total) break;
      const item = queue[round];
      if (item) drawn.push(item);
    }
    round += 1;
  }
  return drawn;
}

/**
 * ONE QUESTION PER WORD BEFORE A SECOND ONE ON ANY. A ten-question round on
 * «Sport» asked «er ___ (cho)», «si ___ (cho)» and «du ___ (cho)» (played at
 * 390px, 2026-12-17): the form queue of a small topic is mostly one verb's
 * persons, and taking turns by kind does nothing about that. A stable
 * reorder: every word's first question in the order given, then the rest.
 * Items not about one word (`source.kind !== "word"`) are their own key.
 */
export function oneWordFirst<T extends Pick<PracticeItem, "id" | "source">>(items: readonly T[]): T[] {
  const met = new Set<string>();
  const first: T[] = [];
  const again: T[] = [];
  for (const item of items) {
    const key = item.source.kind === "word" ? `word:${item.source.word}` : item.id;
    (met.has(key) ? again : first).push(item);
    met.add(key);
  }
  return [...first, ...again];
}

/**
 * THE POOL MIXED FOR ONE TEST (owner, 2026-12-16: «you keep showing me the
 * same exercises»). The draw used to take each kind's first questions, so
 * every test on a scope was the same test. Now each kind's questions come in
 * a new order per test (`random`, a new seed each time), and the ones met in
 * practice lately (`seen`, the practice history) go to the back of their
 * kind, so a test asks what was not just practised whenever it can.
 * The kinds still take turns (`drawTest`).
 */
export function forATest<T extends { id: string }>(items: readonly T[], random: Random, seen: readonly string[] = []): T[] {
  const recent = new Set(seen);
  const mixed = permutation(items.length, random).map((i) => items[i]!);
  return [...mixed.filter((item) => !recent.has(item.id)), ...mixed.filter((item) => recent.has(item.id))];
}

/** One answer of a run. `chose` is the option taken, kept for the list at the end. */
export type GivenAnswer = { id: string; outcome: Outcome; chose?: string };

/**
 * A run in progress, as the browser keeps it.
 *
 * IDS, NOT QUESTIONS, for the reason `resume.ts` gives. `deadline` is the
 * moment the clock runs out (epoch ms), not the time left: a run left for ten
 * minutes has ten minutes fewer when it is opened again, which is what a
 * clock means. `key` is the sitting (scope and mode), as in `SavedSession`: a
 * test on one scene does not resume inside a test on everything.
 */
export type SavedTest = { key: string; ids: string[]; given: GivenAnswer[]; deadline: number | null; savedAt: string };

/** A test is at most `TEST_SIZE` questions; anything far longer is not ours. */
const MAX_ITEMS = 80;
const MAX_CHOSE = 400;
const OUTCOMES: readonly string[] = ["right", "wrong", "skipped"];

export function decodeSavedTest(raw: string): SavedTest | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const { key, ids, given, deadline, savedAt } = value as Record<string, unknown>;
  if (typeof key !== "string" || typeof savedAt !== "string" || Number.isNaN(Date.parse(savedAt))) return null;
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_ITEMS || !ids.every((id) => typeof id === "string")) return null;
  if (deadline !== null && (typeof deadline !== "number" || !Number.isFinite(deadline))) return null;
  if (!Array.isArray(given) || given.length > ids.length) return null;
  const clean: GivenAnswer[] = [];
  for (const [i, g] of given.entries()) {
    if (!g || typeof g !== "object") return null;
    const { id, outcome, chose } = g as Record<string, unknown>;
    // Asked once each, in order: the nth answer is to the nth question.
    if (id !== ids[i] || typeof outcome !== "string" || !OUTCOMES.includes(outcome)) return null;
    clean.push({ id, outcome: outcome as Outcome, ...(typeof chose === "string" && chose.length <= MAX_CHOSE ? { chose } : {}) });
  }
  return { key, ids: ids as string[], given: clean, deadline, savedAt };
}

/**
 * The run to continue, or null for the start screen.
 *
 * Not restored: another sitting's run, a run older than a sitting may be (`RESUME_WITHIN_MS`), one
 * that names a question the pack no longer has, and one that is finished —
 * every question answered. A run whose clock ran out while the page was
 * closed IS restored: the learner comes back to their answers, exactly as if
 * the clock had run out in front of them.
 */
export function restoreTest<T extends { id: string }>(
  saved: SavedTest | null,
  key: string,
  pool: readonly T[],
  now: Date,
): { run: T[]; given: GivenAnswer[]; deadline: number | null } | null {
  if (!saved || saved.key !== key) return null;
  if (now.getTime() - Date.parse(saved.savedAt) > RESUME_WITHIN_MS) return null;
  if (saved.given.length >= saved.ids.length) return null;
  const byId = new Map(pool.map((item) => [item.id, item]));
  const run: T[] = [];
  for (const id of saved.ids) {
    const item = byId.get(id);
    if (!item) return null;
    run.push(item);
  }
  return { run, given: saved.given, deadline: saved.deadline };
}
