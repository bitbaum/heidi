import type { Tier } from "../pay/tier.ts";

/**
 * THE FRANC CAP: the most one paying person's model calls may cost Heidi in
 * any thirty days (the CFO's meter, decided 2026-12-06 with the launch
 * prices).
 *
 *   Heidi Plus   CHF 1.80   (also a Heidi Pass, a gift and invite days:
 *                            everything that is not Max is Plus, `tierOfPlan`)
 *   Heidi Max    CHF 2.95
 *
 * These are CEILINGS. Since 2026-12-14 a person's cap is the smaller of the
 * ceiling and `MODEL_SHARE` of what they actually pay (`domain/spend/cap.ts`,
 * `pay/revenue.ts`): invite days and an owner's code keep every Plus feature
 * that costs Heidi nothing, but no billed model, because nobody paid for one.
 *
 * Set against the price BEFORE VAT, so registering for VAT later changes no
 * cap and no price. They are constants on purpose: a cap that an environment
 * variable can raise is a cap nobody decided. Max's 3.90 belongs to the day
 * the strong model and the native recordings ship, and is not here.
 *
 * Free has no franc cap because free has no billed route: its ceilings are
 * the counts in `caps.ts`.
 */
export const MICRO_PER_FRANC = 1_000_000;

export const SPEND_WINDOW_DAYS = 30;
export const SPEND_WINDOW_MS = SPEND_WINDOW_DAYS * 24 * 60 * 60_000;

const CAP_MICRO = { plus: 1_800_000, max: 2_950_000 } as const;

/**
 * THE SHARE OF WHAT A PERSON PAYS that their model calls may cost Heidi
 * (owner, 2026-12-14: "we don't subsidise usage"). 12% is the CFO's Plus cap
 * against the Plus price (1.80 of 15), so a full-price Plus month gives the
 * same cap as before; an intro month, a year paid at once (spread over its
 * days) or a gift gives 12% of what it actually brought in; days nobody
 * paid for give nothing. The tier's cap above stays the ceiling either way.
 * The remaining 88% pays the card fees, VAT once registered, and the margin:
 * this number, with the prices, is the lever the owner sets margins with, on
 * `/manage/money/policy` (`domain/spend/policy.ts`). It is what holds until then.
 */
export const MODEL_SHARE = 0.12;

/** The cap of a tier in millionths of a franc; 0 for free, which never reserves. */
export function spendCapMicro(tier: Tier): number {
  return tier === "free" ? 0 : CAP_MICRO[tier];
}
