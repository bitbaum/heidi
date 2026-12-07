import { META_SENTENCE_STARTS, META_TALK_STARTS } from "../../config/chat-meta.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import type { ChatLevel } from "../../variety/prompt.ts";
import { cutTalkMeta } from "./meta.ts";
import { checkExplanation } from "./parse.ts";
import { HEIDI_ID, type Answer, type ChatMessage } from "./types.ts";

/**
 * «Talk with Heidi»: what an answer IS there, decided by code.
 *
 * The conversation prompt asks for one thing: Heidi's reply in the variety,
 * ending with a question, and up to two fixes. Live on 2026-12-06 a turn came
 * back in the full answer format instead: the learner's own sentence read as a
 * message to decode («Der Lernende fragt, ob sein Satz … korrekt isch.»), a
 * tone note about them («neutral — Der Lernende ist höflich …») and three
 * rewordings to send; the next turn was a «send this» rewrite with no reply
 * at all. Every one of those fields is right somewhere else, so nothing took
 * them out, and the page drew what it was given.
 *
 * So the shape is closed here, not asked for: a Talk answer has the fields in
 * `TALK_FIELDS` and no others (`glosses` and `suggestions` are always empty:
 * the type requires them). What the model put anywhere else is not hidden, it
 * is not part of the answer.
 */
export const TALK_FIELDS = ["mode", "text", "textClean", "textFlags", "glosses", "suggestions", "corrections", "local", "localIn", "model", "fallback", "sentIn", "explainedIn"] as const;

const STARTS = [...META_SENTENCE_STARTS, ...META_TALK_STARTS];
const QUOTED = /«[^»]*»|„[^“”]*[“”]|“[^”]*”|"[^"]*"|‹[^›]*›/g;

const same = (a: string, b: string) => a.toLowerCase().replace(/[\s.!?…«»"„“”]+/g, " ").trim() === b.toLowerCase().replace(/[\s.!?…«»"„“”]+/g, " ").trim();

/** A line in the pack's own «one says» frame, closed with a full stop. */
function fixLine(pack: VarietyPack, line: string): string {
  const frame = pack.talk?.fix ?? "«{line}»";
  return `${frame.replace("{line}", line.trim().replace(/[.!…]+$/, ""))}.`;
}

/**
 * The answer as Talk shows it: Heidi's own words and the fixes, nothing else.
 *
 * - mode "answer": the text is her reply. A sentence that describes the
 *   learner or the message instead of speaking to them is cut.
 * - mode "produce" (a rewrite of the learner's line): the rewrite is a fix, so
 *   it is said the way a fix is said («Mer seit: …»), when the gate passed it
 *   and it is not what they wrote.
 * - mode "understand" (their line explained back): that text is about the
 *   learner's message, not a reply. It is dropped whole.
 *
 * Left with nothing, the first fix is said, else the pack's «I understood».
 * The question that keeps the talk going is `withFollowUp`'s, at the end.
 */
export function talkShape(answer: Answer, pack: VarietyPack, said = ""): Answer {
  const rewrite = answer.dialect?.trim() && answer.dialectClean !== false && !same(answer.dialect, said) ? answer.dialect.trim() : "";
  let text = answer.mode === "answer" ? cutTalkMeta(answer.text, STARTS) : "";
  // A model that put the rewrite in "dialect" and repeated it as its text.
  if (rewrite && same(text, rewrite)) text = "";
  if (!text && rewrite) text = fixLine(pack, rewrite);
  if (!text && answer.corrections?.length) text = fixLine(pack, answer.corrections[0]!.better);
  if (!text) text = pack.talk?.heard ?? "";
  return closed(answer, text, pack);
}

/** Only `TALK_FIELDS`, with the text's own verdict from the gate. */
function closed(answer: Answer, text: string, pack: VarietyPack): Answer {
  const verdict = checkExplanation(text, pack);
  return {
    mode: "answer",
    text,
    textClean: verdict.ok,
    ...(verdict.ok ? {} : { textFlags: verdict.flags }),
    glosses: [],
    suggestions: [],
    ...(answer.corrections?.length ? { corrections: answer.corrections } : {}),
    // The one line in the learner's own language (`local-line.ts`): Heidi's reply stays the variety.
    ...(answer.local ? { local: answer.local, ...(answer.localIn ? { localIn: answer.localIn } : {}) } : {}),
    model: answer.model,
    ...(answer.fallback ? { fallback: true as const } : {}),
    ...(answer.sentIn ? { sentIn: answer.sentIn } : {}),
    ...(answer.explainedIn ? { explainedIn: answer.explainedIn } : {}),
  };
}

/**
 * Does the reply hand the turn back with a question?
 *
 * A question mark inside a quotation is the learner's own sentence being
 * quoted («Mer seit: «Isch das richtig?»»), not a question to them. And the
 * question has to be where the reply ends: its last sentence, or the one
 * before a short closing («Was machsch hüt? Verzell!»).
 */
export function asksBack(text: string): boolean {
  const sentences = text.replace(QUOTED, " ").match(/[^.!?…]+[.!?…]*/g)?.map((s) => s.trim()).filter((s) => /\p{L}/u.test(s)) ?? [];
  return sentences.slice(-2).some((s) => s.endsWith("?"));
}

/** A stable number for a conversation: the same messages give the same pick, another message another. */
export function talkSeed(messages: readonly ChatMessage[]): number {
  let hash = 2166136261;
  for (const m of messages) {
    if (m.authorId === HEIDI_ID) continue;
    for (const ch of `${m.body}\u0000`) {
      hash ^= ch.codePointAt(0)!;
      hash = Math.imul(hash, 16777619) >>> 0;
    }
  }
  return hash;
}

/**
 * The follow-up question for this point of the conversation: one of the
 * pack's, at the learner's level, picked by the seed, skipping any Heidi has
 * already asked in this thread while another is left. Null when the pack has
 * none.
 */
export function followUp(pack: VarietyPack, level: ChatLevel, seed: number, asked: readonly string[] = []): string | null {
  const all = pack.talk?.followUps[level] ?? [];
  if (all.length === 0) return null;
  const before = asked.join("\n");
  const fresh = all.filter((q) => !before.includes(q));
  const from = fresh.length > 0 ? fresh : all;
  return from[seed % from.length]!;
}

/**
 * EVERY Talk reply ends with a question. The prompt asks for one and a model
 * forgets: live on 2026-12-06 a turn was a rewrite and nothing more, and the
 * conversation stopped there. No second request: a reply that does not ask
 * back gets one short question from the pack appended, and its verdict from
 * the gate is taken again. A reply that already asks is returned as it is.
 */
export function withFollowUp(answer: Answer, opts: { pack: VarietyPack; level: ChatLevel; messages: readonly ChatMessage[] }): Answer {
  if (asksBack(answer.text)) return answer;
  const asked = opts.messages.filter((m) => m.authorId === HEIDI_ID).map((m) => m.answer?.text ?? m.body);
  const question = followUp(opts.pack, opts.level, talkSeed(opts.messages), asked);
  if (!question) return answer;
  const lead = answer.text.trim();
  return closed(answer, lead ? `${/[.!?…»]$/.test(lead) ? lead : `${lead}.`} ${question}` : question, opts.pack);
}
