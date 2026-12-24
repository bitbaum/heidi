import { ChainExhaustedError, type Link } from "@bitbaum/ai-kit";
import { recordServed } from "./link-health.ts";

/**
 * One model call for a turn, walked link by link with a clock.
 *
 * ai-kit's own walk gives every link the same long timeout (25 s here) and no
 * total, so a chain of dead links costs links x 25 s: turns of 25-89 s in the
 * DHE-19 QA walk, long after the reader's client had given up. This walks the
 * links itself, one `attempt` each, so that:
 *
 *  - a link gets `linkMs` and is aborted when it is slow; the LAST link
 *    standing gets everything that is left of the budget (up to `lastMs`),
 *    because abandoning the only link that might answer helps nobody;
 *  - the whole walk ends at `budgetMs`, so the client's window can be longer
 *    than the server's by construction;
 *  - how long a link took to serve is remembered (`link-health.ts`), which is
 *    what orders the next turn.
 *
 * Failures are reported by `attempt` (ai-kit's `onLinkFailure`), as before.
 */
export const LINK_MS = 10_000;
export const LAST_MS = 25_000;
/** For a link that thinks before it writes (`link-caps.thinksFirst`): its first word took 11 s where `LINK_MS` stops at 10. */
export const THINKING_MS = 20_000;
/** Below this a link is not worth starting: the answer cannot arrive. */
const MIN_MS = 2_000;

export async function walkWithBudget<T>({
  links,
  budgetMs,
  linkMs = LINK_MS,
  lastMs = LAST_MS,
  attempt,
  fatal,
  now = Date.now,
}: {
  links: readonly Link[];
  budgetMs: number;
  linkMs?: number | ((link: Link) => number);
  lastMs?: number;
  attempt: (link: Link, timeoutMs: number) => Promise<T>;
  /** An error that ends the walk at once (a cancelled request, a picture nobody can read, text already shown). */
  fatal: (error: unknown) => boolean;
  now?: () => number;
}): Promise<T> {
  const deadline = now() + budgetMs;
  const failures: { link: Link; message: string }[] = [];
  for (let i = 0; i < links.length; i++) {
    const link = links[i];
    const left = deadline - now();
    // The first link is always asked, however short the budget is.
    if (i > 0 && left < MIN_MS) break;
    const last = i === links.length - 1;
    const timeoutMs = Math.max(MIN_MS, Math.min(left, last ? lastMs : typeof linkMs === "function" ? linkMs(link) : linkMs));
    const started = now();
    try {
      const result = await attempt(link, timeoutMs);
      recordServed(link, now() - started);
      return result;
    } catch (error) {
      if (fatal(error)) throw error;
      failures.push(...(error instanceof ChainExhaustedError ? error.failures : [{ link, message: error instanceof Error ? error.message : String(error) }]));
    }
  }
  throw new ChainExhaustedError(failures);
}
