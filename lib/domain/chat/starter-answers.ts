import { getDictionary } from "../../i18n/index.ts";
import { packInScope } from "../../variety/scope.ts";
import { isWeakFallback } from "../model/stats.ts";
import { respondInThread, type RespondResult } from "./respond.ts";
import type { Answer } from "./types.ts";

/**
 * The example lines of an empty chat, answered once and kept for a day.
 *
 * They are the first thing most visitors tap, everybody taps the same few, and
 * each tap used to spend the free allowance all learners share. Only OUR OWN
 * lines are kept, asked as the first message of a conversation: nothing a
 * person typed is stored here, and nothing about them is part of the answer
 * (a turn with a profile, a picture, a key, a pass or a picked model always
 * goes to the models). In memory: a restart costs one answer per line.
 */
const KEEP_MS = 24 * 60 * 60_000;
const MAX_KEPT = 300;
const kept = new Map<string, { answer: Answer; until: number }>();

type Args = Parameters<typeof respondInThread>[0];

/** What the answer depends on, or null when this turn is not one of our own example lines. */
export function starterKey(args: Args): string | null {
  if (args.messages.length !== 1 || args.byok || (args.pass && args.pass !== "free") || args.prefer || args.converse || args.learner || args.pictures?.length) return null;
  const pack = packInScope();
  const text = args.messages[0].body.trim();
  const ours = [pack.showcase?.line, ...getDictionary(args.locale).chat.examples.map((e) => e.text)];
  if (!ours.includes(text)) return null;
  return JSON.stringify([pack.tag, args.locale, text, args.intent ?? "", args.level ?? "", args.correctionStyle ?? "", args.explain ?? ""]);
}

/** Good enough to show the next person too: no refused dialect form, and not from the last-resort model. */
export function worthKeeping(answer: Answer): boolean {
  return answer.dialectClean !== false && answer.textClean !== false && answer.model !== "" && !isWeakFallback(answer.model);
}

export async function answerOrRecall(args: Args, respond: (args: Args) => Promise<RespondResult> = respondInThread, now: () => number = Date.now): Promise<RespondResult> {
  const key = starterKey(args);
  if (!key) return respond(args);
  const hit = kept.get(key);
  if (hit && hit.until > now()) return { status: "answered", answer: structuredClone(hit.answer) };
  const result = await respond(args);
  if (result.status === "answered" && worthKeeping(result.answer)) {
    kept.delete(key);
    if (kept.size >= MAX_KEPT) kept.delete(kept.keys().next().value!);
    kept.set(key, { answer: structuredClone(result.answer), until: now() + KEEP_MS });
  }
  return result;
}

/** For tests. */
export function forgetStarters(): void {
  kept.clear();
}
