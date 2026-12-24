import { complete as kitComplete } from "@bitbaum/ai-kit";
import type { Run } from "../../db/run.ts";
import { askMetric, type AskAnswer } from "@bitbaum/adminkit/metrics";
import { computeReport } from "@bitbaum/adminkit/metrics";
import type { Ask } from "@bitbaum/adminkit/metrics";
import { llmHealth, modelChain } from "../model/chain.ts";
import { heidiFacts } from "./metrics-source.ts";

/**
 * "Ask a question" for Heidi's owner (`/manage/money/metrics`): the question
 * picks one figure of the board (`@bitbaum/adminkit/metrics, ask.ts`); the figure, its
 * history and its formula come from the report, never from a model.
 *
 * COST: only when the owner asks, never on a timer, and only on the FREE
 * chain (`modelChain(null, env, "free")`, which holds no paid link). A
 * question the words already answer calls no model at all; otherwise at most
 * `ATTEMPTS` calls, each to a different model. A model sees the figures' ids
 * and labels and the question: no value, no person, no account id.
 */

export const ATTEMPTS = 2;
const TIMEOUT_MS = 30_000;

export async function askHeidi(
  run: Run,
  question: string,
  deps: { now?: Date; env?: Record<string, string | undefined>; complete?: typeof kitComplete } = {},
): Promise<AskAnswer> {
  const now = deps.now ?? new Date();
  const report = computeReport(await heidiFacts(run, now), now, 12);
  const { chain, env } = modelChain(null, deps.env ?? process.env, "free");
  const complete = deps.complete ?? kitComplete;
  const answered = new Set<unknown>();
  const ask: Ask = async (messages) => {
    const rest = chain.filter((link) => !answered.has(link));
    if (rest.length === 0) throw new Error("no other free model left to ask");
    const result = await complete({ chain: rest, env, health: llmHealth, temperature: 0, maxTokens: 1500, timeoutMs: TIMEOUT_MS, app: "heidi", feature: "owner-ask", messages });
    answered.add(result.link);
    return { text: result.text, model: result.id };
  };
  return askMetric(question, report, chain.length ? ask : undefined, { attempts: ATTEMPTS });
}
