import { holds as wordHolds } from "../practice/mastered.ts";
import { stateOf, type Memory } from "../practice/memory.ts";
import { lineKey, type LearnerModel, type Trace } from "../practice/model.ts";
import { LINE_HOLDS_AT, LINE_MISS_RATE, LINE_STICKS_AT } from "../practice/situation-strength.ts";
import type { Stats } from "../practice/stats.ts";
import { subjectOf } from "../practice/subject.ts";
import type { PracticeItem } from "../practice/types.ts";
import { topTierOf, tierRank, TIERS, type Tier } from "./difficulty.ts";
import { dayOf, mergedArea, type AreaEvidence, type Evidence } from "./evidence.ts";
import { countsOf, reviewReasons, type ReviewReason } from "./independence.ts";

/**
 * MASTERY: ONE NUMBER, AND WHAT IT IS MADE OF. Written out in `docs/mastery.md`.
 *
 * G, 2026-12-05: "when a person has 100% result on a topic, it means they
 * consistently make no mistakes in exercises, know all the relevant
 * vocabulary, do exercises of any difficulty." Four parts, each 0 to 1:
 *
 *   words     every word of the topic known, and steady in the review
 *             schedule (`STABLE_DAYS` of FSRS stability)
 *   lines     every sentence of the topic understood, and come back and held
 *   clean     the last `CLEAN_SESSIONS` sittings, on different days, had no
 *             mistake (a sitting: `SESSION_MIN` answers or more that day)
 *   levels    the hardest level of every kind of question the topic has, answered right
 *
 * The percentage is their weighted mean (`WEIGHTS`), over the parts the topic
 * has. 100 needs ALL FOUR complete; anything short of that is at most 99.
 *
 * IT DECAYS. A word or sentence whose review is overdue by more than
 * `GRACE_DAYS` stops counting until it is answered again; a sitting older than
 * `RECENT_DAYS` (90) stops counting as clean; a mistake in a recent sitting makes
 * that sitting not clean.
 *
 * NOT ONE LUCKY RUN. One day is one sitting at most, so a fresh account can
 * reach a third of `clean` in a day and no more; with the other parts full
 * that is (0.3 + 0.3 + 0.2 / 3 + 0.2) = 86 %. The property test in
 * `mastery.test.ts` answers every question of a topic right, typed, in one
 * day, and checks it stays below 100.
 *
 * The other surfaces (Home's «Wo stehe ich?», the vocabulary and grammar
 * pages) call THIS function with their own subject, so one topic has one
 * number wherever it is shown.
 */

export const WEIGHTS = { words: 0.3, lines: 0.3, clean: 0.2, levels: 0.2 } as const;

/** Clean sittings, on different days, that 100 % needs. */
export const CLEAN_SESSIONS = 3;
/** First answers in one area on one day before that day counts as a sitting. */
export const SESSION_MIN = 5;
/**
 * A sitting older than this no longer says anything about now. A quarter, not
 * a month: a topic that holds is reviewed rarely (the schedule spaces it out),
 * and knowing it well must not read as having stopped.
 */
export const RECENT_DAYS = 90;
/** FSRS stability, in days, at which a word is steady in the schedule rather than just known. */
export const STABLE_DAYS = 21;
/** How overdue a review may be before what it is about stops counting. */
export const GRACE_DAYS = 2;
/** The window «recent accuracy» is measured over. */
export const ACCURACY_DAYS = 14;

const DAY_MS = 86_400_000;

/** What one topic is made of: its questions, its words (with their Zurich article), its grammar points. */
export type Subject = {
  /** Names it: `scenes:apero`, `topics:…`, `groups:…`, `all`. */
  key: string;
  /** The evidence areas it reads (`evidence.ts` `areaKeys`), none of which one answer counts toward twice. */
  keys: readonly string[];
  items: readonly PracticeItem[];
  words: readonly { target: string; article?: string }[];
  topics: readonly string[];
};

export type Ledger = {
  model: LearnerModel;
  memory: Memory;
  evidence: Evidence;
  /** Per subject, the last wrong answer (`stats.ts`): what «Bis es sitzt» takes when nothing else is weak. */
  stats?: Stats;
  now: Date;
};

/**
 * A subject boiled down to what `masteryOf` reads: question ids per word, per
 * line and per kind, the hardest level of each kind. Small enough to hand
 * from a server page to the browser, where the learner's records are.
 */
export type Plan = {
  key: string;
  keys: string[];
  /** `top`: the hardest level any question about the word can be asked at (absent in a plan written before 2026-12-06: Hard). */
  words: { target: string; article?: string; ids: string[]; top?: Tier }[];
  lines: { key: string; ids: string[] }[];
  kinds: { kind: PracticeItem["kind"]; top: Tier; subjects: string[] }[];
  topics: string[];
  questions: number;
};

/** A plan without the per-kind subject lists: the number is the same, only «Bis es sitzt» has nothing to name. For lists. */
export function leanPlan(plan: Plan): Plan {
  return { ...plan, kinds: plan.kinds.map((k) => ({ ...k, subjects: [] })) };
}

export function planOf(subject: Subject): Plan {
  const byWord = group(subject.items, (i) => (i.source.kind === "word" ? i.source.word : undefined));
  const byLine = group(subject.items, (i) =>
    i.source.kind === "situation" && i.source.line !== undefined ? lineKey(i.source.scene, i.source.line) : undefined,
  );
  const kinds = new Map<PracticeItem["kind"], { top: Tier; subjects: Set<string> }>();
  for (const item of subject.items) {
    const top = topTierOf(item);
    const had = kinds.get(item.kind) ?? { top, subjects: new Set<string>() };
    if (tierRank(top) > tierRank(had.top)) had.top = top;
    had.subjects.add(subjectOf(item));
    kinds.set(item.kind, had);
  }
  return {
    key: subject.key,
    keys: [...subject.keys],
    words: subject.words.map((w) => {
      const ids = byWord.get(w.target) ?? [];
      const top = subject.items.filter((i) => i.source.kind === "word" && i.source.word === w.target).reduce<Tier>((a, i) => {
        const t = topTierOf(i);
        return tierRank(t) > tierRank(a) ? t : a;
      }, "easy");
      return { ...w, ids, top };
    }),
    lines: [...byLine].map(([key, ids]) => ({ key, ids })),
    kinds: [...kinds].map(([kind, k]) => ({ kind, top: k.top, subjects: [...k.subjects] })),
    topics: [...subject.topics],
    questions: subject.items.length,
  };
}

export type TopicState = "new" | "learning" | "holds";

export type Mastery = {
  percent: number;
  parts: { words: number | null; lines: number | null; clean: number; levels: number };
  words: { known: number; stable: number; total: number };
  sentences: { understood: number; total: number };
  topics: { id: string; state: TopicState }[];
  /** Right first answers out of all first answers in the last `ACCURACY_DAYS`; null with none. */
  accuracy: { right: number; asked: number } | null;
  /**
   * The same window, INDEPENDENT answers only (`assist.ts`): typed, no hint,
   * no model. A choice, a tile, a hint never adds here (L08). Null with none.
   */
  independent: { right: number; asked: number } | null;
  /** Why a review is recommended, most pressing first; empty when nothing asks for one. */
  review: ReviewReason[];
  cleanSessions: number;
  /** The hardest level answered right in this topic, any kind; null before the first right answer. */
  hardestPassed: Tier | null;
  /** The hardest level this topic asks at all. */
  hardestOffered: Tier;
  weak: {
    words: { target: string; article?: string }[];
    /** Line keys `scene:index` not yet understood. */
    lines: string[];
    /** Question kinds whose hardest level has not been answered right. */
    kinds: { kind: PracticeItem["kind"]; needs: Tier }[];
    topics: string[];
  };
  /** The subjects (`subjectOf`) to practise first: the weakest part, for «Bis es sitzt». */
  practise: string[];
};

function lineHolds(trace: Trace | undefined, asked: number): boolean {
  return !!trace && trace.asked >= asked && trace.missed / trace.asked <= LINE_MISS_RATE;
}

/** The cards of these questions, overdue by more than the grace, or none. */
export function overdue(memory: Memory, ids: readonly string[], now: number): boolean {
  return ids.some((id) => {
    const card = memory[id];
    return card !== undefined && card.due < now - GRACE_DAYS * DAY_MS;
  });
}

function stability(memory: Memory, ids: readonly string[]): number {
  let best = 0;
  for (const id of ids) {
    const card = memory[id];
    if (card) best = Math.max(best, stateOf(card).s);
  }
  return best;
}

function group<K>(items: readonly PracticeItem[], key: (i: PracticeItem) => K | undefined): Map<K, string[]> {
  const out = new Map<K, string[]>();
  for (const item of items) {
    const k = key(item);
    if (k === undefined) continue;
    out.set(k, [...(out.get(k) ?? []), item.id]);
  }
  return out;
}

/** The sittings that count now: days with enough answers, within `RECENT_DAYS`, newest last. */
export function recentSessions(area: AreaEvidence | undefined, now: Date): { day: number; asked: number; missed: number }[] {
  const today = dayOf(now);
  return (area?.days ?? [])
    .filter(([day, asked]) => asked >= SESSION_MIN && today - day < RECENT_DAYS)
    .map(([day, asked, missed]) => ({ day, asked, missed }));
}

/** The hardest level answered right in an area, any kind; −1 with none. */
function levelPassed(area: AreaEvidence | undefined): number {
  return Math.max(-1, ...Object.values(area?.top ?? {}).filter((r): r is 0 | 1 | 2 => r !== undefined));
}

export function masteryOf(plan: Plan, ledger: Ledger): Mastery {
  const now = ledger.now.getTime();
  const { model, memory } = ledger;
  const area = mergedArea(ledger.evidence, plan.keys);

  // WORDS: known (the learner model's bar) and not overdue; stable when the schedule is also long.
  let known = 0;
  let stable = 0;
  const weakWords: { target: string; article?: string }[] = [];
  for (const { ids, top, ...word } of plan.words) {
    const trace = model.words[word.target];
    /**
     * EASY COUNTS TOWARDS EASY ONLY (G, 2026-12-06). A word recognised among
     * four options a hundred times is a word recognised; it is «known» from
     * its first right answer at Medium (built from tiles, chosen among close
     * forms), and «steady» only once it was also answered right at the
     * hardest level its questions have, which for most words is Hard (typed).
     */
    const need = tierRank(top ?? "hard");
    const passed = levelPassed(ledger.evidence[`words:${word.target}`]);
    const isKnown = !!trace && wordHolds(trace) && !overdue(memory, ids, now) && passed >= Math.min(1, need);
    if (isKnown) {
      known += 1;
      if (stability(memory, ids) >= STABLE_DAYS && passed >= need) stable += 1;
    } else weakWords.push(word);
  }
  const wordTotal = plan.words.length;

  // SENTENCES: every heard line the topic's questions are about.
  let understood = 0;
  let stuck = 0;
  const weakLines: string[] = [];
  for (const { key, ids } of plan.lines) {
    const trace = model.lines[key];
    if (lineHolds(trace, LINE_HOLDS_AT) && !overdue(memory, ids, now)) {
      understood += 1;
      if (lineHolds(trace, LINE_STICKS_AT)) stuck += 1;
    } else weakLines.push(key);
  }
  const lineTotal = plan.lines.length;

  // CLEAN: the last sittings, one per day.
  const sessions = recentSessions(area, ledger.now).slice(-CLEAN_SESSIONS);
  const cleanSessions = sessions.filter((s) => s.missed === 0).length;

  // LEVELS: per kind, the hardest level it can be asked at, against the hardest answered right.
  const weakKinds: { kind: PracticeItem["kind"]; needs: Tier }[] = [];
  let hardest = -1;
  for (const { kind, top } of plan.kinds) {
    const passed = area?.top[kind];
    if (passed !== undefined) hardest = Math.max(hardest, passed);
    if (passed === undefined || passed < tierRank(top)) weakKinds.push({ kind, needs: top });
  }
  const hardestOffered = plan.kinds.reduce<Tier>((a, { top }) => (tierRank(top) > tierRank(a) ? top : a), "easy");

  // GRAMMAR POINTS: the learner model's topic axis.
  const topics = plan.topics.map((id) => {
    const trace = model.topics[id];
    const state: TopicState = !trace || trace.asked === 0 ? "new" : wordHolds(trace) ? "holds" : "learning";
    return { id, state };
  });

  const parts = {
    words: wordTotal === 0 ? null : (known + stable) / (2 * wordTotal),
    lines: lineTotal === 0 ? null : (understood + stuck) / (2 * lineTotal),
    clean: cleanSessions / CLEAN_SESSIONS,
    levels: plan.kinds.length === 0 ? 0 : (plan.kinds.length - weakKinds.length) / plan.kinds.length,
  };
  let sum = 0;
  let weight = 0;
  for (const name of ["words", "lines", "clean", "levels"] as const) {
    const value = parts[name];
    if (value === null) continue;
    sum += WEIGHTS[name] * value;
    weight += WEIGHTS[name];
  }
  const complete = plan.questions > 0 && Object.values(parts).every((v) => v === null || v === 1);
  const raw = weight === 0 ? 0 : Math.floor((100 * sum) / weight + 1e-9);
  const percent = complete ? 100 : Math.min(99, raw);

  // ACCURACY_DAYS and the independence window are the same fortnight (`independence.ts`).
  const counts = countsOf(area?.days ?? [], ledger.now, ACCURACY_DAYS);
  const { asked, missed, alone, aloneMissed } = counts;
  const ids = [...plan.words.flatMap((w) => w.ids), ...plan.lines.flatMap((l) => l.ids)];
  const review: ReviewReason[] = reviewReasons(counts, { overdue: overdue(memory, ids, now), level: weakKinds.length > 0 });

  // What to practise: the weakest part first, as subjects a sitting can take (`subjects` scope).
  const lineSubjects = weakLines.map((k) => `line:${k}`);
  const wordSubjects = plan.words.filter((w) => w.ids.length > 0 && weakWords.some((x) => x.target === w.target)).map((w) => `word:${w.target}`);
  const weakKindSet = new Set(weakKinds.map((k) => k.kind));
  const kindSubjects = plan.kinds.filter((k) => weakKindSet.has(k.kind)).flatMap((k) => k.subjects);
  const order =
    parts.lines !== null && (parts.words === null || parts.lines <= parts.words)
      ? [lineSubjects, wordSubjects, kindSubjects]
      : [wordSubjects, lineSubjects, kindSubjects];

  return {
    percent,
    parts,
    words: { known, stable, total: wordTotal },
    sentences: { understood, total: lineTotal },
    topics,
    accuracy: asked === 0 ? null : { right: asked - missed, asked },
    independent: alone === 0 ? null : { right: alone - aloneMissed, asked: alone },
    review,
    cleanSessions,
    hardestPassed: hardest < 0 ? null : TIERS[hardest]!,
    hardestOffered,
    weak: { words: weakWords, lines: weakLines, kinds: weakKinds, topics: topics.filter((t) => t.state !== "holds").map((t) => t.id) },
    practise: practiseFirst(order.flat(), plan, ledger),
  };
}

/**
 * «Bis es sitzt» never comes up empty. The weakest part first; when every
 * word, line and level holds and only the clean sittings are missing, the
 * questions missed lately; when there are none, the whole topic again.
 */
function practiseFirst(weak: readonly string[], plan: Plan, ledger: Ledger): string[] {
  const MAX = 30;
  if (weak.length > 0) return [...new Set(weak)].slice(0, MAX);
  const all = [...new Set(plan.kinds.flatMap((k) => k.subjects))];
  const since = ledger.now.getTime() - ACCURACY_DAYS * DAY_MS;
  const missed = all.filter((s) => (ledger.stats?.[s]?.wrong ?? 0) >= since);
  return (missed.length > 0 ? missed : all).slice(0, MAX);
}
