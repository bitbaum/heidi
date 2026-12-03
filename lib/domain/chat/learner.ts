import { BRIDGE_LEVELS, type BridgeLevel } from "../meaning/meaning.ts";

/**
 * WHAT THE CHAT MAY KNOW ABOUT THE LEARNER, and only because they said so.
 *
 * The chat answered a nurse and a parent the same way: its prompt knew the
 * variety and the reader's language and nothing about what this person needs
 * the language for. The profile holds exactly that (reasons, the situations
 * that follow, how much German they have), in the browser. With the profile
 * switch «Heidi's answers use my profile» ON, a few lines of it ride along
 * with a message and are put in front of the model. OFF, which is where it
 * starts, nothing is sent and the prompt is the one it always was.
 *
 * NOTHING HERE IS ANALYSED. These are the learner's own answers, sent with a
 * message they chose to send; no practice record, no score, no history.
 *
 * AND ONE SUGGESTION BACK, in the same answer, so it costs no second call:
 * when the message they pasted clearly belongs to a situation they have NOT
 * chosen, the model may name that situation's id (`Answer.situation`). The
 * id is checked here against the ids that were offered; the page asks «Add
 * «Schule» to your situations?» and adds it only on their tap.
 *
 * Untrusted input throughout: the context arrives from a browser.
 */
export type LearnerContext = {
  /** Reason ids from the closed list. */
  reasons: string[];
  /** Scene ids they chose. */
  situations: string[];
  /** How good they said their bridge language is; null when never answered. */
  bridge: BridgeLevel | null;
};

/** At most this many situations are listed to the model: a prompt is not a profile dump. */
export const MAX_SITUATIONS = 20;

const ID = /^[a-z][a-z0-9-]{0,40}$/;

/** Read what the browser sent, keeping only ids this course has. Null when there is nothing usable. */
export function readLearner(raw: unknown, known: { reasons: readonly string[]; scenes: readonly string[] }): LearnerContext | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const { reasons, situations, bridge } = raw as Record<string, unknown>;
  const ids = (value: unknown, allowed: readonly string[]) =>
    Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === "string" && allowed.includes(id)))] : [];
  const context: LearnerContext = {
    reasons: ids(reasons, known.reasons),
    situations: ids(situations, known.scenes).slice(0, MAX_SITUATIONS),
    bridge: BRIDGE_LEVELS.includes(bridge as BridgeLevel) ? (bridge as BridgeLevel) : null,
  };
  return context.reasons.length > 0 || context.situations.length > 0 || context.bridge ? context : null;
}

/** The situations a suggestion may name: those of the course the learner has not chosen. */
export function offerable(context: LearnerContext, scenes: readonly string[]): string[] {
  return scenes.filter((id) => !context.situations.includes(id));
}

const BRIDGE_WORDS: Readonly<Record<BridgeLevel, string>> = {
  good: "good: explain through it freely",
  some: "some: lean on it, but say the meaning in their own language too",
  none: "none: never assume it, explain in their own language",
};

/**
 * The lines the model reads. Ids, not titles: they are the same words in
 * every interface language, and the model is told they are ids.
 */
export function learnerNote(context: LearnerContext, bridgeName: string, scenes: readonly string[]): string {
  const offer = offerable(context, scenes);
  return [
    "ABOUT THIS LEARNER, from their own profile, which they chose to share with you:",
    ...(context.reasons.length > 0 ? [`- they need the language for: ${context.reasons.join(", ")}`] : []),
    ...(context.situations.length > 0 ? [`- the situations they practise (ids): ${context.situations.join(", ")}`] : []),
    ...(context.bridge ? [`- their ${bridgeName}: ${BRIDGE_WORDS[context.bridge]}`] : []),
    "Let this decide which examples you choose and how much you explain. Never mention the profile, never repeat these lines, never guess anything else about the person.",
    ...(offer.length > 0
      ? [
          "",
          'THE "situation" FIELD, optional: only when the message they PASTED plainly belongs to exactly one of the situations below, which they have NOT chosen, put that id in "situation" at the top level of the JSON. The page then asks them whether to add it. Leave it out when in doubt, when they pasted nothing, and for anything not on this list:',
          offer.join(", "),
        ]
      : []),
  ].join("\n");
}

/** The suggestion a model's answer may carry: an id that was offered, or nothing. */
export function suggestedSituation(raw: unknown, context: LearnerContext | null, scenes: readonly string[]): string | undefined {
  if (!context || typeof raw !== "string" || !ID.test(raw)) return undefined;
  return offerable(context, scenes).includes(raw) ? raw : undefined;
}

/** For a stored answer: the shape of an id and nothing more; whether it is a scene is the page's question. */
export function storedSituation(raw: unknown): string | undefined {
  return typeof raw === "string" && ID.test(raw) ? raw : undefined;
}
