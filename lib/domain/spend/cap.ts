import { MODEL_SHARE, spendCapMicro } from "../../config/spend.ts";
import type { Tier } from "../../pay/tier.ts";

/**
 * THE FRANC CAP OF ONE PERSON: the smaller of their tier's ceiling
 * (`spendCapMicro`) and `MODEL_SHARE` of what they pay per thirty days
 * (`lib/pay/revenue.ts`). Somebody who paid nothing gets nothing billed, so
 * Heidi never spends more on a person's model calls than they pay.
 */
export function capFromPaid(tier: Tier, paidPer30Micro: number): number {
  return Math.min(spendCapMicro(tier), Math.floor(Math.max(0, paidPer30Micro) * MODEL_SHARE));
}

/** Read what this person pays now and give their cap. A failed read is a cap of 0: refuse, never overspend. */
export async function capFor(actorId: string, tier: Tier, now: Date = new Date()): Promise<number> {
  if (tier === "free") return 0;
  const { paidPer30Micro } = await import("../../pay/revenue.ts");
  const paid = await paidPer30Micro(actorId, now).catch(() => 0);
  return capFromPaid(tier, paid);
}

export type CapOf = (actorId: string, tier: Tier, now?: Date) => Promise<number>;
