import { counterpartId } from "./habit.ts";
import { hardness } from "./hardness.ts";
import { KIND_BY_ID } from "./kinds/registry.ts";
import { writable } from "./ladder.ts";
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
 * A FRESH MIX (`?goal=mix`, the grammar page's drill). G, 2026-12-06, from a
 * drill on the modal verbs: "all the questions there are the same, there are
 * very few of them." The page handed the drill a fixed list of the topic's
 * six subjects, hardest first, and the drill asked each of them twice. A mix
 * is drawn instead (`pickNail` with `mix`): `NAIL_MIX` subjects sampled from
 * the whole topic, a subject never asked three times as likely as one that
 * was, one missed last time four times; a new seed each run, so two runs are
 * two different sets. And each question is asked ONCE (`once`): the second
 * right answer that «known» needs comes in a later run, from the record,
 * which is the wider spacing anyway. A miss still comes back after two to
 * four others. The drill ends when every question was answered right.
 *
 * Pure.
 */

/** Subjects in one drill, at most. */
export const NAIL_MAX = 30;
/** Subjects in one fresh mix. */
export const NAIL_MIX = 12;
/** How much likelier a mix takes a subject: never asked, or missed the last time it was. */
export const MIX_WEIGHT = { unseen: 3, missed: 4, seen: 1 } as const;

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
  mix = false,
}: {
  items: readonly PracticeItem[];
  stats: Stats;
  memory: Memory;
  now: Date;
  random?: Random;
  max?: number;
  /** A fresh mix: `NAIL_MIX` subjects sampled by what the record says, not the hardest `max`. */
  mix?: boolean;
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
  if (mix) {
    const weight = (subject: string) => {
      const stat = stats[subject];
      if (!stat || stat.seen === 0) return MIX_WEIGHT.unseen;
      return stat.wrong !== undefined && stat.wrong >= stat.at ? MIX_WEIGHT.missed : MIX_WEIGHT.seen;
    };
    const drawn = sample(from, (entry) => weight(entry.subject), Math.min(max, NAIL_MIX), random ?? Math.random);
    return { targets: spread(drawn.map((entry) => entry.item)), unknown: unknown.length, subjects: all.length };
  }
  const targets = from
    .map((entry, at) => ({ ...entry, at }))
    .sort((a, b) => hardness(b.item) - hardness(a.item) || a.at - b.at)
    .slice(0, max)
    .map((entry) => entry.item);
  return { targets: spread(targets), unknown: unknown.length, subjects: all.length };
}

/**
 * «TOO EASY?» IN A FRESH MIX. Hard is a question WRITTEN (`mastery/
 * difficulty.ts`), and how a question is answered follows the learner's
 * record (`ladder.ts`, `wayFor`: tiles until it was right several times).
 * A mix asks each question once and draws new ones every run, so a learner
 * who finds the modal verbs easy never got to write one. One tap changes
 * that for the questions STILL AHEAD: the screen asks them written
 * (`wayFor(…, written)`), and a seat whose question has no written form is
 * given to one that has: the same subject's where there is one, otherwise a
 * written question of the scope that has no seat yet, the hardest first.
 * Nothing already answered is touched, the question on screen stays, and no
 * question or subject is seated twice. The drill's targets follow the
 * seats, so «right once» still ends each of them.
 */
export function harderAhead({
  queue,
  at,
  targets,
  outcomes,
  items,
}: {
  queue: readonly PracticeItem[];
  /** The question on screen: it stays as it is. */
  at: number;
  targets: readonly string[];
  outcomes: readonly { id: string; outcome: Outcome }[];
  /** Every question of the scope: where a subject's written form is found. */
  items: readonly PracticeItem[];
}): { queue: PracticeItem[]; targets: string[]; /** Seats given to a written question. */ swapped: number; /** Questions ahead that can be written. */ writable: number } {
  const set = new Set(targets);
  const answered = new Set(outcomes.map((o) => targetOf(o.id, set)));
  const seated = new Set(queue.map((item) => item.id));
  const written = new Map<string, PracticeItem>();
  for (const item of items) {
    if (!writable(item) || seated.has(item.id)) continue;
    const subject = subjectOf(item);
    const best = written.get(subject);
    if (!best || hardness(item) > hardness(best)) written.set(subject, item);
  }
  // A subject with no written form at all gives its seat to a written question of the scope nobody has a seat
  // for yet, the hardest first: «too easy» is answered with harder questions, not with the same choices again.
  const taken = new Set(queue.map(subjectOf));
  const spare = [...written.entries()]
    .filter(([subject]) => !taken.has(subject))
    .map(([, item]) => item)
    .sort((a, b) => hardness(b) - hardness(a));
  const renamed = new Map<string, string>();
  const next = queue.map((item, i) => {
    if (i <= at || writable(item) || !set.has(item.id) || answered.has(item.id)) return item;
    const harder = written.get(subjectOf(item)) ?? spare.shift();
    if (!harder) return item;
    renamed.set(item.id, harder.id);
    return harder;
  });
  return { queue: next, targets: targets.map((id) => renamed.get(id) ?? id), swapped: renamed.size, writable: next.slice(at + 1).filter(writable).length };
}

/** `count` of these without repeats, each drawn with a chance in proportion to its weight. */
export function sample<T>(items: readonly T[], weight: (item: T) => number, count: number, random: Random): T[] {
  const left = items.map((item) => ({ item, w: Math.max(0, weight(item)) }));
  const out: T[] = [];
  while (out.length < count && left.length > 0) {
    const total = left.reduce((sum, x) => sum + x.w, 0);
    let at = left.length - 1;
    if (total > 0) {
      let roll = random() * total;
      at = left.findIndex((x) => (roll -= x.w) < 0);
      if (at === -1) at = left.length - 1;
    }
    out.push(left.splice(at, 1)[0]!.item);
  }
  return out;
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
export function nailMarks(targets: readonly string[], outcomes: readonly { id: string; outcome: Outcome }[], once = false): Map<string, NailMark> {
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
        // A fresh mix asks each question once: right is done.
        mark.streak = once ? 2 : 1;
        mark.firstRight = at;
      } else if (mark.streak === 1 && at - mark.firstRight >= gap) {
        mark.streak = 2;
      }
    }
  });
  return marks;
}

/** «12 of 20 nailed». */
export function nailProgress(targets: readonly string[], outcomes: readonly { id: string; outcome: Outcome }[], once = false): { nailed: number; total: number } {
  const marks = nailMarks(targets, outcomes, once);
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
  once = false,
}: {
  /** A fresh mix: one right answer is enough, and nothing known is asked again to fill a gap. */
  once?: boolean;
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
  const marks = nailMarks(ids, outcomes, once);
  const mark = marks.get(target)!;
  const last = outcomes[outcomes.length - 1]?.outcome ?? "skipped";

  const head = queue.slice(0, at + 1);
  const rest = queue.slice(at + 1).filter((item) => targetOf(item.id, set) !== target);
  if (mark.streak === 2) return [...head, ...rest];

  const pad = (need: number) => {
    if (once || rest.length >= need) return;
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

export function nailSummary(targets: readonly string[], outcomes: readonly { id: string; outcome: Outcome }[], once = false): NailSummary {
  const marks = nailMarks(targets, outcomes, once);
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
