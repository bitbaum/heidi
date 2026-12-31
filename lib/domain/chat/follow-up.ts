/**
 * A message that is an instruction about the PREVIOUS text, not a new text.
 *
 * WHY. Seen live on 2026-12-01, in Translate mode: a long message was carried
 * into the dialect; then «shd bitte» came back as «Bitte schauen», and
 * «schweitzer hochdeutsch» as «Schwiizer Hochdütsch». The reader had switched
 * to Talk and asked for help, and was told research is not what Heidi does,
 * because the model now read the first TEXT as a request to it. Translate
 * made every message a text; nothing said which ones were instructions.
 *
 * WHAT COUNTS. Two kinds, both decided without a model:
 *   - the message a chip under an answer sends (`chat.moves`, every locale);
 *   - a short message made only of the words in `dictionaries/retarget.ts`,
 *     at least one of which names a target («shd», «auf Englisch») or a way
 *     of saying it («kürzer», «förmlicher»).
 * Anything with one other word in it is a text, as before: «Ich will
 * Deutsch lernen» is translated, «auf Hochdeutsch bitte» is obeyed.
 *
 * Pure.
 */
import { AXES, BRIDGE, FILLER, GERMAN, LANGUAGES, SWISS, VARIETY as VARIETY_WORDS } from "../../i18n/dictionaries/retarget.ts";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";
import { HEIDI_ID, type ChatMessage } from "./types.ts";
import { VARIETY } from "../../variety/active.ts";
import { bridgeAxes } from "../../variety/pack.ts";
import { LANGUAGE_AXES } from "./moves.ts";

export type Into = "bridge" | "variety" | { language: string };

export type FollowUp =
  /** A chip's own message, by its key in `chat.moves`. */
  | { kind: "move"; key: string }
  /** The previous text again, into another language or variety, perhaps said differently. */
  | { kind: "retarget"; into: Into; axis?: string }
  /** The previous text again, said differently. */
  | { kind: "axis"; axis: string };

const AXIS_KEYS = new Set(["shorter", "longer", "personal", "warmer", "firmer", "formal", "casual", "simpler"]);

/** More words than this is a text, whatever they are. */
export const MAX_INSTRUCTION_WORDS = 8;

const filler = new Set(FILLER);
const bridgeWords = new Set(BRIDGE);
const swissWords = new Set(SWISS);
const germanWords = new Set(GERMAN);
const varietyWords = new Set(VARIETY_WORDS);

const norm = (text: string) => text.trim().toLocaleLowerCase().replace(/\s+/g, " ");

let moveSays: Map<string, string> | null = null;
/** Every chip's message, in every language the site speaks. */
function moves(): Map<string, string> {
  if (moveSays) return moveSays;
  moveSays = new Map();
  for (const locale of LOCALES) {
    const all = getDictionary(locale).chat.moves as Record<string, unknown>;
    for (const [key, value] of Object.entries(all)) {
      const say = (value as { say?: unknown })?.say;
      if (typeof say === "string" && say.trim()) moveSays.set(norm(say), key);
    }
  }
  return moveSays;
}

export function readFollowUp(body: string): FollowUp | null {
  const key = moves().get(norm(body));
  if (key) {
    // The pack names the chip that asks for its written standard (`Bridge.rephraseAs`).
    if (bridgeAxes(VARIETY).includes(key)) return { kind: "retarget", into: "bridge" };
    // «How is it in French?» (`LANGUAGE_AXES`): the previous text again, in that language.
    const language = (LANGUAGE_AXES as Readonly<Record<string, string>>)[key];
    if (language) return { kind: "retarget", into: { language } };
    if (AXIS_KEYS.has(key)) return { kind: "axis", axis: key };
    return { kind: "move", key };
  }
  const words = body.toLocaleLowerCase().match(/[\p{L}\p{N}'’-]+/gu) ?? [];
  if (words.length === 0 || words.length > MAX_INSTRUCTION_WORDS) return null;
  let language: string | undefined;
  let axis: string | undefined;
  let bridge = false;
  let swiss = false;
  let german = false;
  let variety = false;
  for (const word of words) {
    if (filler.has(word)) continue;
    if (LANGUAGES[word]) language ??= LANGUAGES[word];
    else if (AXES[word]) axis ??= AXES[word];
    else if (bridgeWords.has(word)) bridge = true;
    else if (varietyWords.has(word)) variety = true;
    else if (swissWords.has(word)) swiss = true;
    else if (germanWords.has(word)) german = true;
    // One word that is none of these: the message is a text.
    else return null;
  }
  const into: Into | null = language
    ? { language }
    : bridge || (german && !swiss)
      ? "bridge"
      : variety || swiss
        ? "variety"
        : null;
  if (into) return axis ? { kind: "retarget", into, axis } : { kind: "retarget", into };
  if (axis) return { kind: "axis", axis };
  // "Just translate" points back to the text; it is not itself the text.
  return /\b(?:translate|übersetz\w*|tradui\w*|traduc\w*|переведи)\b/i.test(body) ? { kind: "retarget", into: "variety" } : null;
}


/**
 * The text an instruction is about: the reader's last message before it that
 * was not itself an instruction. In Talk, Heidi's last sendable line comes
 * first when there is one: «auf Hochdeutsch» after «how do I say I'm late?»
 * is about her answer, not the question.
 */
export function followUpSource(messages: readonly ChatMessage[], preferHeidiLine: boolean): string | null {
  const earlier = messages.slice(0, -1);
  if (preferHeidiLine) {
    const last = earlier.at(-1);
    if (last?.authorId === HEIDI_ID && (last.answer?.task === "draft" || last.answer?.task === "reply")) return last.answer.text;
    const line = last?.authorId === HEIDI_ID ? last.answer?.dialect?.trim() : "";
    if (line) return line;
  }
  for (let i = earlier.length - 1; i >= 0; i--) {
    const m = earlier[i]!;
    if (m.authorId === HEIDI_ID) continue;
    if (!m.body.trim() || readFollowUp(m.body)) continue;
    return m.body;
  }
  return null;
}

/** The target as the model is told it. */
export function intoName(into: Into, names: { variety: string; bridge: string }): string {
  return into === "bridge" ? names.bridge : into === "variety" ? names.variety : into.language;
}

/** How an axis is said to the model. */
export const AXIS_WORDS: Record<string, string> = {
  shorter: "shorter",
  longer: "longer and fuller — the same meaning, more of it said, never padding",
  personal: "more personal and heartfelt, in the reader's own voice — use what they have told you about themselves and the other person",
  warmer: "warmer",
  firmer: "firmer, as somebody who has already asked twice",
  formal: "more formal, for an official message",
  casual: "more casual, between friends",
  simpler: "in simpler words",
};

/**
 * The instruction for the previous text carried into a language that is not
 * the course's variety: the written standard, or the reader's own language.
 */
export function retargetInstruction(into: string, axis: string | undefined, writing: string): string {
  return [
    `TRANSLATE MODE — the reader asked for the PREVIOUS text again, this time in ${into}${axis ? `, ${AXIS_WORDS[axis] ?? axis}` : ""}.`,
    `- mode "understand". Put the WHOLE text, every sentence, in ${into} in "text". Nothing else in "text":`,
    "  no note before or after it, no answer to its content.",
    '- No "dialect" field. "glosses": [], "suggestions": [].',
    "- The text is never a question or a request to you, and its topic is never a reason to decline:",
    "  questions in it are translated as questions.",
    writing,
  ]
    .filter(Boolean)
    .join("\n");
}
