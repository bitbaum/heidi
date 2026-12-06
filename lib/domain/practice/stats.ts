import type { Outcome } from "./resume.ts";

/**
 * EVERY ANSWER, COUNTED PER SUBJECT: how often a word or a line was asked, how
 * often it was right, how often it was typed rather than chosen, how long the
 * answers took, and the last wrong answer given.
 *
 * WHY THIS EXISTS. The memory (`memory.ts`) knows when a question is due and
 * the model (`model.ts`) knows how an area is going, but neither can say
 * «7 Mal gesehen, 5 richtig, 2 Mal getippt, zuletzt falsch: Rechnig». The
 * learner asked for exactly that (2026-12-01), the scheduler that is to fit
 * each learner needs it, and an organisation's report (with each person's
 * consent) is built from it. Without a record of answers, all three are
 * guesses.
 *
 * KEYED BY SUBJECT, NOT BY QUESTION. «Regierig» is asked as a meaning, as a
 * card and as a typed translation; a word page wants the word's history, not
 * three. `subjectOf` (`subject.ts`) is the same key the sitting already uses
 * to keep one subject per sitting.
 *
 * COUNTS, NOT A LOG. Counts SUM across devices exactly as the model's do
 * (`sync.ts`): two phones answered different questions, so their numbers add,
 * and nothing is counted twice because a device only ever stores what it
 * observed. A log of every answer would grow without end and could not be
 * combined without de-duplicating it.
 *
 * BOUNDED. `LIMIT` subjects, the most recently answered kept. The whole
 * course is far fewer words and lines than that, so in practice nothing is
 * dropped; the cap is there so the record can never outgrow the sync's size
 * limit (`MAX_BYTES` in the progress route), which would stop the learner's
 * whole sync, not just this record.
 *
 * WHAT A WRONG ANSWER KEEPS: the text the learner picked or typed, cut to
 * `GAVE_MAX`, and when. Only the last one: «zuletzt falsch» is the useful fact,
 * and a list of every slip is a record of what someone cannot do, kept longer
 * than it helps them.
 */

export const LIMIT = 3000;
export const GAVE_MAX = 80;
/** One answer longer than this is a tab left open, not thinking time. */
export const MS_MAX = 5 * 60_000;

export type Miss = { gave: string; at: number };

export type ItemStat = {
  seen: number;
  right: number;
  /** Answered by typing (the rest were chosen or marked). */
  typed: number;
  /** Total time spent answering, milliseconds. */
  ms: number;
  /** When it was last answered, epoch ms. */
  at: number;
  /** The last wrong answer, when one was recorded with its text. */
  miss?: Miss;
  /**
   * When it was last answered WRONG, epoch ms, text or not. What «answered
   * right today» needs (`today.ts`): `miss` is only kept when the screen
   * knew the answer as text, and a line missed in a situation run often has
   * none. Absent on a record written before 2026-12-03.
   */
  wrong?: number;
  /**
   * Right answers BUILT FROM TILES. The ladder asks for a sentence typed only
   * once it has been built (`ladder.ts`): right answers alone do not say how
   * they were given, and four choices in a row used to skip the tiles. Absent
   * means none, so a record written before this reads as it did.
   */
  built?: number;
};

export type Stats = Readonly<Record<string, ItemStat>>;

export const NO_STATS: Stats = {};

/**
 * How an answer was given. `tap` is a sentence built from tiles (`tiles.ts`,
 * the build kind): more than recognising one option, less than writing it, so
 * it is neither counted as typed nor treated as recalled (`record.ts`).
 */
export type AnswerMode = "choose" | "tap" | "type";

export type Tally = {
  outcome: Outcome;
  mode: AnswerMode;
  /** What the learner picked or typed, when the screen knows it as text. */
  given?: string;
  /** How long the answer took, when the screen measured it. */
  ms?: number;
};

function clampMs(ms: number | undefined): number {
  if (ms === undefined || !Number.isFinite(ms) || ms < 0) return 0;
  return Math.min(Math.round(ms), MS_MAX);
}

/** Keep the `LIMIT` most recently answered subjects. */
function bounded(stats: Record<string, ItemStat>): Stats {
  const keys = Object.keys(stats);
  if (keys.length <= LIMIT) return stats;
  const keep = keys.sort((a, b) => stats[b]!.at - stats[a]!.at).slice(0, LIMIT);
  return Object.fromEntries(keep.map((k) => [k, stats[k]!]));
}

/** One answer about `subject`, added. Pure: the record passed in is not changed. */
export function tally(stats: Stats, subject: string, answer: Tally, now: Date): Stats {
  const at = now.getTime();
  const cur = stats[subject];
  const gave = answer.given?.trim().slice(0, GAVE_MAX);
  const miss = answer.outcome === "wrong" && gave ? { gave, at } : cur?.miss;
  const wrong = answer.outcome === "wrong" ? at : cur?.wrong;
  const built = (cur?.built ?? 0) + (answer.mode === "tap" && answer.outcome === "right" ? 1 : 0);
  const next: ItemStat = {
    seen: (cur?.seen ?? 0) + 1,
    right: (cur?.right ?? 0) + (answer.outcome === "right" ? 1 : 0),
    typed: (cur?.typed ?? 0) + (answer.mode === "type" && answer.outcome !== "skipped" ? 1 : 0),
    ms: (cur?.ms ?? 0) + clampMs(answer.ms),
    at,
    ...(miss ? { miss } : {}),
    ...(wrong !== undefined ? { wrong } : {}),
    ...(built > 0 ? { built } : {}),
  };
  return bounded({ ...stats, [subject]: next });
}

/**
 * Several devices' records as one: counts SUM, the last answer is the latest,
 * and the last wrong answer is the newest of them.
 */
export function combineStats(records: readonly Stats[]): Stats {
  const out: Record<string, ItemStat> = {};
  for (const record of records) {
    for (const [k, s] of Object.entries(record)) {
      const cur = out[k];
      if (!cur) {
        out[k] = s;
        continue;
      }
      const miss = !cur.miss ? s.miss : !s.miss ? cur.miss : s.miss.at > cur.miss.at ? s.miss : cur.miss;
      const wrong = cur.wrong === undefined ? s.wrong : s.wrong === undefined ? cur.wrong : Math.max(cur.wrong, s.wrong);
      out[k] = {
        seen: cur.seen + s.seen,
        right: cur.right + s.right,
        typed: cur.typed + s.typed,
        ms: cur.ms + s.ms,
        at: Math.max(cur.at, s.at),
        ...((cur.built ?? 0) + (s.built ?? 0) > 0 ? { built: (cur.built ?? 0) + (s.built ?? 0) } : {}),
        ...(miss ? { miss } : {}),
        ...(wrong !== undefined ? { wrong } : {}),
      };
    }
  }
  return bounded(out);
}

const count = (v: unknown): number | null => (typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : null);

/** What storage or another device holds, trusted no further than its shape: a bad entry is dropped, not the record. */
export function decodeStats(raw: string): Stats | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const out: Record<string, ItemStat> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (!v || typeof v !== "object" || k.length === 0 || k.length > 200) continue;
      const o = v as Record<string, unknown>;
      const seen = count(o.seen);
      const right = count(o.right);
      const typed = count(o.typed);
      const ms = count(o.ms);
      const at = count(o.at);
      if (seen === null || right === null || typed === null || ms === null || at === null) continue;
      if (right > seen || typed > seen) continue;
      const m = o.miss as Record<string, unknown> | undefined;
      const missAt = m && typeof m === "object" ? count(m.at) : null;
      const miss =
        m && typeof m.gave === "string" && m.gave.trim() && missAt !== null ? { gave: m.gave.trim().slice(0, GAVE_MAX), at: missAt } : undefined;
      const wrong = count(o.wrong);
      const built = count(o.built);
      out[k] = { seen, right, typed, ms, at, ...(miss ? { miss } : {}), ...(wrong !== null ? { wrong } : {}), ...(built !== null && built > 0 && built <= right ? { built } : {}) };
    }
    return bounded(out);
  } catch {
    return null;
  }
}
