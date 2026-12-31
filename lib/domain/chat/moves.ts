/**
 * What Heidi offers to do next.
 *
 * An answer used to end and leave the learner holding "…and now what?". Every
 * way of resolving that costs them a sentence they have to compose — "can you
 * make that shorter", "how would I reply to this", "say it more politely" —
 * and composing a request ABOUT the answer is a different and harder job than
 * reading it. Most people do not bother, which is why the product felt like a
 * lookup rather than a conversation.
 *
 * The biggest gap it closes is the most obvious one: somebody pastes a message
 * a Swiss colleague sent them, Heidi decodes it beautifully, and never asks
 * whether they need to ANSWER it. That is the actual situation they are in.
 *
 * A CLOSED VOCABULARY, AND WHY THAT IS THE WHOLE DESIGN
 *
 * The model picks ids from this file; the dictionaries supply the wording in
 * seven languages. It would be far easier to let the model write the chip
 * labels itself, and it would be wrong in three separate ways: the label would
 * arrive in whatever language the model felt like, it could promise something
 * pressing it does not do, and it could not be tested — there is no assertion
 * to write about a string that is different every time. Ids are checkable,
 * translatable, and finite.
 *
 * Pressing one sends an ordinary message. There is no side channel, no
 * command protocol and no hidden prompt: the chip is a shortcut for a sentence
 * the person would otherwise have typed, and it appears in the transcript as
 * that sentence. A follow-up you cannot see is a conversation you cannot
 * re-read, and the thread is the product.
 */

import { VARIETY } from "../../variety/active.ts";
import { bridgeAxes, type VarietyPack } from "../../variety/pack.ts";

/** The kinds of move. Anything not in here is not offered. */
export const MOVE_IDS = ["reply", "rephrase", "grammar"] as const;

/**
 * How a sendable line can be changed.
 *
 * Wider than the two that existed ("shorter", "warmer"), because those are not
 * the two a person most often needs. `firmer` is what you want when your
 * landlord has ignored you twice; `formal` is what an email to an employer
 * needs and a chat message does not. The model picks the two or three that fit
 * THIS message rather than the UI showing all of them — seven permanent chips
 * under every answer is a toolbar, and a toolbar is what the mode switch was
 * removed for.
 */
export const TONE_AXES = [
  "shorter",
  /**
   * The other direction, missing until 2026-12-31: asked to answer a long,
   * heartfelt New Year's message, Heidi offered «Chürzer» and nothing else, and
   * the learner had to type the request they most needed. A message to a friend
   * is more often too thin than too long; `personal` is the same gap — warmth
   * that is THEIRS, not a warmer template.
   */
  "longer",
  "personal",
  "warmer",
  "firmer",
  "formal",
  "casual",
  "simpler",
  /**
   * The four SPEECH ACTS, as opposed to the six tone dials above.
   *
   * The dials all answer "say the same thing differently". These four change
   * what the message DOES, and they are here because they are the four a
   * learner most often cannot perform in a language they half-have — the
   * point at which people give up and switch to English, or send nothing.
   *
   * `decline` is the one that matters most and the one no phrasebook teaches.
   * Saying no to a landlord, a neighbour or an employer without giving offence
   * is difficult in your OWN language; in a second one, without the register
   * to soften it, a learner either agrees to things they did not want or
   * writes something that reads as rude and never finds out.
   *
   * `apologise` and `thank` are the two Swiss-register moves where the
   * bridge language actively misleads: the German forms a learner already has
   * are either too stiff or too familiar here.
   *
   * `ask` turns a message into a question back — the move for when the thing
   * they received is not clear enough to answer, which is extremely common
   * with official post and which learners almost never think is allowed.
   */
  "decline",
  "apologise",
  "thank",
  "ask",
] as const;

/**
 * The odd one out, and the most useful: not a tone but a VARIETY — give me
 * this in the written standard instead of the target. It belongs among the
 * axes rather than in its own move because it is the same gesture from the
 * person's side ("say that differently"), and a separate mechanism would mean
 * two ways to ask one question. It is the one people need most and would
 * never think to ask for, because nothing tells a learner that the language
 * you speak to a neighbour is not the language you write to their insurer.
 *
 * WHICH standard, and under which key, is the pack's (`Bridge.rephraseAs`):
 * a course whose bridges declare none has only the tone axes. This is the one
 * place this module reads the pack; everything else in it is shape.
 */
export const REPHRASE_AXES: readonly string[] = [...TONE_AXES, ...bridgeAxes(VARIETY)];
export type RephraseAxis = string;

export type NextMove =
  | { id: "reply" }
  | { id: "rephrase"; axis: RephraseAxis }
  /** Opens the grammar topic this answer turned on. `topic` is a pack id. */
  | { id: "grammar"; topic: string };

/**
 * A topic id is checked for SHAPE here and for existence at render time.
 *
 * This module does not look a topic up in the variety pack, so the shape
 * check is all it can honestly do — and it is the half that matters for
 * safety, since the id becomes a URL fragment. Whether the topic actually
 * exists is the renderer's question, and it answers it by looking the words
 * up: no words, no chip.
 */
const TOPIC = /^[a-z][a-z0-9-]{0,40}$/;

/**
 * At most this many. Three chips is a suggestion; six is a menu, and a menu
 * asks the person to choose all over again.
 */
export const MAX_MOVES = 3;

function isAxis(value: unknown): value is RephraseAxis {
  return typeof value === "string" && REPHRASE_AXES.includes(value);
}

/**
 * Validate what the model proposed.
 *
 * Unknown ids are DROPPED rather than rendered, for the same reason the answer
 * decoder drops an unvouched `tone`: a chip we do not recognise is a chip
 * whose label we cannot look up and whose press we cannot honour. Duplicates
 * go too — "shorter" offered twice is one suggestion and one wasted slot.
 */
export function decodeMoves(raw: unknown): NextMove[] {
  if (!Array.isArray(raw)) return [];

  const moves: NextMove[] = [];
  const seen = new Set<string>();

  for (const candidate of raw) {
    if (!candidate || typeof candidate !== "object") continue;
    const m = candidate as Record<string, unknown>;

    let move: NextMove | null = null;
    if (m.id === "reply") move = { id: "reply" };
    else if (m.id === "rephrase" && isAxis(m.axis)) move = { id: "rephrase", axis: m.axis };
    else if (m.id === "grammar" && typeof m.topic === "string" && TOPIC.test(m.topic)) {
      move = { id: "grammar", topic: m.topic };
    }

    if (!move) continue;

    const key =
      move.id === "rephrase" ? `rephrase:${move.axis}` : move.id === "grammar" ? `grammar:${move.topic}` : move.id;
    if (seen.has(key)) continue;
    seen.add(key);

    moves.push(move);
    if (moves.length === MAX_MOVES) break;
  }

  return moves;
}

/**
 * Guarantee the reply offer, whatever the model remembered to do.
 *
 * THE HARNESS HAS TO BE BETTER THAN THE MODEL AT THIS. The system prompt says
 * `reply` "is the most useful button on this list and the easiest to forget",
 * and then asks a model to remember it — on a chain whose whole design is that
 * any vendor may be serving, including a small free one having a bad minute.
 * An instruction is not a guarantee, and this particular omission is invisible:
 * the answer looks complete, and the learner is simply never offered the one
 * thing they actually came for.
 *
 * So when the paste was DETERMINISTICALLY recognised as a message addressed to
 * them — real headers, a real sender; see `email.ts` — the offer is added here
 * rather than hoped for. That condition is the honest limit of what can be
 * decided without a model: somebody who pasted a line of overheard dialect is
 * not owed a reply button, and gets none.
 *
 * FIRST, and within the cap. A move appended after three others would be
 * dropped by the same limit that keeps the row from becoming a menu, so the
 * one move we know belongs goes at the front and something the model guessed
 * at falls off the end instead.
 */
export function withReply(moves: NextMove[]): NextMove[] {
  if (moves.some((m) => m.id === "reply")) return moves;
  const reply: NextMove = { id: "reply" };
  return [reply, ...moves].slice(0, MAX_MOVES);
}

/** The dictionary key a move's label and message live under. */
export function moveKey(move: NextMove): string {
  if (move.id === "rephrase") return move.axis;
  return move.id;
}

/** The tone dials a suggestion can be labelled with — the first six axes. */
const LABEL_AXES = ["shorter", "longer", "personal", "warmer", "firmer", "formal", "casual", "simpler"] as const satisfies readonly RephraseAxis[];

/** Spellings the model uses for the same dial, and rows written before the list was closed. */
const LABEL_ALIASES: Record<string, (typeof LABEL_AXES)[number]> = {
  short: "shorter",
  long: "longer",
  "more personal": "personal",
  "more formal": "formal",
  "more casual": "casual",
  firm: "firmer",
  simple: "simpler",
};

/**
 * What a suggestion's label should be rendered as.
 *
 * The model writes the label, so it arrives in English ("warmer", "shorter")
 * whatever language the page is in. Mapped here to words the dictionary
 * already has: a dial becomes that move's label, "neutral" or "warm" become
 * the tone's name. `hidden` is for "bridge"/"target": the variety badge beside
 * the label already says that. Anything else is shown as written.
 */
export type SuggestionLabel =
  | { kind: "axis"; axis: (typeof LABEL_AXES)[number] }
  | { kind: "tone"; tone: "neutral" | "warm" }
  | { kind: "hidden" }
  | { kind: "raw"; text: string };

export function suggestionLabel(raw: string): SuggestionLabel {
  const key = raw.trim().toLowerCase();
  if (key === "" || key === "bridge" || key === "target") return { kind: "hidden" };
  if (key === "neutral" || key === "warm") return { kind: "tone", tone: key };
  const axis = (LABEL_AXES as readonly string[]).includes(key) ? (key as (typeof LABEL_AXES)[number]) : LABEL_ALIASES[key];
  return axis ? { kind: "axis", axis } : { kind: "raw", text: raw };
}

/**
 * «How is it in French?»: the LANGUAGE chips (DHE-31).
 *
 * Somebody who writes to Heidi in Russian gets the line in Zurich German,
 * and very often the next thing they want is the same line in a language
 * they read better than the dialect: the written standard, French, Italian.
 * That is a question a person can type, and one they should not have to.
 *
 * The same closed vocabulary as the axes above, with two differences. The
 * MODEL is never asked to pick these: which languages are worth offering
 * follows from the language the learner wrote in, which is known without a
 * model (`reply-language.ts`), so the harness decides (`languageChips`) and
 * the prompt spends no token on it. And they are kept in their own field
 * (`Answer.languages`), not in `next`: three moves is the cap there, and a
 * language chip must not push «Write a reply» off the end of it.
 *
 * Pressing one sends its `say` from `chat.moves`, which `follow-up.ts`
 * already reads as "the previous text again, in that language": no new
 * route and no new protocol. The written standard is the pack's own chip
 * (`Bridge.rephraseAs`), not a second one for the same thing.
 */
export const LANGUAGE_AXES = { french: "French", italian: "Italian" } as const;
export type LanguageAxis = keyof typeof LANGUAGE_AXES;

/** Two: a suggestion, not a language picker. */
export const MAX_LANGUAGE_CHIPS = 2;

/** Every key a language chip may carry: the pack's written standard, then the two above. */
export function languageAxes(): string[] {
  return [...bridgeAxes(VARIETY), ...Object.keys(LANGUAGE_AXES)];
}

/**
 * The language chips for an answer: the written standard, and only that.
 *
 * WHY NOT FRENCH AND ITALIAN ANY MORE (owner, 2026-12-14): "sometimes it says
 * in French, in Italian … those suggestions should be based on what is the
 * most likely thing that a person would want in this situation." Offered
 * under every answer to everybody who did not write in them, they were the
 * same two buttons whatever was going on. The written standard is the one
 * every learner here ends up needing — written correspondence is mostly
 * Standard German — so it is offered to everybody, German speakers included
 * (a German reader still needs the line as it is WRITTEN), unless the model
 * already offered it or the answer already holds a Standard German version.
 * «How is it in French?» typed or tapped elsewhere still works
 * (`follow-up.ts`); it is just not pushed.
 */
export function languageChips(pack: Pick<VarietyPack, "bridges">, offered: readonly NextMove[] = [], hasBridgeVersion = false): string[] {
  // The answer's own course's bridge: a Swiss French answer was offered «In Standard German».
  const bridge = pack.bridges.find((b) => b.rephraseAs);
  if (!bridge?.rephraseAs || hasBridgeVersion) return [];
  const taken = offered.some((m) => m.id === "rephrase" && m.axis === bridge.rephraseAs);
  return taken ? [] : [bridge.rephraseAs];
}

/** What a stored or generated answer may carry in `languages`: known keys, once each, at most two. */
export function decodeLanguages(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const known = languageAxes();
  return [...new Set(raw.filter((k): k is string => typeof k === "string" && known.includes(k)))].slice(0, MAX_LANGUAGE_CHIPS);
}
