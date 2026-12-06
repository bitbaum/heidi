import type { Run } from "../db/run.ts";

/**
 * What a pass holder has used of the current block's allowance, kept in
 * Postgres (`usage_meter`, `drizzle/0031_usage_meter.sql`).
 *
 * `take` is for a unit known before the work is done (one dictation clip): it
 * counts the unit only if it fits, in one statement, so two requests at once
 * cannot both take the last place. `add` is for an amount known after (the
 * seconds of a voice clip), and `used` reads. Voice is therefore checked
 * before synthesising and charged after, and may run over by at most the one
 * clip that crossed the line; the next request is refused.
 *
 * Takes a `Run` like `limit-counter.ts`, so a test hands it a real Postgres
 * built from the migration files.
 */

/** `coach-reviews` is counted per week (`reviewPeriod`), `writing-assists`, `tone-rewrites` and `tone-checks` per UTC day (`exchange/assist.ts`, `exchange/tone.ts`), the others per block of a pass. */
export type Meter = "voice-seconds" | "dictation-clips" | "coach-reviews" | "writing-assists" | "tone-rewrites" | "tone-checks";

export async function used(run: Run, actorId: string, kind: Meter, period: string): Promise<number> {
  const [row] = await run("select amount from usage_meter where actor_id = $1 and kind = $2 and period = $3", [actorId, kind, period]);
  return Number(row?.amount ?? 0);
}

/** Count `amount` only if the total stays within `cap`. Returns whether it was counted, and the total after. */
export async function take(
  run: Run,
  actorId: string,
  kind: Meter,
  period: string,
  amount: number,
  cap: number,
): Promise<{ ok: boolean; used: number }> {
  const [row] = await run(
    `insert into usage_meter (actor_id, kind, period, amount)
     select $1, $2, $3, $4::int where $4::int <= $5::int
     on conflict (actor_id, kind, period) do update
       set amount = usage_meter.amount + $4::int, updated_at = now()
       where usage_meter.amount + $4::int <= $5::int
     returning amount`,
    [actorId, kind, period, amount, cap],
  );
  if (row) return { ok: true, used: Number(row.amount) };
  return { ok: false, used: await used(run, actorId, kind, period) };
}

/** Count `amount` whatever the total. */
export async function add(run: Run, actorId: string, kind: Meter, period: string, amount: number): Promise<void> {
  await run(
    `insert into usage_meter (actor_id, kind, period, amount) values ($1, $2, $3, $4::int)
     on conflict (actor_id, kind, period) do update set amount = usage_meter.amount + $4::int, updated_at = now()`,
    [actorId, kind, period, amount],
  );
}
