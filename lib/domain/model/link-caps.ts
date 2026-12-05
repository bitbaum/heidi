import { linkId, type Link } from "@bitbaum/ai-kit";

/**
 * How many output tokens one link may be ASKED for.
 *
 * WHY. Groq counts the `max_tokens` a request asks for against the model's
 * output-tokens-per-minute budget BEFORE it writes a word. A translation asks
 * for 1,400; `qwen/qwen3.8-27b` has an OTPM limit of 1,000, so that link
 * answered «429 size … Limit 1000, Requested 1400» on every translation, a
 * refusal no wait can fix (ai-kit rightly does not cool a "size" 429). One
 * `maxTokens` for the whole chain cannot be right for links with different
 * limits, so each link gets its own ceiling.
 *
 * Seeded with what the journal showed (2026-12-04), and LEARNED from any
 * later refusal that names a limit, so the next model with a small budget
 * costs one failed link once, not every turn.
 *
 * On `globalThis` for the reason `cooldown.ts` is.
 */
const KEY = Symbol.for("heidi.link-caps");
const learned: Map<string, number> = ((globalThis as Record<symbol, Map<string, number> | undefined>)[KEY] ??= new Map([["groq/qwen/qwen3.8-27b", 1000]]));

/** Below this a reasoning link spends the whole budget thinking and answers empty (ai-kit's own note). */
const FLOOR = 256;

/** The most `requested` may be for this link. */
export function capFor(link: Link, requested: number | undefined): number | undefined {
  if (requested === undefined) return requested;
  const limit = learned.get(linkId(link));
  return limit === undefined ? requested : Math.max(FLOOR, Math.min(requested, limit));
}

/** Read «output tokens per minute (OTPM): Limit 1000, Requested 1400» from a refusal and remember the limit. */
export function learnCap(link: Link, message: string): boolean {
  const m = /output tokens per minute[^:]*:\s*Limit\s+(\d+)/i.exec(message);
  if (!m) return false;
  const limit = Number(m[1]);
  if (!Number.isFinite(limit) || limit < FLOOR) return false;
  learned.set(linkId(link), limit);
  return true;
}

/**
 * The chain cut into runs of consecutive links that take the same ceiling, so
 * each run is one ordinary ai-kit call with one honest `maxTokens`. The order
 * of the chain is untouched.
 */
export function runsByCap(chain: readonly Link[], requested: number | undefined): { chain: Link[]; maxTokens: number | undefined }[] {
  const runs: { chain: Link[]; maxTokens: number | undefined }[] = [];
  for (const link of chain) {
    const maxTokens = capFor(link, requested);
    const last = runs[runs.length - 1];
    if (last && last.maxTokens === maxTokens) last.chain.push(link);
    else runs.push({ chain: [link], maxTokens });
  }
  return runs;
}
