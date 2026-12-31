import type { AskResult, Link } from "@bitbaum/ai-kit";
import { VARIETY } from "../../variety/active.ts";
import { askModel, type AskModelOptions } from "./ask.ts";
import { mayCorrect } from "./chain.ts";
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
 * asked, in its own order, when the strong ones are out for longer or fail.
 * A chain with a paid link, or a reader's own key, is asked as it is.
 */
const strong = (link: Link) => mayCorrect(link, VARIETY);

type Doors = { ask: typeof askModel; benchedUntil: (link: Link) => number; now: () => number; wait: (ms: number) => Promise<void> };
const REAL: Doors = {
  ask: askModel,
  benchedUntil: (link) => turnMemory.benchedUntil(link),
  now: Date.now,
  wait: (ms) => new Promise((done) => setTimeout(done, ms)),
};

export function patientAsk(patienceMs: number, doors: Doors = REAL): (options: AskModelOptions) => Promise<AskResult> {
  let left = patienceMs;
  return async (options) => {
    const { chain, signal } = options;
    if (!chain) return doors.ask(options);
    const best = chain.some((link) => link.provider.paid) ? [] : chain.filter(strong);
    if (best.length === 0 || best.length === chain.length) return doors.ask(options);
    for (const last of [false, true]) {
      const back = Math.min(...best.map(doors.benchedUntil)) - doors.now();
      if (back > left) break;
      if (back > 0) {
        left -= back;
        await doors.wait(back);
      } else if (last) break; // It failed without naming a wait: asking again says the same.
      try {
        return await doors.ask({ ...options, chain: best });
      } catch (error) {
        if (signal?.aborted) throw error;
      }
    }
    return doors.ask({ ...options, chain: chain.filter((link) => !strong(link)) });
  };
}
