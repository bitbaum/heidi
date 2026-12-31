import { linkId, type AskResult, type Link } from "@bitbaum/ai-kit";
import { VARIETY } from "../../variety/active.ts";
import { askModel, type AskModelOptions } from "./ask.ts";
import { mayCorrect, quickFirst } from "./chain.ts";
import { turnMemory } from "./turn-memory.ts";

/**
 * THE STRONG MODEL, EVEN IF IT TAKES A MOMENT.
 *
 * For something kept and learned from (a whole conversation, `made/write.ts`),
 * where the next model in the chain is not good enough and the one after that
 * is slow. The strong free model allows so many words a minute, and somebody
 * who just had a path planned has used them. Asking on at once was measured
 * live on 2026-12-31: a small model wrote wrong French in 4 s, the slow links
 * took over a minute, and the strong one was free again in seconds.
 *
 * So a limit that names its wait is waited for, out of `patience`, which is
 * shared by every call of the same piece of work. The rest of the chain is
 * asked when the strong ones are out for longer or fail, the quick ones first: four times out of four
 * the slow ones cost up to a minute and the quick one wrote the answer after all (2026-12-31).
 * A chain with a paid link, or a reader's own key, is asked as it is.
 */
const strong = (link: Link) => mayCorrect(link, VARIETY);

/**
 * When a link is back: a named limit stands in the memory's `cooldown`, a fault in `benchedUntil`.
 * Reading only the second, this waited for nothing, and a test that made the value up did not see it.
 */
function backAt(link: Link): number {
  const limit = turnMemory.cooldown.cooling().find((c) => c.link === linkId(link))?.until ?? 0;
  return Math.max(limit, turnMemory.benchedUntil(link));
}

/** A model shared with others may be taken again in the moment it is free: tried this often. */
const TRIES = 3;
/** The vendor's clock and ours differ a little. */
const MARGIN_MS = 300;

type Clock = { now: () => number; wait: (ms: number) => Promise<void> };
const REAL: Clock = { now: Date.now, wait: (ms) => new Promise((done) => setTimeout(done, ms)) };

export function patientAsk(patienceMs: number, clock: Clock = REAL): (options: AskModelOptions) => Promise<AskResult> {
  let left = patienceMs;
  return async (options) => {
    const { chain, signal } = options;
    if (!chain) return askModel(options);
    const best = chain.some((link) => link.provider.paid) ? [] : chain.filter(strong);
    if (best.length === 0 || best.length === chain.length) return askModel(options);
    for (let tried = 0; tried < TRIES; tried++) {
      const back = Math.min(...best.map(backAt)) - clock.now();
      if (back > 0) {
        if (back + MARGIN_MS > left) break;
        left -= back + MARGIN_MS;
        await clock.wait(back + MARGIN_MS);
      } else if (tried > 0) break; // It failed without naming a wait: asking again says the same.
      try {
        return await askModel({ ...options, chain: best });
      } catch (error) {
        if (signal?.aborted) throw error;
      }
    }
    return askModel({ ...options, chain: quickFirst(chain.filter((link) => !strong(link))) });
  };
}
