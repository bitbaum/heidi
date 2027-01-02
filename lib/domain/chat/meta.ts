import { META_SENTENCE_STARTS, META_TEXT_STARTS, TONE_LABELS } from "../../config/chat-meta.ts";
import type { Answer } from "./types.ts";

/**
 * NEVER SHOW THE MODEL'S COMMENTARY ON ITSELF.
 *
 * The answer format asked for `tone`, `toneNote` and `note` on every answer,
 * and the screen printed them. On an answer (a question about Switzerland, a
 * chat) they are the model describing the question or grading its own
 * neutrality: «neutral — Provides factual information without bias.» Only a
 * message the learner RECEIVED has a sender's tone worth reading out
 * (mode "understand"). So structurally: outside "understand", the three
 * fields are not part of the answer at all. Inside it, and in any other free
 * field, what still looks like classifier output is cut (second layer).
 */

const LABELS = new Set(TONE_LABELS.map((l) => l.toLowerCase()));
const ANNOTATION = /^\s*([\p{L}]+)\s*[—–:-]\s*/u;

function sentences(text: string): string[] {
  return text.match(/[^.!?。]+[.!?。]*\s*/g) ?? [text];
}

/** One field with annotation openings and meta sentences cut; "" when nothing is left. */
export function cutMeta(text: string, starts: readonly RegExp[] = META_SENTENCE_STARTS): string {
  let rest = text.trim();
  const label = ANNOTATION.exec(rest);
  if (label && LABELS.has(label[1]!.toLowerCase())) rest = rest.slice(label[0].length);
  const kept = sentences(rest).filter((s) => !starts.some((re) => re.test(s.trim())));
  return kept.join("").trim();
}

/**
 * The same for a reply in «Talk with Heidi» (`talk.ts`), sentence by sentence:
 * there every sentence is Heidi speaking, so one that opens with a tone label
 * («neutral — …») is an annotation wherever it stands and goes whole, and so
 * does one that describes the learner or the message.
 */
export function cutTalkMeta(text: string, starts: readonly RegExp[]): string {
  const kept = sentences(text.trim()).filter((s) => {
    const label = ANNOTATION.exec(s);
    if (label && LABELS.has(label[1]!.toLowerCase())) return false;
    return !starts.some((re) => re.test(s.trim()));
  });
  return kept.join("").trim();
}

/**
 * The answer as a learner may see it. `tone`, `toneNote` and `note` survive only
 * on mode "understand", and even there only what is not classifier output;
 * `note` also under a draft or a reply.
 */
export function withoutMeta(answer: Answer): Answer {
  const { tone, toneNote, note, ...rest } = answer;
  const out: Answer = { ...rest };
  if (answer.mode === "understand") {
    const nt = toneNote ? cutMeta(toneNote) : "";
    const nn = note ? cutMeta(note) : "";
    if (tone) out.tone = tone;
    if (nt) out.toneNote = nt;
    if (nn) out.note = nn;
  } else {
    const cut = cutMeta(answer.text, META_TEXT_STARTS);
    if (cut && cut !== answer.text.trim()) out.text = cut;
    // Under a message Heidi wrote, `note` is not commentary: it is what she says
    // to the learner, and the question that keeps the talk going (`everydayPrompt`).
    const said = note && (answer.task === "draft" || answer.task === "reply") ? cutMeta(note) : "";
    if (said) out.note = said;
  }
  return out;
}
