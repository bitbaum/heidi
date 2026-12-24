import { linkId, type Link } from "@bitbaum/ai-kit";
import { countsRequests, withoutSpentPool } from "./free-pool.ts";
import { isWeakFallback } from "./stats.ts";

/**
 * Which links of the free chain are worth asking FIRST, from what they just did.
 *
 * WHY (DHE-19). The UI's turn walked the chain in a fixed order and paid for
 * every dead link on every turn: `nemotron-3.5-lightning:free` answered "200
 * with empty content (finish_reason: length)" after 15-20 s, 24 times in one
 * QA walk, `openrouter/free` empty 13 times, and a turn that reached the one
 * link that worked had already spent 25-89 s on the ones that did not.
 * ai-kit's cooldown only remembers rate limits (429/404); an empty answer or a
 * timeout cooled nothing.
 *
 * Process-local on purpose, like `cooldown.ts`: a latency cache, not a ledger.
 * A restart forgets it and costs one slow turn.
 */

/**
 * Links that must never be asked, by model id.
 *
 * `nvidia/nemotron-3-super-120b-a12b:free` answers 404 «This model is
 * unavailable for free. The paid version is available…» (journal 2026-12-05
 * 01:55). Its paid twin is NOT a replacement here: this chain is free only.
 */
export const DROPPED_MODELS: readonly string[] = ["nvidia/nemotron-3-super-120b-a12b:free"];

export const isDropped = (model: string): boolean => DROPPED_MODELS.includes(model);

type Row = { ewma: number | null; strikes: number; benchedUntil: number };
const KEY = Symbol.for("heidi.link-health");
const rows: Map<string, Row> = ((globalThis as Record<symbol, Map<string, Row> | undefined>)[KEY] ??= new Map());

const ALPHA = 0.3;
/** How long a link that answered empty, errored or timed out sits out; doubles with each strike in a row. */
// An empty answer is a model that spends its budget thinking: that does not fix itself in a minute. A timeout or a 5xx may be a blip.
const BENCH_MS = { empty: 10 * 60_000, timeout: 60_000, error: 30_000 } as const;
const BENCH_MAX_MS = 30 * 60_000;

/** The link served: remember how long it took, and forgive it. */
export function recordServed(link: Link, ms: number): void {
  const id = linkId(link);
  const row = rows.get(id) ?? { ewma: null, strikes: 0, benchedUntil: 0 };
  row.ewma = row.ewma === null ? ms : row.ewma * (1 - ALPHA) + ms * ALPHA;
  row.strikes = 0;
  row.benchedUntil = 0;
  rows.set(id, row);
}

/**
 * The link did not serve. "busy" is NOT handled here: `linkCooldown` already
 * keeps a rate-limited link out for exactly the window its refusal named.
 */
export function recordFailed(link: Link, kind: string, now = Date.now()): void {
  if (kind !== "empty" && kind !== "timeout" && kind !== "error") return;
  const id = linkId(link);
  const row = rows.get(id) ?? { ewma: null, strikes: 0, benchedUntil: 0 };
  row.strikes += 1;
  const base = BENCH_MS[kind];
  row.benchedUntil = now + Math.min(BENCH_MAX_MS, base * 2 ** (row.strikes - 1));
  rows.set(id, row);
}

export function latencyOf(link: Link): number | null {
  return rows.get(linkId(link))?.ewma ?? null;
}

/** For tests. */
export function resetLinkHealth(): void {
  rows.clear();
}

const tierOf = (link: Link): number => (link.provider.paid ? 1 : isWeakFallback(link.model) ? 2 : 0);

/**
 * The links to try this turn, in order.
 *
 *  - dropped models never;
 *  - links cooling from a rate limit, or benched after an empty/timeout/error,
 *    are SKIPPED, not re-asked — unless that would leave nothing, in which case
 *    the rate-limited ones are tried again, soonest first (they refuse fast),
 *    or else all of them, the first back first (a stale memory must never be the
 *    reason nothing is tried);
 *  - the strong free links first, then a paid fallback if one is opted in, then
 *    the weak router, as the chain arranged them; inside a tier by the
 *    course's Swiss German rating (`opts.standing`, lower is better: best to
 *    worst), and only between links the rating cannot tell apart by the
 *    smoothed time a link took to serve (an unproven link ranks behind the
 *    fast ones and ahead of the slow, in its own chain order);
 *  - `pin` keeps the reader's picked model first.
 */
export function plan(
  chain: readonly Link[],
  cooling: readonly { link: string; until: number }[],
  opts: { now?: number; pin?: string; standing?: (model: string) => number } = {},
): Link[] {
  const now = opts.now ?? Date.now();
  const until = new Map(cooling.map((c) => [c.link, c.until]));
  const back = (l: Link): number => Math.max(until.get(linkId(l)) ?? 0, rows.get(linkId(l))?.benchedUntil ?? 0);
  const seen = new Set<string>();
  // Each link once: the same model twice in a pass is the same refusal twice.
  const alive = withoutSpentPool(chain, now).filter((l) => !isDropped(l.model) && !seen.has(linkId(l)) && !!seen.add(linkId(l)));
  const open = alive.filter((l) => back(l) <= now);
  if (open.length === 0) {
    // Everything is out. A rate-limited link refuses in a fraction of a second,
    // so those are all worth another look, soonest first; a benched one (empty,
    // timed out) costs ~10 s to ask again, so it is asked only when nothing
    // else is left, and then only the one coming back first.
    const benched = (l: Link) => (rows.get(linkId(l))?.benchedUntil ?? 0) > now;
    // Where a refusal costs one of the day's requests, a busy link is left alone until it is back (`free-pool.ts`).
    const busy = (l: Link) => (until.get(linkId(l)) ?? 0) > now;
    const worth = alive.filter((l) => !(countsRequests(l) && busy(l)));
    const cooling = worth.filter((l) => !benched(l)).sort((a, b) => back(a) - back(b));
    if (cooling.length > 0) return cooling;
    // Nothing else is left: all of them, the first back first. The turn's own
    // clock (`turn-walk.ts`) bounds what that costs.
    return [...worth].sort((a, b) => back(a) - back(b));
  }
  const rank = new Map(open.map((l, i) => [linkId(l), i]));
  const score = (l: Link) => latencyOf(l) ?? 3000 + (rank.get(linkId(l)) ?? 0) * 500;
  const stand = (l: Link) => opts.standing?.(l.model) ?? 0;
  const sorted = [...open].sort((a, b) => tierOf(a) - tierOf(b) || stand(a) - stand(b) || score(a) - score(b) || (rank.get(linkId(a)) ?? 0) - (rank.get(linkId(b)) ?? 0));
  const pinned = opts.pin ? sorted.find((l) => l.model === opts.pin && tierOf(l) === 0) : undefined;
  return pinned ? [pinned, ...sorted.filter((l) => l !== pinned)] : sorted;
}
