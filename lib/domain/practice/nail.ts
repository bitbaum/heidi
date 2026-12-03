import { counterpartId } from "./habit.ts";
import { hardness } from "./hardness.ts";
import { KIND_BY_ID } from "./kinds/registry.ts";
import type { Memory } from "./memory.ts";
import { spread, shuffle } from "./order.ts";
import type { Random } from "./random.ts";
import type { Outcome } from "./resume.ts";
import type { Stats } from "./stats.ts";
import { subjectOf } from "./subject.ts";
import type { PracticeItem } from "./types.ts";

/**
 * «NAIL IT» (`?goal=nail`): a sitting over one scope that runs until every
 * question in it is known.
 *
 * THE OWNER, 2026-12-03: "today my goal is to become an expert and to really
 * nail down every Swiss German word … or just nail down the elder care
 * facility language", and "Can we easily practice the topic? Just this
 * particular topic. If someone feels weak, really get it into their mind."
 *
 * KNOWN means answered right twice in a row, the second time at least
 * `NAIL_GAP` questions after the first, and where the question has a harder
 * form (`habit.ts`: «what does it mean?» → «write it in Zurich German»), in
 * that form. Two right answers in a row with something in between is the
 * smallest test that a right answer was not luck or the screen before
 * (Rawson & Dunlosky 2011: retrieving correctly more than once, spaced, is
 * what lasts; the exact numbers here are ours).
 *
 * A MISSED QUESTION comes back after two to four others: far enough that the
 * answer is not still on screen, near enough that it is still being worked on.
 * A skip is "not now": it goes to the end.
 *
 * FINITE. One drill holds at most `NAIL_MAX` subjects, the hardest of those
 * not known yet first (`hardness`), and the screen says so; the rest wait for
 * the next drill. Every question that is not known yet always has exactly one
 * place ahead in the queue, so the queue runs out exactly when all are known.
 *
 * WHAT IS STORED to pick a drill up again is what every sitting stores
 * (`resume.ts`): the ids in order, the place and the answers, plus the drill's
 * subjects. Everything else here is computed from those.
 *
 * Pure.
 */

/** Subjects in one drill, at most. */
export const NAIL_MAX = 30;

/** The confirming answer comes at least this many questions after the first right one. */
export const NAIL_GAP = 3;

/** A missed question comes back after this many others, at least and at most. */
export const MISS_BACK = [2, 4] as const;

const MEANING = "meaning:";

const typed = (item: Pick<PracticeItem, "kind">) => KIND_BY_ID.get(item.kind)?.answering === "write";

/** Whether the learner's record already says a subject is known: right twice, last answer right, nothing due. */
export function alreadyKnown(subject: string, ids: readonly string[], stats: Stats, memory: Memory, now: Date): boolean {
  const stat = stats[subject];
  if (!stat || stat.right < 2) return false;
  if (stat.wrong !== undefined && stat.wrong >= stat.at) return false;
  const at = now.getTime();
  return ids.every((id) => memory[id] === undefined || memory[id]!.due > at);
}

export type NailPick = {
  /** The first question for each subject of the drill, hardest first. */
  targets: PracticeItem[];
  /** Subjects of the scope not known yet: more than `targets` when the drill was capped. */
  unknown: number;
  /** Subjects of the scope in all. */
  subjects: number;
};

/**
 * Which subjects a drill takes, and the first question for each.
 *
 * The first question is one answered by choosing where the subject has one
 * (the harder, typed form is what confirms it), marked by the page rather
 * than by the learner where it can be, the hardest such. Subjects the
 * record already calls known are left out; a scope that is all known is
 * drilled whole, as a check.
 */
export function pickNail({
  items,
  stats,
  memory,
  now,
  random,
  max = NAIL_MAX,
}: {
  items: readonly PracticeItem[];
  stats: Stats;
  memory: Memory;
  now: Date;
  random?: Random;
  max?: number;
}): NailPick {
  const bySubject = new Map<string, PracticeItem[]>();
  for (const item of random ? shuffle(items, random) : items) {
    const subject = subjectOf(item);
    const list = bySubject.get(subject) ?? [];
    list.push(item);
    bySubject.set(subject, list);
  }
  const first = (list: PracticeItem[]) => {
    // Marked by the page where it can be: a card the learner marks themselves
    // says less about "known" than a choice that is right or wrong.
    const tap = list.filter((item) => !typed(item));
    const marked = tap.filter((item) => KIND_BY_ID.get(item.kind)?.marking === "objective");
    const from = marked.length > 0 ? marked : tap.length > 0 ? tap : list;
    return from.reduce((best, item) => (hardness(item) > hardness(best) ? item : best));
  };
  const all = [...bySubject.entries()].map(([subject, list]) => ({
    subject,
    item: first(list),
    known: alreadyKnown(subject, list.map((item) => item.id), stats, memory, now),
  }));
  const unknown = all.filter((entry) => !entry.known);
  const from = unknown.length > 0 ? unknown : all;
  const targets = from
    .map((entry, at) => ({ ...entry, at }))
    .sort((a, b) => hardness(b.item) - hardness(a.item) || a.at - b.at)
    .slice(0, max)
    .map((entry) => entry.item);
  return { targets: spread(targets), unknown: unknown.length, subjects: all.length };
}

/** Which target an answered id belongs to: itself, or the word whose other form it is. */
export function targetOf(id: string, targets: ReadonlySet<string>): string {
  if (targets.has(id)) return id;
  const other = counterpartId(id);
  return other && targets.has(other) ? other : id;
}

export type NailMark = { streak: 0 | 1 | 2; firstRight: number; misses: number; answers: number };

/** The gap a confirming answer needs: `NAIL_GAP`, or less when the drill has fewer other questions. */
export function gapFor(targets: number): number {
  return Math.max(1, Math.min(NAIL_GAP, targets - 1));
}

/**
 * Where each target stands after these answers, in order. `streak` 2 is
 * known. A wrong answer starts it again; a skip changes nothing.
 */
export function nailMarks(targets: readonly string[], outcomes: readonly { id: string; outcome: Outcome }[]): Map<string, NailMark> {
  const set = new Set(targets);
  const gap = gapFor(targets.length);
  const marks = new Map<string, NailMark>(targets.map((t) => [t, { streak: 0, firstRight: -1, misses: 0, answers: 0 }]));
  outcomes.forEach(({ id, outcome }, at) => {
    const mark = marks.get(targetOf(id, set));
    if (!mark) return;
    mark.answers += 1;
    if (outcome === "wrong") {
      mark.streak = 0;
      mark.firstRight = -1;
      mark.misses += 1;
    } else if (outcome === "right") {
      if (mark.streak === 0) {
        mark.streak = 1;
        mark.firstRight = at;
      } else if (mark.streak === 1 && at - mark.firstRight >= gap) {
        mark.streak = 2;
      }
    }
  });
  return marks;
}

/** «12 of 20 nailed». */
export function nailProgress(targets: readonly string[], outcomes: readonly { id: string; outcome: Outcome }[]): { nailed: number; total: number } {
  const marks = nailMarks(targets, outcomes);
  return { nailed: [...marks.values()].filter((m) => m.streak === 2).length, total: targets.length };
}

/**
 * The queue after the answer at `at` (already in `outcomes`).
 *
 * - known now: nothing more of it is waiting;
 * - right once: it comes back `gapFor` questions later, in its harder form
 *   where it has one (a word's typed translation);
 * - wrong: it comes back after two to four others, in its first form;
 * - skipped: it goes to the end.
 *
 * Where too few questions are left to make the gap, targets already known
 * fill it: asked again, they are a check, and a miss puts one back in play.
 */
export function nailNext({
  queue,
  at,
  outcomes,
  targets,
  pool,
  random = Math.random,
}: {
  queue: readonly PracticeItem[];
  at: number;
  outcomes: readonly { id: string; outcome: Outcome }[];
  targets: readonly PracticeItem[];
  /** Every question the drill may ask, by id: for the harder form. */
  pool: ReadonlyMap<string, PracticeItem>;
  random?: Random;
}): PracticeItem[] {
  const answered = queue[at];
  if (!answered) return [...queue];
  const ids = targets.map((t) => t.id);
  const set = new Set(ids);
  const target = targetOf(answered.id, set);
  const base = targets.find((t) => t.id === target);
  if (!base) return [...queue];
  const marks = nailMarks(ids, outcomes);
  const mark = marks.get(target)!;
  const last = outcomes[outcomes.length - 1]?.outcome ?? "skipped";

  const head = queue.slice(0, at + 1);
  const rest = queue.slice(at + 1).filter((item) => targetOf(item.id, set) !== target);
  if (mark.streak === 2) return [...head, ...rest];

  const pad = (need: number) => {
    if (rest.length >= need) return;
    // Known targets, least recently answered first, never the one just asked.
    const lastAt = new Map<string, number>();
    outcomes.forEach(({ id }, i) => lastAt.set(targetOf(id, set), i));
    const waiting = new Set(rest.map((item) => targetOf(item.id, set)));
    const spare = targets
      .filter((t) => t.id !== target && !waiting.has(t.id) && marks.get(t.id)!.streak === 2)
      .sort((a, b) => (lastAt.get(a.id) ?? -1) - (lastAt.get(b.id) ?? -1));
    while (rest.length < need && spare.length > 0) rest.push(spare.shift()!);
  };

  if (last === "right") {
    const gap = gapFor(targets.length);
    pad(gap - 1);
    const harder = answered.id.startsWith(MEANING) ? pool.get(counterpartId(answered.id)!) : undefined;
    const next = harder && hardness(harder) >= hardness(answered) ? harder : answered;
    const place = Math.min(gap - 1, rest.length);
    return [...head, ...rest.slice(0, place), next, ...rest.slice(place)];
  }
  if (last === "wrong") {
    const [low, high] = MISS_BACK;
    const k = low + Math.floor(random() * (high - low + 1));
    pad(low);
    const place = Math.min(k, rest.length);
    return [...head, ...rest.slice(0, place), base, ...rest.slice(place)];
  }
  pad(1);
  return [...head, ...rest, base];
}

export type NailSummary = {
  nailed: number;
  total: number;
  /** Answers given in the drill, second tries included. */
  answers: number;
  /** Known with no miss on the way. */
  straight: number;
  /** The targets missed most, at most three, most missed first. */
  hardest: string[];
};

export function nailSummary(targets: readonly string[], outcomes: readonly { id: string; outcome: Outcome }[]): NailSummary {
  const marks = nailMarks(targets, outcomes);
  const list = [...marks.entries()];
  return {
    nailed: list.filter(([, m]) => m.streak === 2).length,
    total: targets.length,
    answers: outcomes.length,
    straight: list.filter(([, m]) => m.streak === 2 && m.misses === 0).length,
    hardest: list
      .filter(([, m]) => m.misses > 0)
      .sort((a, b) => b[1].misses - a[1].misses)
      .slice(0, 3)
      .map(([id]) => id),
  };
}
