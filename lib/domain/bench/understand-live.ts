import { run } from "../../db/run.ts";
import { respondInThread } from "../chat/respond.ts";
import { soloThread } from "../chat/thread.ts";
import { LEARNER_ID } from "../chat/types.ts";
import { askModel } from "../model/ask.ts";
import { modelChain } from "../model/chain.ts";
import { VARIETY } from "../../variety/active.ts";
import { SCENES } from "../../situations/display.ts";
import { recentUnderstand, runUnderstand, saveUnderstand, understandCases, type UnderstandRun, type UnderstandCase } from "./understand.ts";

/**
 * The understanding test wired to the real chat and the real chain
 * (`understand.ts` for what it measures). Server only. About thirty calls of
 * the free allowance per run, so it runs when the owner presses the button
 * on /owner and at no other time.
 */

const BRIDGE = (VARIETY.bridges.find((b) => b.relation === "sibling") ?? VARIETY.bridges[0])?.name ?? "";

/** A visitor's turn in English, as `/api/chat` makes it, with the line's own meaning held back. */
async function heidi(c: UnderstandCase): Promise<string | null> {
  const now = new Date();
  const result = await respondInThread({
    thread: soloThread(now),
    messages: [{ id: "now", authorId: LEARNER_ID, body: c.line, createdAt: now.toISOString() }],
    locale: "en",
    intent: "translate",
    suggestReplies: false,
    withoutLines: [c.line],
  });
  return result.status === "answered" ? result.answer.text : null;
}

async function ask(system: string, user: string, temperature: number): Promise<string | null> {
  const { chain, env } = modelChain(undefined, process.env);
  if (chain.length === 0) return null;
  const { text } = await askModel({ feature: "bench", priority: "waiting", chain, env, maxTokens: 300, temperature, timeoutMs: 25_000, messages: [{ role: "system", content: system }, { role: "user", content: user }] });
  return text.trim() || null;
}

/** The same free chain with nothing of Heidi's: what a general chatbot would say. */
const raw = (c: UnderstandCase) =>
  ask(`Explain in English what this ${VARIETY.name} message means. Reply with the meaning only.`, c.line, 0.3);

export async function understandNow(at = new Date()): Promise<UnderstandRun> {
  const results = await runUnderstand(understandCases(SCENES), {
    heidi,
    raw,
    judge: (prompt) => ask(prompt.system, prompt.user, 0),
    bridgeName: BRIDGE,
  });
  const done = { ranAt: at.toISOString(), results };
  await saveUnderstand(run, done);
  return done;
}

export async function understandHistory(): Promise<UnderstandRun[]> {
  return recentUnderstand(run);
}
