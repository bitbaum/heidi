import { createHash, randomInt } from "node:crypto";
import { and, eq, isNull, sql } from "drizzle-orm";
import type { Entitlement } from "@bitbaum/paykit/checkout";
import { db } from "../db/index.ts";
import { passCodes } from "../db/schema.ts";
import { grantDays } from "./grants.ts";

/**
 * Pass codes: a pass somebody paid for where Heidi cannot see the payment.
 *
 * WHY THEY EXIST. The only payment Heidi can settle by itself is a Bitcoin
 * invoice on OrangeCat. An organisation that wants passes for twenty people
 * pays in francs, by bank transfer, to the person who runs Heidi. So the
 * owner issues one code per person, and each person redeems theirs on /pass.
 *
 * WHAT A CODE GIVES. Its days, added to the end of whatever the person holds
 * (`grants.ts`, `grantDays`): the end moves later and the plan is never
 * lowered, so somebody on Max who redeems a code stays on Max. The same
 * function grants a gift and an invite reward. A code moves no money and asks
 * no provider anything, which is why the rest is here: making a code, keeping
 * its hash, and granting it once.
 *
 * A GIFT IS A CODE TOO (`gifts.ts`): `source` `gift`, bought by somebody for
 * somebody else. It is redeemed here like any other, until its `redeem_by`
 * day, and not once it was refunded.
 *
 * WHAT A CODE IS. Sixteen characters from an alphabet without the letters
 * that are misread from a phone screen (I, L, O, U): 80 bits, written in four
 * groups. It is shown once, to the owner. The table keeps its SHA-256, so a
 * copy of the table is not a list of passes. A code this long cannot be
 * guessed; the rate limit on redeeming is there for the database, not for the
 * secret.
 */

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const LENGTH = 16;

/** How many codes one request may issue, how long a pass may run, how long a label may be. */
export const MAX_CODES = 200;
export const MAX_DAYS = 366;
export const MAX_LABEL = 80;

export function newCode(): string {
  let code = "";
  for (let i = 0; i < LENGTH; i++) code += ALPHABET[randomInt(ALPHABET.length)];
  return code;
}

/** The code as a person reads and types it: four groups of four. */
export function formatCode(code: string): string {
  return code.match(/.{1,4}/g)?.join("-") ?? code;
}

/**
 * What somebody typed, as the code it means; null when it cannot be one.
 *
 * Forgiving on purpose, because it is copied by hand from an email or read
 * aloud: case, spaces and dashes do not matter, and the three letters the
 * alphabet leaves out are read as the digit they look like.
 */
export function normaliseCode(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.length > 64) return null;
  const code = raw
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
  if (code.length !== LENGTH) return null;
  for (const c of code) if (!ALPHABET.includes(c)) return null;
  return code;
}

/** What the table keeps instead of the code. */
export function codeId(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

export type MintInput = { count: number; days: number; label: string; createdBy: string };

/** The request as numbers and a label, or null when it is not one the owner can have meant. */
export function readMint(raw: unknown): Omit<MintInput, "createdBy"> | null {
  const v = (raw ?? {}) as Record<string, unknown>;
  const count = Number(v.count);
  const days = Number(v.days);
  const label = typeof v.label === "string" ? v.label.trim() : "";
  if (!Number.isInteger(count) || count < 1 || count > MAX_CODES) return null;
  if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS) return null;
  if (!label || label.length > MAX_LABEL) return null;
  return { count, days, label };
}

export type RedeemOutcome =
  | { outcome: "granted"; entitlement: Entitlement }
  /** Not a code, or not one of ours. The same answer for both. */
  | { outcome: "unknown" }
  /** Redeemed already; or a gift past its last day or refunded, which can no longer be redeemed either. */
  | { outcome: "used" };

export type Batch = { label: string; days: number; issued: number; redeemed: number; createdAt: string };

/** The codes on a given database: the app's own, or a test's. */
export function passCodesOn(database: typeof db) {
  return {
    /** New codes, formatted for reading. This return value is the only place they exist. */
    async mint(input: MintInput): Promise<string[]> {
      const codes = Array.from({ length: input.count }, newCode);
      await database.insert(passCodes).values(
        codes.map((code) => ({
          id: codeId(code),
          hint: code.slice(-4),
          days: input.days,
          label: input.label,
          createdBy: input.createdBy,
        })),
      );
      return codes.map(formatCode);
    },

    /**
     * One transaction, in the shape of `settleOnce` in `store.ts`. The UPDATE
     * claims the code only where `redeemed_at` is still null, so of two
     * requests arriving together one gets the row and the other is told it
     * is used. The entitlement row is locked before it is read, so a code
     * and a payment by the same person add up instead of overwriting.
     */
    async redeem(actorId: string, raw: unknown, now: Date = new Date()): Promise<RedeemOutcome> {
      const code = normaliseCode(raw);
      if (!code) return { outcome: "unknown" };
      const id = codeId(code);
      return database.transaction(async (tx) => {
        const [claimed] = await tx
          .update(passCodes)
          // A gift's recipient address was only for sending it: it goes once the gift is redeemed.
          .set({ redeemedBy: actorId, redeemedAt: now, recipientEmail: null })
          .where(
            and(
              eq(passCodes.id, id),
              isNull(passCodes.redeemedAt),
              isNull(passCodes.refundedAt),
              sql`(${passCodes.redeemBy} is null or ${passCodes.redeemBy} > ${now.toISOString()}::timestamptz)`,
            ),
          )
          .returning({ days: passCodes.days, source: passCodes.source });
        if (!claimed) {
          const [known] = await tx.select({ id: passCodes.id }).from(passCodes).where(eq(passCodes.id, id));
          return { outcome: known ? "used" : "unknown" } as const;
        }
        // The end moves later, the plan is never lowered (`grants.ts`): Max stays Max.
        const next = await grantDays(tx, { actorId, source: claimed.source === "gift" ? "gift" : "code", ref: id, days: claimed.days }, now);
        if (!next) return { outcome: "used" } as const;
        return { outcome: "granted", entitlement: next } as const;
      });
    },

    /** What has been issued and how much of it is used, newest first. No code and no person. */
    async batches(): Promise<Batch[]> {
      const rows = await database
        .select({
          label: passCodes.label,
          days: passCodes.days,
          issued: sql<number>`count(*)::int`,
          redeemed: sql<number>`count(${passCodes.redeemedAt})::int`,
          createdAt: sql<Date | string>`min(${passCodes.createdAt})`,
        })
        .from(passCodes)
        .groupBy(passCodes.label, passCodes.days)
        .orderBy(sql`min(${passCodes.createdAt}) desc`);
      return rows.map((r) => ({ ...r, createdAt: new Date(r.createdAt).toISOString() }));
    },
  };
}

export const codes = passCodesOn(db);
