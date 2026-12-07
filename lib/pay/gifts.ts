import { createHmac } from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "../db/index.ts";
import { passCodes, payCheckouts } from "../db/schema.ts";
import { passDays } from "../config/payments.ts";
import { codeId, formatCode } from "./codes.ts";

/**
 * GIVING HEIDI: a Heidi Pass bought for somebody else.
 *
 * WHAT A GIFT IS. The same one-time pass, 30 days or a year, at the same
 * price, paid on the same rails (`service.ts`, `startCheckout` with
 * `gift`). The difference is what happens when it is paid: nothing is added
 * to the BUYER's pass. A single-use code is made instead (`pass_codes`,
 * `source` `gift`), and whoever redeems it gets the days from the day they
 * redeem (`codes.ts`, `grants.ts`). It gives what Plus gives and never
 * renews.
 *
 * THE CODE IS NOT STORED, AND THE BUYER CAN STILL SEE IT AGAIN. A code is the
 * keyed hash (HMAC-SHA-256) of the checkout's id under the server's secret,
 * written in the pass-code alphabet. The table keeps only its SHA-256, like
 * every other code, so a copy of the table is not a list of passes; the
 * buyer's own checkout page computes it again whenever they open it. One
 * checkout, one code: paying twice, or the webhook and the return page
 * arriving together, mint nothing more (`pass_codes.checkout_id` is unique).
 *
 * UNREDEEMED. A gift can be redeemed for 24 months from the day it was paid
 * (`redeem_by`). The buyer sees whether it has been redeemed (`giftsOf`),
 * never by whom. A refund marks the code (`refunded_at`), after which it no
 * longer redeems; a redeemed gift is not refunded.
 *
 * THE RECIPIENT'S ADDRESS is optional and only for sending the gift once. It
 * is removed when the gift is redeemed and when the buyer deletes their
 * account.
 */
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const LENGTH = 16;

export const GIFT_REDEEM_MONTHS = 24;
export const GIFT_MESSAGE_MAX = 280;

/** The code of the gift this checkout bought. 80 bits of the keyed hash, so it cannot be worked out from the checkout's id. */
export function giftCode(checkoutId: string, secret: string): string {
  const bytes = createHmac("sha256", secret).update(`heidi-gift:${checkoutId}`).digest();
  let code = "";
  // 256 is a multiple of 32: each byte's low five bits are one unbiased character.
  for (let i = 0; i < LENGTH; i++) code += ALPHABET[bytes[i]! & 31];
  return code;
}

export type GiftWishes = { recipientEmail?: string; message?: string; deliverAt?: string };

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

/** What the buyer asked for, bounded: an address only if it reads as one, a short message, a day to send it. */
export function readWishes(raw: unknown): GiftWishes {
  const v = (raw ?? {}) as Record<string, unknown>;
  const email = typeof v.recipientEmail === "string" ? v.recipientEmail.trim().toLowerCase() : "";
  const message = typeof v.message === "string" ? v.message.replace(/\s+/g, " ").trim().slice(0, GIFT_MESSAGE_MAX) : "";
  const deliverAt = typeof v.deliverAt === "string" && !Number.isNaN(Date.parse(v.deliverAt)) ? new Date(v.deliverAt).toISOString() : "";
  return { ...(EMAIL.test(email) ? { recipientEmail: email } : {}), ...(message ? { message } : {}), ...(deliverAt ? { deliverAt } : {}) };
}

/** The last day a gift paid on `paidAt` can be redeemed. */
export function redeemBy(paidAt: Date): Date {
  const end = new Date(paidAt);
  end.setUTCMonth(end.getUTCMonth() + GIFT_REDEEM_MONTHS);
  return end;
}

export type GiftStatus = "waiting" | "redeemed" | "refunded" | "expired";

export type GiftView = { checkoutId: string; days: number; hint: string; boughtAt: string; redeemBy: string | null; status: GiftStatus; sentTo: string | null; /** The mail to `sentTo` went out. */ delivered: boolean };

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Inside the settling transaction (`store.ts`, `settleOnce`): the paid gift
 * checkout becomes one code. Returns false when this checkout had its code
 * already.
 */
export async function mintGift(
  tx: Tx,
  checkout: { id: string; actorId: string; planId: string; gift: GiftWishes | null },
  secret: string,
  paidAt: Date,
): Promise<boolean> {
  const days = passDays(checkout.planId);
  if (!days) throw new Error("a gift checkout for a plan that is not a pass");
  const code = giftCode(checkout.id, secret);
  const wishes = checkout.gift ?? {};
  const minted = await tx
    .insert(passCodes)
    .values({
      id: codeId(code),
      hint: code.slice(-4),
      days,
      label: "gift",
      createdBy: checkout.actorId,
      source: "gift",
      buyerId: checkout.actorId,
      checkoutId: checkout.id,
      recipientEmail: wishes.recipientEmail ?? null,
      message: wishes.message ?? null,
      deliverAt: wishes.deliverAt ? new Date(wishes.deliverAt) : null,
      redeemBy: redeemBy(paidAt),
      createdAt: paidAt,
    })
    .onConflictDoNothing()
    .returning({ id: passCodes.id });
  return minted.length > 0;
}

function statusOf(row: { redeemedAt: Date | null; refundedAt: Date | null; redeemBy: Date | null }, now: Date): GiftStatus {
  if (row.refundedAt) return "refunded";
  if (row.redeemedAt) return "redeemed";
  return row.redeemBy && row.redeemBy.getTime() <= now.getTime() ? "expired" : "waiting";
}

/** The gifts on a given database: the app's own, or a test's. */
export function giftsOn(database: typeof db) {
  return {
    /** The gifts this person bought, newest first: whether each has been redeemed, never by whom. */
    async of(buyerId: string, now: Date = new Date()): Promise<GiftView[]> {
      const rows = await database.select().from(passCodes).where(and(eq(passCodes.buyerId, buyerId), eq(passCodes.source, "gift"))).orderBy(desc(passCodes.createdAt)).limit(50);
      return rows.map((row) => ({
        checkoutId: row.checkoutId ?? "",
        days: row.days,
        hint: row.hint,
        boughtAt: row.createdAt.toISOString(),
        redeemBy: row.redeemBy ? row.redeemBy.toISOString() : null,
        status: statusOf(row, now),
        sentTo: row.recipientEmail,
        delivered: row.deliveredAt !== null,
      }));
    },

    /** The gift a checkout bought, for its buyer: the code again, and where it stands. Null until it is paid. */
    async forCheckout(checkoutId: string, buyerId: string, secret: string, now: Date = new Date()): Promise<(GiftView & { code: string }) | null> {
      const [row] = await database.select().from(passCodes).where(and(eq(passCodes.checkoutId, checkoutId), eq(passCodes.buyerId, buyerId)));
      if (!row) return null;
      return {
        checkoutId,
        days: row.days,
        hint: row.hint,
        boughtAt: row.createdAt.toISOString(),
        redeemBy: row.redeemBy ? row.redeemBy.toISOString() : null,
        status: statusOf(row, now),
        sentTo: row.recipientEmail,
        delivered: row.deliveredAt !== null,
        code: formatCode(giftCode(checkoutId, secret)),
      };
    },

    /**
     * An unredeemed gift is refunded: the day is stored and the code stops
     * redeeming. The money goes back at Stripe by the owner's hand until that
     * step is wired; the date is what says it is owed. False for a gift that
     * was redeemed already, or is not this buyer's.
     */
    async markRefunded(checkoutId: string, buyerId: string, now: Date = new Date()): Promise<boolean> {
      const marked = await database
        .update(passCodes)
        .set({ refundedAt: now })
        .where(and(eq(passCodes.checkoutId, checkoutId), eq(passCodes.buyerId, buyerId), isNull(passCodes.redeemedAt), isNull(passCodes.refundedAt)))
        .returning({ id: passCodes.id });
      return marked.length > 0;
    },

    /** The gifts whose recipient is still to be written to: paid, not sent, and due. */
    async due(now: Date = new Date()) {
      const rows = await database.select().from(passCodes).where(and(eq(passCodes.source, "gift"), isNull(passCodes.deliveredAt), isNull(passCodes.redeemedAt), isNull(passCodes.refundedAt)));
      return rows.filter((row) => row.recipientEmail && row.checkoutId && (!row.deliverAt || row.deliverAt.getTime() <= now.getTime()));
    },

    async markDelivered(checkoutId: string, now: Date = new Date()): Promise<void> {
      await database.update(passCodes).set({ deliveredAt: now }).where(eq(passCodes.checkoutId, checkoutId));
    },

    /** Is this checkout a gift (so settling it must not touch the buyer's pass). */
    async isGift(checkoutId: string): Promise<boolean> {
      const [row] = await database.select({ kind: payCheckouts.kind }).from(payCheckouts).where(eq(payCheckouts.id, checkoutId));
      return row?.kind === "gift";
    },
  };
}

export const gifts = giftsOn(db);
