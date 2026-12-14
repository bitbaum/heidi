import { and, eq, gt, ne, sql } from "drizzle-orm";
import { SPEND_WINDOW_MS } from "../../config/spend.ts";
import { db } from "../../db/index.ts";
import { spendLedger } from "../../db/schema.ts";

/**
 * THE FRANC METER: reserve, then commit (`spend_ledger`).
 *
 * WHY RESERVE FIRST. What a model call costs is known only after it answers.
 * Checking the total before and adding after lets two requests that arrive
 * together both see room and both spend it. So the most the work can cost is
 * written down BEFORE it runs (a hold), under a lock on the person, and only
 * if the last thirty days' rows plus that hold stay within the cap. After the
 * work the hold becomes what it did cost. A hold nobody settled (the process
 * died mid-call) keeps counting in full until it leaves the window: the
 * meter can err towards refusing, never towards spending.
 *
 * THE WINDOW SLIDES: the last thirty days from now, not a calendar month and
 * not a block of the pass. Nothing a person does resets it: not renewing,
 * not a gift or invite days added on top, not switching between Plus and Max.
 *
 * Takes a database like `passCodesOn`, so a test hands it an in-process
 * Postgres built from the migration files.
 */
export type SpendKind = "chat" | "writing" | "tone" | "speaking" | "reading" | "table" | "voice" | "dictation";

export type Reservation =
  | { ok: true; id: string; spent: number }
  /** `resetsAt`: when the oldest spending in the window leaves it, so there is room again. */
  | { ok: false; spent: number; resetsAt: Date };

export type SpendState = { spent: number; resetsAt: Date | null };

/** Who pays for the rows: Heidi (francs) or the reader's own key (dollars). A window counts one payer only. */
export type Payer = "heidi" | "own-key";

export function spendMeterOn(database: typeof db) {
  type Tx = Parameters<Parameters<typeof database.transaction>[0]>[0];

  async function windowOf(reader: Tx | typeof database, actorId: string, now: Date, payer: Payer = "heidi"): Promise<SpendState> {
    const since = new Date(now.getTime() - SPEND_WINDOW_MS);
    const [row] = await reader
      .select({ spent: sql<string | number>`coalesce(sum(${spendLedger.micro}), 0)`, oldest: sql<Date | string | null>`min(${spendLedger.createdAt})` })
      .from(spendLedger)
      .where(and(eq(spendLedger.actorId, actorId), eq(spendLedger.payer, payer), gt(spendLedger.createdAt, since), ne(spendLedger.state, "released")));
    return { spent: Number(row?.spent ?? 0), resetsAt: row?.oldest ? new Date(new Date(row.oldest).getTime() + SPEND_WINDOW_MS) : null };
  }

  return {
    /** What this person's last thirty days come to, holds included. */
    state: (actorId: string, now: Date = new Date(), payer: Payer = "heidi") => windowOf(database, actorId, now, payer),

    /**
     * Hold `micro` for this person if the window still has room for it under
     * `cap`. One transaction: the person is locked first, and the sum is read
     * after the lock, so of two requests the second one sees the first one's
     * hold.
     */
    async reserve(
      actorId: string,
      kind: SpendKind,
      micro: number,
      cap: number,
      now: Date = new Date(),
      opts: { payer?: Payer; tier?: string } = {},
    ): Promise<Reservation> {
      const amount = Math.max(0, Math.ceil(micro));
      const payer = opts.payer ?? "heidi";
      return database.transaction(async (tx) => {
        await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${`spend:${payer}:${actorId}`}, 0))`);
        const window = await windowOf(tx, actorId, now, payer);
        if (window.spent + amount > cap) return { ok: false, spent: window.spent, resetsAt: window.resetsAt ?? new Date(now.getTime() + SPEND_WINDOW_MS) } as const;
        const [row] = await tx.insert(spendLedger).values({ actorId, kind, micro: amount, state: "held", payer, tier: opts.tier ?? null, createdAt: now }).returning({ id: spendLedger.id });
        return { ok: true, id: row!.id, spent: window.spent + amount } as const;
      });
    },

    /**
     * The work is over: the hold becomes what it cost. 0 releases it. Settles
     * once; a second call for the same hold changes nothing. The cost is
     * written as measured even where it is more than the hold (the hold is
     * sized so that it is not, `price.ts` `holdMicro`): a ledger that hid an
     * overrun would let the next request through on a wrong total.
     */
    async settle(id: string, actualMicro: number, now: Date = new Date(), models: readonly string[] = []): Promise<void> {
      const actual = Math.max(0, Math.ceil(actualMicro));
      await database
        .update(spendLedger)
        .set({ micro: actual, state: actual > 0 ? "committed" : "released", settledAt: now, models: models.length ? [...new Set(models)].join(",").slice(0, 500) : null })
        .where(and(eq(spendLedger.id, id), eq(spendLedger.state, "held")));
    },
  };
}

export type SpendMeter = ReturnType<typeof spendMeterOn>;

export const spendMeter: SpendMeter = spendMeterOn(db);
