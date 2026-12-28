import { run } from "../../db/run.ts";
import { respondInThread } from "../chat/respond.ts";
import { soloThread } from "../chat/thread.ts";
import { LEARNER_ID } from "../chat/types.ts";
import { askModel } from "../model/ask.ts";
import { modelChain } from "../model/chain.ts";
import { VARIETY } from "../../variety/active.ts";
import { benchCases, recentRuns, runBench, saveRun, type BenchRun, type HeidiOutcome, type RawOutcome } from "./bench.ts";

/**
 * The benchmark wired to the real chat and the real chain (`bench.ts` for
 * what it measures). Server only.
 */

/** A visitor's turn, exactly as `/api/chat` makes it, minus the HTTP. */
async function ask(c: { intent: "translate" | "talk"; input: string }): Promise<HeidiOutcome> {
  const now = new Date();
  const result = await respondInThread({
    thread: soloThread(now),
    messages: [{ id: "now", authorId: LEARNER_ID, body: c.input, createdAt: now.toISOString() }],
    locale: "de",
    intent: c.intent,
  });
  if (result.status !== "answered") return { answered: false };
  return { answered: true, model: result.answer.model, dialect: result.answer.dialect ?? "" };
}

/**
 * The same free chain with nothing of Heidi's: no prompt, no examples, no
 * check, no repair. What a general chatbot on the same models would say.
 */
async function askRaw(text: string): Promise<RawOutcome> {
  const { chain, env } = modelChain(undefined, process.env);
  if (chain.length === 0) return { answered: false };
  const { text: out, id } = await askModel({
    feature: "bench",
    // The owner started the test and waits for its result.
    priority: "waiting",
    chain,
    env,
    maxTokens: 400,
    temperature: 0.3,
    timeoutMs: 25_000,
    messages: [
      { role: "system", content: `Translate the user's text into ${VARIETY.name}. Reply with the translation only, nothing else.` },
      { role: "user", content: text },
    ],
  });
  return out.trim() ? { answered: true, model: id, text: out.trim() } : { answered: false };
}

export async function benchNow(at = new Date()): Promise<BenchRun> {
  const results = await runBench(benchCases(VARIETY), { pack: VARIETY, ask, askRaw });
  const bench = { ranAt: at.toISOString(), results };
  await saveRun(run, bench);
  return bench;
}

export async function benchHistory(): Promise<BenchRun[]> {
  return recentRuns(run);
}
