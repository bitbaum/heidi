import type { Run } from "../../db/run.ts";
import { check } from "../../variety/check.ts";
import type { VarietyPack } from "../../variety/pack.ts";

/**
 * The daily chat benchmark: is the chat answering, how fast, and what is the
 * check worth?
 *
 * WHY. "Does the chat work?" was answered for weeks by somebody pasting eight
 * messages by hand and reading the result (3 of 8 on 2026-11-26, 8 of 8 on
 * 2026-11-27, 7 of 8 on 2026-11-28). A number a plan depends on has to be
 * measured the same way every day and kept, or nobody can say whether it got
 * better.
 *
 * TWO HALVES.
 *   1. RELIABILITY: a fixed set of messages through the real chat turn, as a
 *      visitor sends them. Answered or not, how long, which model.
 *   2. WHAT THE CHECK IS WORTH: each text that is to be said in the variety is
 *      also sent to the same model chain with nothing but "translate this",
 *      no prompt of Heidi's and no check. Both outputs then face the same
 *      rule check. The difference is the honest version of "a general
 *      chatbot mixes dialects, Heidi does not": same models, same day, same
 *      texts, the check counted by the check itself.
 *
 * Pure, apart from the two ways of asking it is handed.
 */

export type BenchCase = { id: string; intent: "translate" | "talk"; input: string; compare: boolean };

/**
 * The messages. Fixed, so days compare. No variety word in them: the one line
 * in the variety comes from the pack (`showcase`), so the set follows the
 * course. `compare` marks the texts to be SAID in the variety — only those
 * have an unchecked version to set beside Heidi's.
 */
export function benchCases(pack: Pick<VarietyPack, "showcase">): BenchCase[] {
  return [
    { id: "meet", intent: "translate", input: "Can you meet tomorrow at 6?", compare: true },
    { id: "late", intent: "translate", input: "I'll be a bit late today, the train is delayed.", compare: true },
    { id: "heating", intent: "translate", input: "Please tell the landlord the heating in our flat has not worked since Monday.", compare: true },
    { id: "room", intent: "translate", input: "Which room is Mrs Keller in, and has she already eaten?", compare: true },
    { id: "pills", intent: "translate", input: "I am bringing you your tablets now. Are you in any pain?", compare: true },
    ...(pack.showcase ? [{ id: "understand", intent: "translate" as const, input: pack.showcase.line, compare: false }] : []),
    { id: "polite", intent: "talk", input: "How do I say I'm running late, politely?", compare: false },
    { id: "greet", intent: "talk", input: "How do I greet a group of people when I walk into a room?", compare: false },
  ];
}

/** What the real chat turn gave back. */
export type HeidiOutcome = { answered: true; model: string; dialect: string } | { answered: false };
/** What the same chain gave back with nothing but "translate this". */
export type RawOutcome = { answered: true; model: string; text: string } | { answered: false };

export type CaseResult = {
  id: string;
  intent: BenchCase["intent"];
  answered: boolean;
  ms: number;
  model?: string;
  /** Rule findings in the variety line Heidi showed: 0 is clean. Absent when there was none. */
  heidiFindings?: number;
  /** The same for the unchecked translation, when the case compares. */
  raw?: { answered: boolean; model?: string; findings?: number };
};

export type BenchRun = { ranAt: string; results: CaseResult[] };

export type Summary = {
  ranAt: string;
  answered: number;
  total: number;
  /** Median seconds of the answered turns. */
  medianSeconds: number | null;
  /** Of the compared texts both sides answered: how many came out clean. */
  compared: number;
  heidiClean: number;
  rawClean: number;
};

/** Ask every case, one after another, with a pause between: free tiers count tokens per minute. */
export async function runBench(
  cases: readonly BenchCase[],
  deps: {
    pack: VarietyPack;
    ask: (c: BenchCase) => Promise<HeidiOutcome>;
    askRaw: (text: string) => Promise<RawOutcome>;
    pauseMs?: number;
    now?: () => number;
    sleep?: (ms: number) => Promise<void>;
  },
): Promise<CaseResult[]> {
  const now = deps.now ?? Date.now;
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((done) => setTimeout(done, ms)));
  const pause = deps.pauseMs ?? 6_000;
  const findings = (text: string) => check(text, deps.pack).findings.length;
  const results: CaseResult[] = [];
  for (const [index, c] of cases.entries()) {
    if (index > 0) await sleep(pause);
    const started = now();
    const heidi = await deps.ask(c).catch((): HeidiOutcome => ({ answered: false }));
    const result: CaseResult = { id: c.id, intent: c.intent, answered: heidi.answered, ms: now() - started };
    if (heidi.answered) {
      result.model = heidi.model;
      if (heidi.dialect.trim()) result.heidiFindings = findings(heidi.dialect);
    }
    if (c.compare) {
      await sleep(pause);
      const raw = await deps.askRaw(c.input).catch((): RawOutcome => ({ answered: false }));
      result.raw = raw.answered ? { answered: true, model: raw.model, findings: findings(raw.text) } : { answered: false };
    }
    results.push(result);
  }
  return results;
}

export function summarise(run: BenchRun): Summary {
  const answered = run.results.filter((r) => r.answered);
  const seconds = answered.map((r) => r.ms / 1000).sort((a, b) => a - b);
  const mid = Math.floor(seconds.length / 2);
  const median = seconds.length === 0 ? null : seconds.length % 2 ? seconds[mid]! : (seconds[mid - 1]! + seconds[mid]!) / 2;
  const both = run.results.filter((r) => r.raw?.answered && r.raw.findings !== undefined && r.heidiFindings !== undefined);
  return {
    ranAt: run.ranAt,
    answered: answered.length,
    total: run.results.length,
    medianSeconds: median === null ? null : Math.round(median * 10) / 10,
    compared: both.length,
    heidiClean: both.filter((r) => r.heidiFindings === 0).length,
    rawClean: both.filter((r) => r.raw!.findings === 0).length,
  };
}

/** Once a day, at a quiet hour: the hourly sweep calls this and it decides. */
export const BENCH_HOUR_UTC = 3;
const MIN_GAP_MS = 20 * 60 * 60 * 1000;

export async function lastRunAt(run: Run): Promise<Date | null> {
  const [row] = await run(`select max(ran_at) as at from bench_runs`, []);
  return row?.at ? new Date(String(row.at)) : null;
}

export function due(now: Date, last: Date | null): boolean {
  // The very first run does not wait for the quiet hour: a page that says
  // "first run pending" for up to a day is a page nobody believes.
  if (last === null) return true;
  return now.getUTCHours() === BENCH_HOUR_UTC && now.getTime() - last.getTime() >= MIN_GAP_MS;
}

export async function saveRun(run: Run, bench: BenchRun): Promise<void> {
  await run(`insert into bench_runs (ran_at, results) values ($1, $2) on conflict (ran_at) do nothing`, [bench.ranAt, JSON.stringify(bench.results)]);
}

/** The latest runs, newest first. */
export async function recentRuns(run: Run, limit = 14): Promise<BenchRun[]> {
  const rows = await run(`select ran_at, results from bench_runs order by ran_at desc limit $1`, [limit]);
  return rows.map((row) => ({
    ranAt: new Date(String(row.ran_at)).toISOString(),
    results: (typeof row.results === "string" ? JSON.parse(row.results) : row.results) as CaseResult[],
  }));
}
