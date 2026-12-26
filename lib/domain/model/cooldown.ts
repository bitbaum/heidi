import { linkId, type Link, type LinkCooldown } from "@bitbaum/ai-kit";
import { turnMemory } from "./turn-memory.ts";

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
// The turn memory's own (`turn-memory.ts`), read each time: a reset gives it a new one.
export const linkCooldown: LinkCooldown = {
  record: (link, error) => turnMemory.cooldown.record(link, error),
  filter: (chain) => turnMemory.cooldown.filter(chain),
  cooling: () => turnMemory.cooldown.cooling(),
};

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

/**
 * How long to sit out before ONE more pass, after a turn whose links all
 * failed — or null when waiting cannot help.
 *
 * `briefWait` only speaks when EVERY link is cooling. The journal showed the
 * common case is a mix: Groq says «busy» and the free fallbacks say
 * «error»/«empty», which cool nothing, so `briefWait` was null and the turn
 * died on the first pass although Groq's own refusal said «try again in 3 s».
 * The pass is worth it when some link was busy and none timed out (a timeout
 * already cost 25 s): wait for the soonest busy link, or `fallbackMs` when no
 * wait was named.
 */
export function retryWait(
  chain: readonly Link[],
  cooling: { link: string; until: number }[],
  kinds: readonly string[],
  fallbackMs: number,
  now = Date.now(),
): number | null {
  if (!kinds.includes("busy") || kinds.includes("timeout")) return null;
  const ids = new Set(chain.map((l) => linkId(l)));
  const waits = cooling.filter((c) => ids.has(c.link) && c.until > now).map((c) => c.until - now);
  if (waits.length === 0) return fallbackMs;
  const soonest = Math.min(...waits);
  return soonest <= MAX_WAIT_MS ? soonest : null;
}

/** How long feedback may wait for a model that is allowed to correct. */
export const CORRECTOR_WAIT_MS = 15_000;

/**
 * Feedback was asked for, and every model that may correct this course
 * (`chain.mayCorrect`) is at its per-minute limit: how long until the first is
 * back, when that is within `CORRECTOR_WAIT_MS`. Otherwise null: one is free
 * now, there is none, or it is out for longer than anybody should wait.
 *
 * WHY. Live 2026-12-25: twice in a row Zurich German feedback came from a
 * model that may not correct, because the one that may had said «try again in
 * 6 s». Somebody who asks for feedback would rather wait those seconds than
 * read praise with no corrections.
 */
export function correctorWait(correctors: readonly Link[], cooling: { link: string; until: number }[], now = Date.now()): number | null {
  if (correctors.length === 0) return null;
  const until = new Map(cooling.map((c) => [c.link, c.until]));
  const back = correctors.map((l) => until.get(linkId(l)) ?? 0);
  if (back.some((t) => t <= now)) return null;
  const soonest = Math.min(...back) - now;
  return soonest <= CORRECTOR_WAIT_MS ? soonest : null;
}

/**
 * When the first model of this chain is back, for a turn nobody answered
 * because all were taken: the earliest of the waits the vendors named and the
 * benches the turn memory set. Undefined when nothing is known, and then the
 * reader is told "later", never a guess.
 */
export function backAt(chain: readonly Link[], cooling: { link: string; until: number }[], now = Date.now()): number | undefined {
  const until = new Map(cooling.map((c) => [c.link, c.until]));
  const back = chain.map((l) => Math.max(until.get(linkId(l)) ?? 0, turnMemory.benchedUntil(l))).filter((t) => t > now);
  return back.length > 0 ? Math.min(...back) : undefined;
}
