import { POCKET_LADDER, nextLimit, trajectory, type Attempt, type Delivery, type Spoken, type Trend } from "@bitbaum/speechkit";

/**
 * The same thing, said again in less time.
 *
 * speechkit owns the method — `trajectory` and `nextLimit`, and the pocket
 * ladder (two minutes, ninety seconds, one) — and its `Attempt` is built from
 * a recogniser's word timings. This surface mostly has no words: a dialect
 * take is a signal and, at best, a typed sentence. So this file is the
 * adapter, and it is careful about which half of an attempt it can fill:
 *
 *   pauses, runs, phonation — from the SIGNAL (`Delivery`), always;
 *   rates and counts of words — from `measureSpoken`, only when there are
 *   words; otherwise zero, and the rate trend is then NOT REPORTED rather
 *   than reported as flat. A trend computed from zeros is a made-up number.
 */
export const LADDER = POCKET_LADDER;

/** What a take carries about its place on a ladder (`heidi.takes.v1`). */
export type LadderTag = { runId: string; index: number; limitSeconds: number };

export type LadderTake = { delivery: Delivery; spoken?: Spoken | null; ladder: LadderTag };

export function attemptFrom(take: LadderTake): Attempt {
  const { delivery, spoken } = take;
  return {
    index: take.ladder.index,
    limitSeconds: take.ladder.limitSeconds,
    fluency: {
      wordCount: spoken?.wordCount ?? 0,
      syllableCount: spoken?.syllableCount ?? 0,
      spanMs: delivery.speechMs + delivery.pauseMs,
      phonationMs: delivery.speechMs,
      pauseMs: delivery.pauseMs,
      pauseCount: delivery.pauseCount,
      longestPauseMs: delivery.longestPauseMs,
      speechRate: spoken?.speechRate ?? 0,
      articulationRate: spoken?.articulationRate ?? 0,
      // Counted in words here, not syllables: only its presence is used.
      meanLengthOfRun: spoken?.wordsPerRun ?? 0,
      runCount: delivery.runCount,
    },
  };
}

export type LadderView = {
  /** Deliveries made on this run. */
  done: number;
  /** How long the next one may be, or null when the ladder is climbed. */
  nextSeconds: number | null;
  complete: boolean;
  /** Fewer, more or about as many pauses, last against first. Null before the second delivery. */
  pauseTrend: Trend | null;
  /** Null unless every delivery on the run had words: see the header. */
  rateTrend: Trend | null;
  pauseCounts: number[];
};

/** The first step of a new run. */
export function startLadder(runId: string): LadderTag {
  return { runId, index: 0, limitSeconds: LADDER[0] };
}

/** The step after this one, or null at the top. */
export function nextStep(tag: LadderTag): LadderTag | null {
  const limit = nextLimit(tag.index + 1, LADDER);
  return limit === null ? null : { runId: tag.runId, index: tag.index + 1, limitSeconds: limit };
}

/** A stored tag, checked: a step the ladder does not have is no tag. */
export function decodeLadderTag(raw: unknown): LadderTag | null {
  if (typeof raw !== "object" || raw === null) return null;
  const v = raw as Record<string, unknown>;
  if (typeof v.runId !== "string" || !v.runId || v.runId.length > 80) return null;
  if (typeof v.index !== "number" || !Number.isInteger(v.index) || v.index < 0 || v.index >= LADDER.length) return null;
  if (v.limitSeconds !== LADDER[v.index]) return null;
  return { runId: v.runId, index: v.index, limitSeconds: v.limitSeconds };
}

/** Where a run stands, from the takes made on it — one per step, the latest kept. */
export function ladderView(takes: readonly LadderTake[], runId: string): LadderView {
  const byStep = new Map<number, LadderTake>();
  for (const take of takes) if (take.ladder.runId === runId && !byStep.has(take.ladder.index)) byStep.set(take.ladder.index, take);
  const run = [...byStep.values()].sort((a, b) => a.ladder.index - b.ladder.index);
  const t = trajectory(run.map(attemptFrom), LADDER);
  const worded = run.length >= 2 && run.every((take) => (take.spoken?.wordCount ?? 0) > 0);
  return {
    done: run.length,
    nextSeconds: nextLimit(run.length, LADDER),
    complete: t.complete,
    pauseTrend: run.length >= 2 ? t.pauseTrend : null,
    rateTrend: worded ? t.rateTrend : null,
    pauseCounts: t.pauseCount,
  };
}
