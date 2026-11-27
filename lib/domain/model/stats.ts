/**
 * How each model has actually done here, since this process started.
 *
 * WHY. The chat lets a reader pick a model, and `/models` is where they find
 * out which one to pick. A list of names says nothing about that; what does
 * is what this product measures on every turn anyway:
 *
 *   answers      turns this model served
 *   clean        of those, how many passed the dialect gate on the FIRST try
 *                (no foreign forms, no retry needed) — the thing a learner
 *                cannot check for themselves
 *   retried      how many needed the gate's second chance
 *   ms           time to a finished answer, for a median
 *
 * In memory, per process: every chat surface feeds it (the dock's drafts are
 * stored nowhere else), and a deploy starts it again. `/models` says so, and
 * adds the stored, signed-in answers of the last 30 days beside it.
 *
 * No content, no reader: a model id and four numbers.
 */

export type ModelTurn = { model: string; cleanFirstTry: boolean; retried: boolean; ms: number };

type Row = { answers: number; clean: number; retried: number; times: number[]; failures: number; lastFailure: FailureKind | null; lastMessage: string };

/**
 * Why a model was skipped on the way to an answer (ai-kit `onLinkFailure`).
 * A reader picking a model needs "it times out" or "it is rate-limited", not
 * the vendor's prose: the kind only, never the message, which can echo a key.
 */
export type FailureKind = "timeout" | "busy" | "empty" | "error";

export function failureKind(error: { message?: string; status?: number; kind?: string }): FailureKind {
  if (error.status === 429 || error.kind) return "busy";
  const message = (error.message ?? "").toLowerCase();
  if (/timeout|timed out|abort/.test(message)) return "timeout";
  if (/empty/.test(message)) return "empty";
  return "error";
}

const fresh = (): Row => ({ answers: 0, clean: 0, retried: 0, times: [], failures: 0, lastFailure: null, lastMessage: "" });

/** A model that was tried and skipped this turn. */
export function recordFailure(model: string, kind: FailureKind, message = ""): void {
  if (!model) return;
  const row = rows.get(model) ?? fresh();
  row.failures += 1;
  row.lastFailure = kind;
  // For the OWNER's page only (`/owner/models`), already redacted by the
  // caller, and short: the vendor's own words are what says "daily limit"
  // from "rate-limited upstream".
  row.lastMessage = message.slice(0, 300);
  rows.set(model, row);
}

/** Enough samples for a stable median without the array growing forever. */
const MAX_TIMES = 200;

/**
 * ONE map per process, on `globalThis`. Next bundles the chat route and the
 * `/models` page separately, so a module-level map existed twice: the route
 * counted every turn into one copy and the page read the other, empty one.
 * Seen live 2026-11-26: «Noch nichts gemessen» right after eight turns.
 * The same reason `lib/db` keeps its pool under a process-wide symbol.
 */
type Store = { rows: Map<string, Row>; since: number; turns?: { answered: number; failed: number } };
const KEY = Symbol.for("heidi.model-stats");
const store: Store = ((globalThis as Record<symbol, Store | undefined>)[KEY] ??= { rows: new Map(), since: Date.now() });
const rows = store.rows;

/**
 * The model a served id names. ai-kit reports the link that answered as
 * `provider/model` («groq/openai/gpt-oss-120b») while the chain lists
 * models alone; counted under the first, no answer ever reached its row on
 * `/models`.
 */
export function modelOf(served: string): string {
  const slash = served.indexOf("/");
  return slash > 0 && served.indexOf("/", slash + 1) > 0 ? served.slice(slash + 1) : served;
}

/**
 * Models that answer only when every stronger one is busy, and whose answers
 * the reader is told to check. `openrouter/free` routes to whichever free
 * model OpenRouter picks: seen live 2026-11-27 translating «Chunnsch au no
 * verbi hüt Abig?» as "Das Kind arbeitet auch noch heute Abend?". The owner
 * chose to keep it and warn rather than drop it.
 */
export const WEAK_FALLBACKS: readonly string[] = ["openrouter/free"];

export function isWeakFallback(served: string): boolean {
  return WEAK_FALLBACKS.includes(modelOf(served));
}

export function recordTurn(turn: ModelTurn): void {
  if (!turn.model || turn.model === "unknown") return;
  turn = { ...turn, model: modelOf(turn.model) };
  const row = rows.get(turn.model) ?? fresh();
  row.answers += 1;
  if (turn.cleanFirstTry) row.clean += 1;
  if (turn.retried) row.retried += 1;
  row.times.push(Math.max(0, Math.round(turn.ms)));
  if (row.times.length > MAX_TIMES) row.times.shift();
  rows.set(turn.model, row);
}

export type ModelStat = {
  model: string;
  answers: number;
  cleanRate: number;
  retried: number;
  medianMs: number | null;
  /** Times it was tried and skipped (timed out, rate-limited, empty, error). */
  failures: number;
  /** Of every time it was tried, how often it answered. Null before it was tried. */
  reliability: number | null;
  lastFailure: FailureKind | null;
  /** The vendor's last refusal, redacted. Owner page only; `/models` never shows it. */
  lastMessage: string;
};

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export function modelStats(): { since: number; models: ModelStat[] } {
  return {
    since: store.since,
    models: [...rows.entries()].map(([model, r]) => ({
      model,
      answers: r.answers,
      cleanRate: r.answers ? r.clean / r.answers : 0,
      retried: r.retried,
      medianMs: median(r.times),
      failures: r.failures,
      reliability: r.answers + r.failures ? r.answers / (r.answers + r.failures) : null,
      lastFailure: r.lastFailure,
      lastMessage: r.lastMessage,
    })),
  };
}

/**
 * Whole turns: did the reader get an answer, from any model, or the error.
 * The number that says whether the chat WORKS, read from `/api/health`
 * without sending a single test message. Since this process started.
 */
export function recordOutcome(answered: boolean): void {
  const turns = (store.turns ??= { answered: 0, failed: 0 });
  if (answered) turns.answered += 1;
  else turns.failed += 1;
}

export function turnOutcomes(): { answered: number; failed: number; since: number } {
  return { ...(store.turns ?? { answered: 0, failed: 0 }), since: store.since };
}

/** Test seam. */
export function resetModelStats(): void {
  rows.clear();
  store.turns = { answered: 0, failed: 0 };
  store.since = Date.now();
}
