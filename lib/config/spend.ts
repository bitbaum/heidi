import type { Tier } from "../pay/tier.ts";

/**
 * THE FRANC CAP: the most one paying person's model calls may cost Heidi in
 * any thirty days (the CFO's meter, decided 2026-12-06 with the launch
 * prices).
 *
 *   Heidi Plus   CHF 1.80   (also a Heidi Pass, a gift and invite days:
 *                            everything that is not Max gives what Plus gives,
 *                            `tierOfPlan`)
 *   Heidi Max    CHF 2.95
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

/** The cap of a tier in millionths of a franc; 0 for free, which never reserves. */
export function spendCapMicro(tier: Tier): number {
  return tier === "free" ? 0 : CAP_MICRO[tier];
}
