import type { LimitResult, LimitRule } from "@bitbaum/limitkit";
import type { Run } from "../db/run.ts";

/**
 * A limit that survives a deploy and follows the person: the count for one
 * key, kept in Postgres.
 *
 * WHY NOT A `Store` FOR LIMITKIT. Its store is the seam for exactly this, but
 * its two methods are synchronous (`get` returns the state, not a promise)
 * and a database cannot answer synchronously. So the algorithm is restated
 * here over a counter, and limitkit keeps the in-memory half
 * (`lib/domain/limits.ts` says who gets which).
 *
 * THE SHAPE: A SLIDING WINDOW FROM TWO COUNTERS. Time is cut into buckets one
 * window long. A key has at most two live rows: the bucket now and the one
 * before. The use in the trailing window is estimated as
 *
 *     current + previous × (the share of the previous bucket still inside)
 *
 * which is the standard approximation: never more than `limit` in a bucket,
 * no doubling at a boundary the way a plain fixed window allows, and no list
 * of timestamps to store. A hit is allowed when a WHOLE place is free
 * (`fits`), which keeps the estimate on the strict side of the exact count. limitkit's in-memory window keeps every hit; a row
 * per hit in a shared Postgres on a small box is what this avoids.
 *
 * ONE STATEMENT PER REQUEST. Read both counters, decide, and count the hit
 * only when it is allowed, in a single round trip. A refused request counts
 * nothing, as in limitkit: a refusal must not extend its own punishment. The
 * conditional update takes the row lock, so two requests at once cannot both
 * take the last place of a bucket.
 *
 * Pure except for `run`, which is the database (`lib/db/run.ts`): the pool
 * in the app, an in-process Postgres in the tests.
 */


export type Counters = { current: number; previous: number };

/** The start of the bucket `now` falls in. */
export function bucketOf(rule: Pick<LimitRule, "windowMs">, now: number): number {
  return now - (now % rule.windowMs);
}

/** How much of the previous bucket is still inside the trailing window: 1 at a bucket's start, 0 at its end. */
export function carry(rule: Pick<LimitRule, "windowMs">, now: number): number {
  return 1 - (now - bucketOf(rule, now)) / rule.windowMs;
}

/** The use in the trailing window, from the two counters. */
export function used(rule: LimitRule, counters: Counters, now: number): number {
  return counters.current + counters.previous * carry(rule, now);
}

/**
 * Is there a whole place free? The estimate is a fraction (4.6 of 5), and a
 * hit is a whole one, so a hit is allowed only when it fits entirely. Read
 * the other way (allow while the estimate is under the limit) the previous
 * bucket's hits would start coming back the instant the bucket turned.
 */
export function fits(rule: LimitRule, counters: Counters, now: number): boolean {
  return used(rule, counters, now) <= rule.limit - 1;
}

/**
 * When a refused key may try again: the moment a whole place is free.
 * Derived from the counters, never a guess (limitkit's own rule).
 */
export function opensAt(rule: LimitRule, counters: Counters, now: number): number {
  const start = bucketOf(rule, now);
  const { current, previous } = counters;
  const room = rule.limit - 1;
  if (current <= room && previous > 0) {
    // current + previous × (1 − t/window) ≤ limit − 1, solved for t.
    const t = rule.windowMs * (1 - (room - current) / previous);
    return Math.max(now + 1, Math.ceil(start + t));
  }
  // This bucket is full. In the next one it is the "previous" and fades.
  const fade = current > 0 ? rule.windowMs * (1 - room / current) : 0;
  return Math.max(now + 1, Math.ceil(start + rule.windowMs + Math.max(0, fade)));
}

/** The answer in limitkit's shape, so a route and its headers do not care which store counted. */
export function resultOf(rule: LimitRule, before: Counters, allowed: boolean, now: number): LimitResult {
  const after = allowed ? { ...before, current: before.current + 1 } : before;
  const resetAt = allowed ? now : opensAt(rule, before, now);
  return {
    allowed,
    limit: rule.limit,
    remaining: Math.max(0, Math.floor(rule.limit - used(rule, after, now))),
    resetAt,
    retryAfterSeconds: allowed ? 0 : Math.max(1, Math.ceil((resetAt - now) / 1000)),
  };
}

/**
 * $1 key · $2 this bucket · $3 the one before · $4 carry · $5 limit.
 *
 * `seen` is read before the write (a data-modifying CTE does not change what
 * the rest of the statement sees), so the counters returned are the ones the
 * decision was made on. `hit` returns a row only when the hit was counted.
 */
const HIT = `
with seen as (
  select coalesce(max(count) filter (where bucket = $2), 0) as current,
         coalesce(max(count) filter (where bucket = $3), 0) as previous
    from rate_limits where key = $1 and bucket in ($2, $3)
), hit as (
  insert into rate_limits (key, bucket, count)
  select $1, $2, 1 from seen where seen.current + seen.previous * $4::float8 <= $5 - 1
  on conflict (key, bucket) do update set count = rate_limits.count + 1
    where rate_limits.count + (select previous from seen) * $4::float8 <= $5 - 1
  returning count
)
select seen.current, seen.previous, (select count(*) from hit)::int as counted from seen`;

/** May `key` take another hit now? Counts it when it may. One round trip. */
export async function hit(run: Run, rule: LimitRule, key: string, now: number = Date.now()): Promise<LimitResult> {
  const bucket = bucketOf(rule, now);
  const [row] = await run(HIT, [key, bucket, bucket - rule.windowMs, carry(rule, now), rule.limit]);
  const before = { current: Number(row?.current ?? 0), previous: Number(row?.previous ?? 0) };
  return resultOf(rule, before, Number(row?.counted ?? 0) > 0, now);
}

/**
 * How long a counter is kept. Far longer than the longest window (ten
 * minutes), so the sweep can never remove a row a decision still reads.
 */
export const KEEP_MS = 24 * 60 * 60_000;

/** Remove counters nobody can read any more. One indexed range delete. */
export async function sweep(run: Run, now: number = Date.now()): Promise<void> {
  await run(`delete from rate_limits where bucket < $1`, [now - KEEP_MS]);
}

/** At most one sweep per `everyMs` in this process; tells the caller when it is due. */
export function sweepDue(state: { last: number }, now: number, everyMs: number = 60 * 60_000): boolean {
  if (now - state.last < everyMs) return false;
  state.last = now;
  return true;
}
