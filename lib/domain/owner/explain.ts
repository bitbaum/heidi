import { complete as kitComplete } from "@bitbaum/ai-kit";
import type { Run } from "../../db/run.ts";
import { computeReport } from "../../kits/metrics/compute.ts";
import { explainMonth, type Ask, type Explanation } from "../../kits/metrics/explain.ts";
import { llmHealth, modelChain } from "../model/chain.ts";
import { heidiFacts } from "./metrics-source.ts";

/**
 * "Explain this month" for Heidi's owner (`/manage/money/metrics`).
 *
 * COST: only when the owner presses the button, never on a timer, and only
 * on the FREE chain (`modelChain(null, env, "free")`, which holds no paid
 * link): Heidi pays nothing for it. At most `ATTEMPTS` calls per press, each
 * to a different model; the briefing itself costs no call at all.
 *
 * `maxTokens` is generous because the free reasoning models spend tokens
 * thinking before they write: at 1500 one of them returned nothing at all
 * (measured 2026-12-14).
 *
 * What a model sees is the kit's briefing of the owner's own aggregate
 * figures: totals and counts, no person, no account id, no message.
 */

export const ATTEMPTS = 3;
const TIMEOUT_MS = 45_000;

export async function explainHeidiMonth(
  run: Run,
  /** `writeIn`: how the model is told to write (the owner's words, `dictionaries/metrics.ts`); `numbers`: the Intl tag the briefing formats with. */
  how: { writeIn: string; numbers: string },
  deps: { now?: Date; env?: Record<string, string | undefined>; complete?: typeof kitComplete } = {},
): Promise<Explanation> {
  const now = deps.now ?? new Date();
  const report = computeReport(await heidiFacts(run, now), now, 12);
  const { chain, env } = modelChain(null, deps.env ?? process.env, "free");
  const complete = deps.complete ?? kitComplete;
  const answered = new Set<unknown>();
  const ask: Ask = async (messages) => {
    // A model that already answered (and invented a number) is not asked again.
    const rest = chain.filter((link) => !answered.has(link));
    if (rest.length === 0) throw new Error("no other free model left to ask");
    const result = await complete({ chain: rest, env, health: llmHealth, temperature: 0.2, maxTokens: 2000, timeoutMs: TIMEOUT_MS, app: "heidi", feature: "owner-explain", messages });
    answered.add(result.link);
    return { text: result.text, model: result.id };
  };
  return explainMonth(report, ask, { writeIn: how.writeIn, locale: how.numbers, attempts: ATTEMPTS });
}
