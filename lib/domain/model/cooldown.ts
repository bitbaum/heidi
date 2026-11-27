import { createLinkCooldown, linkId, type Link, type LinkCooldown } from "@bitbaum/ai-kit";

/**
 * Which models just said "busy", and until when — ai-kit's cooldown, one per
 * process.
 *
 * WHY. Measured live 2026-11-26: after about three turns every free model was
 * rate-limited, and each later turn re-asked all eight from the top, got eight
 * refusals and failed in 0.3 s. The refusals already said how long they last
 * («try again in 3.6s»); ai-kit's cooldown remembers that, so a turn skips a
 * link that cannot answer yet, and `briefWait` can tell a wait of seconds
 * (worth sitting out) from a spent day (not).
 *
 * On `globalThis` for the reason `stats.ts` is: Next bundles routes apart,
 * and two copies would each remember half.
 */
const KEY = Symbol.for("heidi.link-cooldown");
export const linkCooldown: LinkCooldown = ((globalThis as Record<symbol, LinkCooldown | undefined>)[KEY] ??= createLinkCooldown());

/** Worth waiting for: the per-minute window, not a spent day. */
export const MAX_WAIT_MS = 20_000;

/**
 * When EVERY link of the chain is cooling and the first comes back within
 * `MAX_WAIT_MS`: how long until it does. Otherwise null — either something
 * can be tried now, or nothing returns soon enough to keep a reader waiting.
 */
export function briefWait(chain: readonly Link[], cooling: { link: string; until: number }[], now = Date.now()): number | null {
  if (chain.length === 0) return null;
  const until = new Map(cooling.map((c) => [c.link, c.until]));
  const back = chain.map((l) => until.get(linkId(l)) ?? 0);
  if (back.some((t) => t <= now)) return null;
  const soonest = Math.min(...back) - now;
  return soonest > 0 && soonest <= MAX_WAIT_MS ? soonest : null;
}
