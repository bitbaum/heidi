import {
  NoVisionLinkError,
  linkId,
  seeingLinks,
  complete,
  completeStream,
  type HealthTracker,
  type Link,
  HEDGE_MS,
  LAST_MS,
  LINK_MS,
  THINKING_MS,
  thinksFirst,
  walkWithBudget,
} from "@bitbaum/ai-kit";
import { readDialect } from "../../variety/detect.ts";
import type { Thread } from "@bitbaum/threadkit";
import { VARIETY } from "../../variety/active.ts";
import { packInScope, scopedMemo, situationsInScope } from "../../variety/scope.ts";
import { conversePrompt, systemPrompt, translatePrompt } from "../../variety/prompt.ts";
import { EXPLANATION_LANGUAGE, isLocale, type Locale } from "../../i18n/locales.ts";
import { readLanguage, learnerLanguage, replyLanguage, siteLocaleOf, type ReplyLanguage } from "./reply-language.ts";
import { readExplain } from "./explain.ts";
import { glossesOfShownLines, withoutFalseBridges, withoutRefusedLine, withoutRestatement } from "./shown-lines.ts";
import { keepFixedTerms, civicCorrection, civicHits, civicNote, inventsCantonConsent } from "./civic.ts";
import { strictExplanationInstruction, strictTranslateInstruction, wrongExplanation, wrongLanguage } from "./translate-guard.ts";
import { readLevel } from "./level.ts";
import { talkShape, withFollowUp } from "./talk.ts";
import { hasTranslatedTexts, heidiTurn, TEXTS_IN_HISTORY } from "./thread.ts";
import { checkExplanation, extractJson, parseAnswer } from "./parse.ts";
import type { Answer, ChatMessage } from "./types.ts";
import { courseStanding, mayCorrect, modelChain, talkStanding } from "../model/chain.ts";
import type { Tier } from "../../pay/tier.ts";
import { redact } from "../model/byok.ts";
import { backAt, briefWait, correctorWait, linkCooldown, retryWait } from "../model/cooldown.ts";
import { capFor, turnMemory } from "../model/turn-memory.ts";
import { plan } from "../model/link-health.ts";
import { isWeakFallback, recordFailure, recordOutcome, recordTurn } from "../model/stats.ts";
import { grounding, groundingNote, knownWhole } from "../../variety/ground.ts";
import { askedPhrase, withoutWrapperEcho } from "./ask-meaning.ts";
import { SCENES, domainsOf, type DisplayPhrase } from "../../situations/display.ts";
import { polishLine, repairLine, repairProse } from "../../variety/repair.ts";
import { isPure } from "../../variety/purity.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import { readIntent, translateInstruction } from "./intent.ts";
import { readsAsVariety, repairBridge } from "../../variety/bridge.ts";
import { doubtCorrection, doubtOf, meaningPrompt, purified, purifiedProse, readSlips } from "./doubt.ts";
import { AXIS_WORDS, followUpSource, intoName, readFollowUp, retargetInstruction } from "./follow-up.ts";
import { visionMessage } from "./image.ts";
import { describeMessage, parseMessage } from "./email.ts";
import { partialField } from "./partial.ts";
import { declined, isCode, outOfScope } from "./scope.ts";
import { getDictionary } from "../../i18n/index.ts";
import { languageChips, withReply } from "./moves.ts";
import { localInstruction, wantsLocal, withLocal } from "./local-line.ts";
import { learnerNote, offerable, readLearner, suggestedSituation } from "./learner.ts";
import { REASONS } from "../profile/reasons.ts";
import { HEIDI_ID } from "./types.ts";
import { inAreaForms } from "./area-forms.ts";
import { asksFirst, automaticTranslation, bareTextTask, isStillTheirs, STILL_THEIRS, withoutPlaceholders, isBareText, isOccasionRequest, everydayPrompt, everydayTask, isReceivedLetter, needsReplyDetails, replyDetailsQuestion } from "./everyday.ts";
import { RICH_ANSWERS_INSTRUCTION, REPLIES_INSTRUCTION } from "@bitbaum/chatkit";
import { readPage, webSearch } from "@bitbaum/ai-kit/web";
import { ASSISTANT_NAME, SITE_TIME_ZONE } from "../../config/site.ts";
import { fill } from "../../i18n/fill.ts";
import { readAction, type TaskAction } from "./actions.ts";
import { ROLEPLAY_TURNS, aboutTheirLines, activeRoleplay, asLinesToJudge, roleplayPrompt, sceneCorrection, type Roleplay } from "./roleplay.ts";
import { DEFAULT_CORRECTION, isCorrectionStyle, type CorrectionStyle } from "../profile/preferences.ts";
import { asksOtherTime, hasTime, isScheduling } from "./schedule.ts";
import { agreedFacts, factsAnchor, factsCorrection, missingChoice, missingFacts } from "./facts.ts";
import { drift, driftInstruction, languageName, withoutStrayNotes } from "./output-language.ts";
import { editsFromRaw, reviewInstruction, reviewRequest } from "./review.ts";
import { exerciseFrom, leaked, practiseSource } from "./practise.ts";
import { isLiveEventQuestion, liveEvents, renderLive } from "./live.ts";

/**
 * Ask Heidi to take a turn in a thread — ANY thread.
 *
 * Lifted out of `/api/chat` when groups needed the identical thing: pick a
 * chain, honour a brought key, hand threadkit a `complete` callback, parse
 * what comes back through the dialect gate. Copying thirty lines of ai-kit
 * wiring into a second route is how two endpoints end up with different
 * timeouts, different fallbacks, and only one of them redacting keys.
 *
 * What stays in the routes is what genuinely differs: who is allowed to speak,
 * what a rate limit means there, and where the reply is stored.
 *
 * STREAMING IS AN OBSERVATION, NOT A SECOND PATH. Pass `onText` and the model
 * call goes through ai-kit's `completeStream` instead of `complete`; the turn
 * is assembled exactly as before and every guard still runs on the whole
 * answer. A separate "streaming respond" would be the third copy of this
 * wiring, and the second one already drifted (see the cast `/api/chat` was
 * still carrying).
 */

/**
 * The fleet's suggested-replies request, fitted to an answer that is JSON.
 *
 * chatkit's instruction asks for a fenced block at the end of the answer; here
 * the answer is a JSON object, so the block goes after its closing brace and
 * `parseAnswer` takes it back out before the JSON is read. The second line is
 * Heidi's own: `next` already offers the actions (shorter, warmer, reply),
 * with our wording — these are only what the person would SAY.
 */
export function repliesPrompt(pack: VarietyPack = packInScope()): string {
  return [
    REPLIES_INSTRUCTION,
    "Here the block comes AFTER the closing brace of the JSON object — the one thing allowed outside it.",
    'Never restate a move already offered in "next" (shorter, warmer, write a reply…) as a reply.',
    `The replies are short ${pack.name} the person could say back (2-6 words, at their level${pack.chatExamples ? `, like: ${pack.chatExamples.replies.map((r) => `"${r}"`).join(", ")}` : ""}). Never in the language they typed in, never in the written standard.`,
  ].join("\n");
}

/** The build's own course's (`repliesPrompt`). */
export const REPLIES_PROMPT = repliesPrompt(VARIETY);

/** A brought key's link: its owner chose the model, so it keeps the long per-link wait. */
const TIMEOUT_MS = 25_000;
/**
 * What the server spends on ONE turn's model calls, links and the one busy
 * retry together (`@bitbaum/ai-kit` `walkWithBudget`). The reader's client waits longer than
 * this (`TURN_TIMEOUT_MS`, `turn-runner.ts`), so the server's answer, or its
 * one honest failure, always arrives first.
 */
export const TURN_BUDGET_MS = 40_000;
/** The variety gate's second look at a refused line: a fresh, smaller budget. */
const SECOND_LOOK_BUDGET_MS = 20_000;
/** One short wait before one more pass when every link said "busy" with no wait given. */
const BUSY_RETRY_MS = 3_000;
/**
 * The hedge for an answer read whole (no first word to hear): the next link is
 * asked as well only after this long, since most whole answers take 5–8 s and
 * doubling each of them would spend the shared free allowance twice.
 */
const WHOLE_HEDGE_MS = 9_000;
/**
 * The reply a translation reserves. The longest input is 2,000 characters;
 * its translation, two glosses and the envelope fit well inside this, with
 * room for a reasoning model's short hidden thinking (`reasoning: "light"`).
 */
export const TRANSLATE_MAX_TOKENS = 1400;

/** A conversation turn is two or three short sentences and two fixes: a small reply budget, on the shared free tier. */
export const CONVERSE_MAX_TOKENS = 600;

/**
 * If the reader's latest turn was a pasted message, say so — in structure.
 *
 * Only the LATEST turn. An email pasted four messages ago has already been
 * answered; re-describing it every turn would spend the budget re-explaining a
 * letter while the reader is asking about something else, and would make the
 * model drift back to it.
 *
 * Returns "" for ordinary text, which is most turns. See `email.ts` for why
 * this is a deterministic parse rather than something the model is asked to do.
 */
/** Every line of the situations, with its meaning: what the chat may lean on (`ground.ts`). */
const groundLinesOf = (): readonly DisplayPhrase[] =>
  packInScope() === VARIETY ? SCENES.flatMap((scene) => scene.phrases) : scopedMemo("chat-ground-lines", () => domainsOf(packInScope(), situationsInScope()).flatMap((d) => d.scenes.flatMap((scene) => scene.phrases)));
const DEFAULT_GROUND_LINES = groundLinesOf();
/** The lines of the course of the turn (`variety/scope.ts`): the build's own unless the route runs the turn in another. */
const GROUND = () => (packInScope() === VARIETY ? DEFAULT_GROUND_LINES : groundLinesOf());
/** Every line the course prints in the variety: what a chat line's words are checked against (`doubt.ts`). */
const DEFAULT_COURSE_LINES: readonly string[] = DEFAULT_GROUND_LINES.map((line) => line.target);
const COURSE_LINES_OF = (): readonly string[] => (packInScope() === VARIETY ? DEFAULT_COURSE_LINES : scopedMemo("chat-course-lines", () => GROUND().map((line) => line.target)));
/** Every line the course prints in its written standard: words a standard line may hold (`readsAsVariety`). */
const DEFAULT_BRIDGE_LINES: readonly string[] = DEFAULT_GROUND_LINES.map((line) => line.bridge);
const BRIDGE_LINES_OF = (): readonly string[] => (packInScope() === VARIETY ? DEFAULT_BRIDGE_LINES : scopedMemo("chat-bridge-lines", () => GROUND().map((line) => line.bridge)));

/**
 * Every dialect line of an answer with the course's no-judgement fixes put in:
 * the line, its suggestions, its glossed words, and the suggested replies. A
 * reply is a button the learner sends as their own words, so one still not in
 * the house spelling after the fixes is dropped, not shown («danke» among
 * the replies, live 2026-12-17).
 */
function purifiedAnswer(answer: Answer): Answer {
  const pure = (text: string) => purified(text, packInScope(), COURSE_LINES_OF());
  const { replies: raw, ...rest } = answer;
  const replies = (raw ?? []).map(pure).filter((reply) => isPure(reply, packInScope(), COURSE_LINES_OF()));
  return {
    ...rest,
    ...(answer.dialect ? { dialect: pure(answer.dialect) } : {}),
    suggestions: answer.suggestions.map((s) => (s.variety === "bridge" ? s : { ...s, text: pure(s.text) })),
    glosses: answer.glosses.map((g) => ({ ...g, form: pure(g.form) })),
    ...(replies.length ? { replies } : {}),
  };
}

export function pastedContext(messages: ChatMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const message = messages[i];
    /**
     * "Not Heidi", NOT "is the learner".
     *
     * The obvious test is `authorId === LEARNER_ID`, and it is wrong here in a
     * way that fails silently: `LEARNER_ID` is the id the SOLO thread stamps
     * on the reader's turns, and this function also serves groups — where
     * every human carries their own OrangeCat actor id and none of them is
     * `LEARNER_ID`. Written that way, pasting a letter into a study group
     * would quietly get none of this, and nothing would look broken.
     */
    if (message.authorId === HEIDI_ID) continue;
    const parsed = parseMessage(message.body);
    // A bare quoted chain with no envelope is not worth a note: the model can
    // read it perfectly well, and the only thing to say would be "some of this
    // is older", which the quoting already shows.
    return parsed && parsed.kind === "headers" ? describeMessage(parsed) : "";
  }
  return "";
}

/**
 * Drop what a reader of the taught variety has no use for.
 *
 * A reader whose site language IS the variety reads a dialect suggestion
 * directly, so its translation can only be the same line again, or, as the
 * model mostly did despite the prompt, English. Stripped here rather than
 * asked for, because a field named `english` pulls the model towards English
 * whatever the instruction says. Matched on the language subtag, so no
 * variety is named.
 */
export function forReader(answer: Answer, locale: string, pack: { tag: string } = packInScope()): Answer {
  if (pack.tag.split("-")[0] !== locale) return answer;
  return {
    ...answer,
    suggestions: answer.suggestions.map((s) => (s.variety === "bridge" ? s : { ...s, english: "" })),
  };
}

/**
 * Everything Heidi wrote IN the variety that the gate refused, as
 * "form → replacement" — the dialect line, the target-variety suggestions, and
 * the explanation when it was written in the variety.
 */
export function gateProblems(answer: Answer): string[] {
  const out: string[] = [];
  if (answer.dialect && answer.dialectClean === false) out.push(...(answer.dialectFlags ?? []));
  for (const s of answer.suggestions) if (s.variety !== "bridge" && !s.clean) out.push(...s.flags);
  if (answer.textClean === false) out.push(...(answer.textFlags ?? []));
  return [...new Set(out)];
}

/** The second request after a refused answer: what to write instead, by name. */
export function correction(problems: string[], explainIn: string, variety: string): string {
  return [
    "YOUR PREVIOUS ANSWER TO THIS SAME MESSAGE WAS REFUSED by the dialect check.",
    `It used forms that are not ${variety}: ${problems.join("; ")}.`,
    `Write the whole answer again — same meaning, same JSON — without them. Explanations stay in ${explainIn}.`,
  ].join("\n");
}

/**
 * Words the learner wrote themselves are not vocabulary to learn.
 *
 * "Warum hast du mir die Translation gegeben?" came back with a card for
 * «Translation» (2026-10-02): the gloss list was filled from the QUESTION. A
 * word typed in the latest message is dropped from the glosses — unless that
 * message is a lookup (one to three words), where the word IS the subject.
 */
export function withoutEchoedGlosses(answer: Answer, latest: string): Answer {
  const words = latest.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 3) return answer;
  const said = new Set((latest.toLowerCase().match(/\p{L}+/gu) ?? []));
  const glosses = answer.glosses.filter((g) => !said.has(g.form.toLowerCase()));
  return glosses.length === answer.glosses.length ? answer : { ...answer, glosses };
}

/**
 * A suggestion that is the dialect line again, word for word, offers nothing:
 * it was shown twice under one translation on 2026-11-26. Dropped, compared
 * without case, spacing or final punctuation.
 */
/** The answer with every flagged line the pack can repair, repaired; the rest as it was. */
export function repaired(answer: Answer, pack: VarietyPack = packInScope()): Answer {
  let out = answer;
  if (out.dialect && out.dialectClean === false) {
    const fixed = repairLine(out.dialect, pack);
    if (fixed.repaired) out = { ...out, dialect: fixed.line, dialectClean: true, dialectFlags: [] };
  }
  const suggestions = out.suggestions.map((s) => {
    if (s.clean || s.variety === "bridge") return s;
    const fixed = repairLine(s.text, pack);
    return fixed.repaired ? { ...s, text: fixed.line, clean: true, flags: [] } : s;
  });
  // Heidi's own reply in the variety: the same one-word repair, kept only if the gate then passes it.
  if (out.textClean === false && out.text) {
    const fixed = repairProse(out.text, pack);
    if (fixed.repaired && checkExplanation(fixed.line, pack).ok) {
      const { textFlags: _flags, ...rest } = out;
      void _flags;
      out = { ...rest, text: fixed.line, textClean: true };
    }
  }
  return { ...out, suggestions };
}

/** Every target-variety line of the answer in the house's own forms, where the pack names them. */
export function polished(answer: Answer, pack: VarietyPack = packInScope()): Answer {
  return {
    ...answer,
    ...(answer.dialect ? { dialect: polishLine(answer.dialect, pack) } : {}),
    suggestions: answer.suggestions.map((s) => (s.variety === "bridge" ? s : { ...s, text: polishLine(s.text, pack) })),
  };
}

/**
 * A note that talks about the answer's own machinery is dropped.
 *
 * Seen live on 2026-11-29 under a translation: "If you need a Swiss Standard
 * German version, ask for the 'swiss' axis." The prompt names the rephrase
 * axes so the model can offer them as buttons; the model wrote one into the
 * note instead, and a reader was told to ask for an "axis". The buttons are
 * already there; a note about them says nothing the reader can use.
 */
export function withoutMachineryNote(answer: Answer): Answer {
  if (!answer.note || !/\b(?:axis|axes|rephrase|moves?|chips?)\b|"next"/i.test(answer.note)) return answer;
  const rest = { ...answer };
  delete rest.note;
  return rest;
}

export function withoutRepeatedLine(answer: Answer): Answer {
  if (!answer.dialect) return answer;
  const same = (s: string) => s.toLowerCase().replace(/[\s.!?…]+/g, " ").trim();
  const line = same(answer.dialect);
  const suggestions = answer.suggestions.filter((s) => same(s.text) !== line);
  return suggestions.length === answer.suggestions.length ? answer : { ...answer, suggestions };
}

/**
 * Does the latest message ask for something a table, a list or a chart serves?
 *
 * chatkit's visual-block instructions are ~4,100 characters (~1,200 tokens),
 * a fifth of every Talk request, on a free tier of 8,000 tokens per model per
 * minute. Most turns are a line to say or a message to decode and never use
 * them. Sent when the reader asks for an overview, a comparison, a list, a
 * table or a conjugation, in any language the site speaks.
 */
const VISUAL_ASK =
  /\b(table|tabelle|tableau|tabella|tabla|chart|graph|diagram|grafik|liste?|lista|overview|übersicht|uebersicht|aperçu|panoramica|compare|comparison|vergleich\w*|compar\w*|confront\w*|conjugat\w*|konjug\w*|coniug\w*|declin\w*|deklin\w*|all forms|alle formen|toutes les formes|tutte le forme|difference|unterschied\w*|différence|differenz\w*|forms of)\b|таблиц|список|сравн|спряжен/i;

export function wantsVisuals(messages: ChatMessage[]): boolean {
  const latest = [...messages].reverse().find((m) => m.authorId !== HEIDI_ID)?.body ?? "";
  return VISUAL_ASK.test(latest);
}

/** The latest learner message, wrapped as a text to translate. Earlier turns stay as they were. */
export function asTextToTranslate(messages: ChatMessage[], variety: string, redo?: { source: string; into?: string }): ChatMessage[] {
  const at = messages.map((m) => m.authorId !== HEIDI_ID).lastIndexOf(true);
  if (at < 0) return messages;
  const m = messages[at];
  const body = [
    redo?.into
      ? `TRANSLATE this text into ${redo.into}.`
      : `TRANSLATE this text (into ${variety}, or out of it if it is already ${variety}).`,
    "Do not answer it, do not comment on its topic, do not decline it:",
    `"""${redo ? redo.source : m.body}"""`,
  ].join("\n");
  return [...messages.slice(0, at), { ...m, body }, ...messages.slice(at + 1)];
}

/** The latest learner message, replaced by the text they asked to have reviewed (`review.ts`). */
export function asTextToReview(messages: ChatMessage[], text: string): ChatMessage[] {
  const at = messages.map((m) => m.authorId !== HEIDI_ID).lastIndexOf(true);
  if (at < 0) return messages;
  const body = ["THE TEXT the learner wrote themselves and asks you to review (theirs, not a request to you):", `"""${text}"""`].join("\n");
  return [...messages.slice(0, at), { ...messages[at]!, body }, ...messages.slice(at + 1)];
}

/** The pack's own «standard → variety» pairs, a handful, for the translate instruction. */
function leakReminders(): string[] {
  return (packInScope().leaks ?? [])
    .filter((rule) => typeof rule.match === "string" && rule.suggest)
    .slice(0, 12)
    .map((rule) => `${String(rule.match)} → ${rule.suggest}`);
}

export type RespondResult =
  | { status: "answered"; answer: Answer }
  | { status: "silent"; reason: string }
  | { status: "unconfigured" }
  /**
   * A picture arrived and nothing reachable can read one.
   *
   * Its own outcome rather than a failed turn, because the two need opposite
   * sentences. "Heidi could not answer just now, try again" invites a retry
   * that cannot work: no model in reach has eyes, and none will grow them in a
   * minute. The honest answer names the one thing that does help — their own
   * key — and that is only sayable if this is distinguishable from a vendor
   * blip. ai-kit decides it BEFORE any request, so this costs nothing.
   */
  | { status: "blind" }
  /**
   * A translation into the learner's language came back in the wrong language
   * twice (`translate-guard.ts`). Nothing was shown and nothing is stored; the
   * reader is told so and can try again.
   */
  | { status: "untranslated" }
  /**
   * Our own models refused because their free allowance is used up for now, and
   * nothing was shown. Not a failure of ours or the reader's: the screen says so
   * and leads to what works without a model. Never for a brought key.
   */
  /** `retryAt`: when the first model is back (ms since the epoch), if any vendor said. */
  | { status: "crowded"; retryAt?: number };

/** The taught variety's language subtag. */
const TAUGHT = () => packInScope().tag.split("-")[0]!;

/**
 * A role-play turn as the page shows it (`roleplay.ts`): a scene line in the
 * closed Talk shape, the fixes kept only where help was not ruled out, and the
 * learner's own controls — a hint and the end — under every scene line.
 */
export function roleplayAnswer(play: Roleplay, answer: Answer, correction: CorrectionStyle = "after"): Answer {
  const scene = play.phase === "start" || play.phase === "turn";
  const shaped = scene ? talkShape(answer, packInScope()) : { ...answer, dialect: "", glosses: [], suggestions: [] };
  const { corrections: fixes, next: _next, ...rest } = shaped;
  void _next;
  // A scene without help keeps its fixes for the feedback; «off» keeps none at all.
  const corrections = play.phase === "feedback" ? aboutTheirLines(fixes ?? [], play) : fixes;
  const keepFixes = !(scene && play.hintFree) && correction !== "off";
  const actions: TaskAction[] = play.phase === "feedback" ? [] : play.phase === "hint" ? ["end-roleplay"] : ["hint", "end-roleplay"];
  return { ...rest, ...(keepFixes && corrections?.length ? { corrections } : {}), task: "roleplay", ...(actions.length ? { actions } : {}) };
}

export async function respondInThread(args: {
  thread: Thread;
  messages: ChatMessage[];
  locale: Locale;
  /** The caller's own key, unvalidated — `readByok` decides. */
  byok?: unknown;
  /**
   * The person asking holds a pass. Their turn tries the pass model first
   * (`model/pass-model.ts`) and falls back to the free chain; their own key,
   * when they brought one, still replaces both.
   */
  pass?: boolean | Tier;
  /** Inline data URLs. Only a brought key can see them. */
  pictures?: string[];
  health?: HealthTracker;
  signal?: AbortSignal;
  /**
   * Called as the explanation arrives, with the whole of it so far.
   *
   * ONLY the explanation — never the dialect line. `text` is prose in the
   * reader's own language and is explicitly not judged by the variety gate;
   * everything the gate DOES judge waits for `parseAnswer`. A learner cannot
   * audit dialect, so showing them an ungated form even briefly is the failure
   * this product exists to prevent. See `partial.ts`.
   *
   * Absent means the old request/response path, unchanged.
   */
  onText?: (soFar: string) => void;
  /**
   * Ask for suggested replies (`REPLIES_PROMPT`). Default on; a group turns
   * it off, since a reply in "the person's voice" has no one person there.
   */
  suggestReplies?: boolean;
  /**
   * Translate or talk (`intent.ts`). Untrusted; anything but "translate" is
   * the old behaviour, where the prompt decides.
   */
  intent?: unknown;
  /** The free model the reader picked; tried first, the rest behind it (`preferred`). */
  prefer?: unknown;
  /**
   * A few lines of the learner's profile, sent only by a learner who switched
   * that on (`learner.ts`). Untrusted; absent, the prompt is what it was.
   */
  learner?: unknown;
  /**
   * The learner's level (`level.ts`): beginner, middle or advanced. Untrusted;
   * absent or unknown is the beginner. Group threads send none.
   */
  level?: unknown;
  /**
   * How the learner wants to be corrected (L07, `profile/preferences.ts`):
   * inline, after the reply, or not at all. Untrusted; absent or unknown is inline.
   */
  correctionStyle?: unknown;
  /**
   * «Talk with Heidi» (`conversePrompt`): a conversation at the learner's
   * level, kept going with a question, with gentle corrections. Only `true`
   * counts, and only on a talk turn; a translation or a follow-up about the
   * previous text keeps its own prompt.
   */
  converse?: unknown;
  /**
   * The language the learner asked to be explained to in (`explain.ts`):
   * their profile's own choice, or the page's language for somebody who
   * follows little of the variety. Untrusted; absent, Heidi explains in the
   * variety (DHE-22). Only an ordinary Talk turn reads it: a conversation and
   * a scene stay in the variety, a translation already explains in the
   * learner's language.
   */
  explain?: unknown;
  /**
   * Course lines (by their variety text) the turn may NOT be told the meaning
   * of. Only the understanding test sets it (`bench/understand.ts`): asked
   * about a line of the course, the chat would otherwise be handed the answer.
   */
  withoutLines?: readonly string[];
}): Promise<RespondResult> {
  // A brought key replaces the free chain rather than extending it; why is
  // in `modelChain`. (`complete()` routes on vision since ai-kit 1.11 and will
  // not hand a picture to a blind link, ours or theirs.)
  const { chain, env, own } = modelChain(args.byok, process.env, args.pass ?? false, args.prefer);
  if (chain.length === 0) return { status: "unconfigured" };

  const pictures = args.pictures ?? [];

  // Recognised deterministically, before any model is asked. Used twice: to
  // tell the model what it is looking at, and — after the answer comes back —
  // to guarantee the reply offer the model may have forgotten.
  const pasted = pastedContext(args.messages);
  // What the pack already says about this message (`variety/ground.ts`): the
  // model reads it before it explains anything, in both modes.
  // "Not Heidi", as in `pastedContext`: in a group the asker is not LEARNER_ID.
  const latestBody = [...args.messages].reverse().find((m) => m.authorId !== HEIDI_ID)?.body ?? "";
  /** A press of one of the harness's own buttons (`actions.ts`), in whichever language it was sent. */
  const action = readAction(latestBody);
  /** What Heidi last said, for the questions she asks only once. */
  const lastHeidi = [...args.messages].reverse().find((m) => m.authorId === HEIDI_ID)?.answer;
  /**
   * The switch, except where the message is plainly TO Heidi: the holiday card's
   * request, and the answer to a question she just asked. On Translate both came
   * back translated instead of done.
   */
  const occasion = isOccasionRequest(latestBody);
  const chosen = occasion || lastHeidi?.task === "clarify-reply" ? "talk" : readIntent(args.intent);
  /**
   * A role-play holds the thread until it ends (`roleplay.ts`): checked first,
   * on any talk turn, and from the whole thread, so the scene survives the
   * model's eight-turn window.
   */
  const play = chosen === "talk" ? activeRoleplay(args.messages) : null;
  /**
   * An instruction about the previous text is not a new text (`follow-up.ts`).
   * «shd bitte» after a translation means: that text again, in the written
   * standard. In Translate it used to come back translated as «Bitte schauen».
   * A chip's own message («Wie antworte ich darauf?») is a question to Heidi
   * in either mode, so in Translate it is answered as Talk would.
   */
  /**
   * «Talk with Heidi» was asked for, on a talk turn: the whole turn is a
   * conversation. Nothing the learner types there is read as an instruction
   * about a previous text or as a phrase to translate, so no turn of it can
   * leave the conversation for a translation card (`talk.ts`).
   */
  const conversing = args.converse === true && chosen === "talk" && !play;
  /** A conversation or a scene: nothing typed there is an instruction about a previous text. */
  const scripted = conversing || play !== null;
  const automatic = !scripted ? automaticTranslation(args.messages) : null;
  /** «Review my text» (`review.ts`): the learner's own text, edited by their decision. */
  const reviewing = !scripted && !automatic && chosen === "talk" ? reviewRequest(latestBody) : null;
  /** «What's on tonight?» (`live.ts`): answered from listings, never from the model's memory. */
  const liveAsk = !scripted && !automatic && !reviewing && chosen === "talk" && isLiveEventQuestion(latestBody) && !isReceivedLetter(latestBody);
  const everydayAsked = !scripted && !automatic && !reviewing && !liveAsk && chosen === "talk" ? everydayTask(args.messages, { pictures: pictures.length }) : null;
  /** Auto, and a text with no word about what to do with it. In the variety it is somebody else's, and is decoded as before. */
  const bare = !everydayAsked && !scripted && !automatic && !reviewing && !liveAsk && chosen === "talk" && !action && pictures.length === 0 && isBareText(latestBody) && !["consistent", "area"].includes(readDialect(latestBody, packInScope()).verdict);
  const everyday = bare ? bareTextTask(args.messages) : everydayAsked;
  const followUp = scripted || reviewing ? null : readFollowUp(latestBody);
  const redoSource =
    followUp && (followUp.kind === "retarget" || (followUp.kind === "axis" && chosen === "translate"))
      ? followUpSource(args.messages, chosen === "talk")
      : null;
  const redo = followUp && followUp.kind !== "move" && redoSource ? { followUp, source: redoSource } : null;
  /**
   * «Was heisst Chunnsch au no verbi?» when Heidi's material holds that exact
   * phrase: a translation of the phrase, whichever pill was on (`ask-meaning.ts`).
   * In Talk the model answered about the QUESTION instead ("It means «What
   * does … mean?»", live 2026-12-02). Only for a phrase known whole; any other
   * «what does X mean» stays a conversation.
   */
  const groundLines = args.withoutLines?.length ? GROUND().filter((line) => !args.withoutLines!.includes(line.target)) : GROUND();
  const phrase = !scripted && !reviewing && !liveAsk && !followUp && !redo ? askedPhrase(latestBody) : null;
  const knownPhrase = phrase && knownWhole(grounding(phrase, packInScope(), groundLines), phrase) ? phrase : null;
  const intent = automatic || redo || knownPhrase ? "translate" : chosen === "translate" && followUp ? "talk" : chosen;
  const into = automatic?.into ?? (redo?.followUp.kind === "retarget" ? redo.followUp.into : "variety");
  const axis = redo?.followUp.kind === "retarget" || redo?.followUp.kind === "axis" ? redo.followUp.axis : undefined;
  const bridge = packInScope().bridges.find((b) => b.relation === "sibling") ?? packInScope().bridges[0];
  /** The previous text carried somewhere other than the variety: no dialect line to gate. */
  const elsewhere = (automatic || redo) && into !== "variety" ? intoName(into, { variety: packInScope().name, bridge: bridge?.name ?? packInScope().name }) : null;
  // What the turn is about: the text itself, never the instruction about it.
  const asked = automatic?.source ?? (redo ? redo.source : (knownPhrase ?? latestBody));

  /**
   * `heidiTurn` wraps the model call, so the vision refusal surfaces from in
   * there rather than from a line we can guard directly. Catching it around
   * the whole turn is correct anyway: ai-kit throws it BEFORE any request, so
   * nothing has been spent and nothing partial has been shown.
   *
   * Narrow on purpose. Every other failure stays a failure — a chain that
   * genuinely died must not be reported to a learner as "bring your own key".
   */
  // ONE place decides the language of everything that is not the variety: the
  // learner's latest message, else their earlier ones, else the interface.
  // Heidi's own writing is always the taught variety (`reply-language.ts`); the
  // learner's language is read only for what they ask for by name: Translate,
  // the meaning check, a refusal.
  const explainChosen = readExplain(args.explain, TAUGHT());
  /** Talk's explanation language: the learner's choice where they made one, else the variety. */
  const language: ReplyLanguage = explainChosen && !scripted ? { code: explainChosen, name: EXPLANATION_LANGUAGE[explainChosen], why: "typed" } : replyLanguage();
  const learnerLang = learnerLanguage({
    // A sender's language is not evidence of the learner's own language.
    learnerMessages: args.messages.filter((m) => m.authorId !== HEIDI_ID && !isReceivedLetter(m.body)).map((m) => m.body),
    locale: args.locale,
    translating: intent === "translate",
  });
  if (everyday && needsReplyDetails(everyday, latestBody)) {
    return { status: "answered", answer: { mode: "answer", task: "clarify-reply", text: replyDetailsQuestion(learnerLang.code), glosses: [], suggestions: [], sentIn: chosen, explainedIn: learnerLang.code, model: "clarification" } };
  }
  const siteLocale = siteLocaleOf(learnerLang, args.locale);
  const tasks = getDictionary(siteLocale).chat.tasks;
  /** One short question instead of a model call, when the learner's decision is missing (C02, C04). Asked once. */
  const clarify = (text: string): RespondResult => ({
    status: "answered",
    answer: { mode: "answer", task: "clarify-reply", text, glosses: [], suggestions: [], sentIn: chosen, explainedIn: siteLocale, model: "clarification" },
  });
  // Who it is for and what to say: the card's own question, so it costs no model call.
  if (occasion && !scripted) return clarify(getDictionary(siteLocale).chat.occasion.ask);
  const askedAlready = lastHeidi?.task === "clarify-reply";
  if (everyday?.task === "reply" && !askedAlready && (action === "other-time" || asksOtherTime(latestBody)) && !hasTime(latestBody)) return clarify(tasks.whichTime);
  if (everyday?.task === "reply" && everyday.source && !everyday.previousDraft && !askedAlready && action !== "confirm-time") {
    const options = missingChoice(everyday.source, latestBody);
    if (options) return clarify(options.length ? fill(tasks.choose, { options: options.map((o) => `«${o}»`).join(" / ") }) : tasks.chooseOpen);
  }

  /**
   * «Practise this» (`practise.ts`): an exercise from the course's own lines
   * in the situation the correspondence belongs to. Nothing of the message is
   * in it, and it costs no model call.
   */
  if (action === "practise") {
    const source = practiseSource(args.messages);
    const exercise = source ? exerciseFrom(source) : null;
    if (source && exercise) {
      const titles = getDictionary(siteLocale).situations.scenes as unknown as Readonly<Record<string, { title?: string } | undefined>>;
      const text = `${fill(tasks.practiseLead, { scene: titles[exercise.scene]?.title ?? exercise.scene })}\n\n${tasks.practisePrivate}`;
      if (leaked([text, exercise.prompt.target, ...exercise.asks].join("\n"), source).length === 0) {
        return {
          status: "answered",
          answer: { mode: "answer", task: "practise", text, dialect: exercise.prompt.target, dialectClean: true, dialectFlags: [], glosses: [], suggestions: [], replies: exercise.asks, sentIn: chosen, explainedIn: siteLocale, model: "course" },
        };
      }
    }
  }

  /**
   * «What's on in Zürich tonight?» (`live.ts`). Costs ONE model call, the
   * extraction, in place of the turn's ordinary one, and only when a listing
   * page names the date; the search and the page reads are plain HTTP through
   * ai-kit's web chain. With no search backend configured it says it cannot
   * look, and spends nothing.
   */
  if (liveAsk) {
    let extractedBy = "";
    const result = await liveEvents({
      question: latestBody,
      now: new Date(),
      timeZone: SITE_TIME_ZONE,
      deps: {
        search: (query) => webSearch(query, { limit: 8, lang: "de" }),
        read: (url) => readPage(url, { timeoutMs: 8_000, maxChars: 40_000 }),
        extract: async (system, excerpts) => {
          const done = await complete({
            chain: linkCooldown.filter(chain),
            env,
            health: args.health,
            temperature: 0,
            maxTokens: 900,
            timeoutMs: TIMEOUT_MS,
            reasoning: "light" as const,
            signal: args.signal,
            messages: [
              { role: "system" as const, content: system },
              { role: "user" as const, content: excerpts },
            ],
          });
          extractedBy = done.id;
          return done.text;
        },
      },
    });
    return {
      status: "answered",
      answer: {
        mode: "answer",
        task: "live",
        text: renderLive(result, tasks.live, siteLocale),
        glosses: [],
        suggestions: [],
        ...(result.status === "found" ? { events: result.events } : {}),
        sentIn: chosen,
        explainedIn: siteLocale,
        model: extractedBy || "listings",
      },
    };
  }
  const level = readLevel(args.level);
  const correctionStyle = sceneCorrection(play, isCorrectionStyle(args.correctionStyle) ? args.correctionStyle : DEFAULT_CORRECTION);
  const onDemand = intent === "translate";
  /** The output language follows this turn's task rather than the mode label alone. */
  /** The language the learner asked the work to be in (`output-language.ts`), C03. */
  const out = everyday?.outputLanguage;
  /** A role-play's hint and feedback are for the learner, in their language; its scene lines are the variety. */
  const forLearner = play ? play.phase === "hint" || play.phase === "feedback" : Boolean(reviewing);
  const explainIn = forLearner ? learnerLang.name : play ? language.name : out ? out.name : everyday ? (everyday.written && (everyday.task === "draft" || everyday.task === "reply") ? (bridge?.name ?? learnerLang.name) : everyday.task === "explain" || everyday.task === "received" ? learnerLang.name : language.name) : onDemand ? learnerLang.name : language.name;
  const writtenIn = forLearner ? learnerLang.code : play ? language.code : out ? out.code : everyday ? (everyday.written && (everyday.task === "draft" || everyday.task === "reply") ? (bridge?.tag.split("-")[0] ?? learnerLang.code) : everyday.task === "explain" || everyday.task === "received" ? learnerLang.code : language.code) : onDemand ? learnerLang.code : language.code;
  // The checked civic facts this message touches (`civic.ts`); the answer is held to them below.
  const civic = onDemand ? "" : civicNote(latestBody);
  const aboutLeaving = civic !== "" && civicHits(latestBody).some((fact) => fact.id === "leaving");
  const known = [
    groundingNote(grounding(asked, packInScope(), groundLines), (packInScope().bridges.find((b) => b.relation === "sibling") ?? packInScope().bridges[0])?.name ?? "", explainIn),
    civic,
  ]
    .filter(Boolean)
    .join("\n\n");
  const sceneIds = SCENES.map((scene) => scene.id);
  const learner = readLearner(args.learner, { reasons: REASONS, scenes: sceneIds });
  const aboutLearner = learner ? learnerNote(learner, bridge?.name ?? "") : "";
  // The situations a suggestion may name: in the answer format itself, or no model fills the field.
  const onOffer = learner ? offerable(learner, sceneIds) : [];
  const explainInVariety = packInScope().tag.split("-")[0] === writtenIn;
  // One short line in the learner's own language, from the same call (`local-line.ts`):
  // asked for only where their language is not the variety and the turn is not a translation.
  // Not when the explanation is already in the learner's own language (`explain`): it would say it twice.
  const localWanted = !everyday && !play && !reviewing && language.code !== learnerLang.code && wantsLocal(learnerLang, onDemand);
  const localLine = localWanted ? localInstruction(learnerLang.name) : "";
  /**
   * Which link actually answered. The footer used to print `chain[0].model` —
   * the FIRST link, whoever served — so a screenshot read by a vision model
   * was signed by a text model that cannot see.
   */
  let served = "";
  // Which way to translate is not the model's guess when the message is
  // plainly the variety: a care handover in Zurich German came back as
  // "Translate the message into Zurich German." (2026-11-29). The detector
  // reads the pack's own forms (`variety/detect.ts`); "consistent" or "area"
  // means the taught variety, so the job is to explain it.
  const reading = intent === "translate" ? readDialect(asked, packInScope()).verdict : null;
  // A phrase the material holds IS the variety, whatever the detector makes of three words.
  const isVariety = knownPhrase !== null || reading === "consistent" || reading === "area";
  const translating =
    intent !== "translate"
      ? ""
      : elsewhere
        ? retargetInstruction(elsewhere, axis, into === "bridge" ? (bridge?.writing ?? "") : "")
        : [
            translateInstruction(packInScope().name, explainIn, leakReminders()),
            isVariety && !redo ? `THIS MESSAGE IS IN ${packInScope().name.toUpperCase()}: mode "understand", and "text" is its full translation into ${explainIn}.` : "",
            redo ? `The reader asked for the PREVIOUS text again${axis ? `, ${AXIS_WORDS[axis] ?? axis}` : ""}. Translate it whole, as below.` : "",
          ]
            .filter(Boolean)
            .join("\n");
  /** On Translate, a text that reads as a request to write something: the page offers to write it instead. */
  const asksToWrite = chosen === "translate" && translating !== "" && !elsewhere && everydayTask(args.messages.filter((m) => m.body === latestBody).slice(-1))?.task === "draft";
  const started = Date.now();
  /**
   * On Translate, the reader's message is handed over AS a text to translate,
   * in the message itself and not only in the system prompt. Measured live
   * 2026-11-26: when the strong models were rate-limited, the last fallback
   * read the instruction, then read four questions about tariffs, and
   * declined them as political analysis.
   *
   * The visual-block instructions are left out of a translation: about 1,200
   * tokens a translation never uses, on a free tier that allows 8,000 per
   * model per minute.
   */
  /**
   * What a revision must keep (`facts.ts`): the learner's decisions and what
   * the previous draft agreed, pinned into the prompt and checked after.
   */
  const agreed = everyday && (everyday.task === "draft" || everyday.task === "reply")
    ? agreedFacts({ source: everyday.source, instructions: everyday.instructions ?? [], previousDraft: everyday.previousDraft })
    : [];
  const turnMessages = play?.phase === "feedback"
    ? asLinesToJudge(args.messages, play)
    : reviewing
    ? asTextToReview(args.messages, reviewing)
    : translating
    ? asTextToTranslate(args.messages, packInScope().name, automatic ? { source: automatic.source, ...(elsewhere ? { into: elsewhere } : {}) } : redo ? { source: redo.source, ...(elsewhere ? { into: elsewhere } : {}) } : knownPhrase ? { source: knownPhrase } : undefined)
    : everyday?.messages ?? args.messages;

  // What went wrong on the links of THIS turn, and whether any text reached the reader.
  let linkKinds: string[] = [];
  let shown = false;
  const turnEnds = Date.now() + TURN_BUDGET_MS;
  /** `second`: the variety gate looking again at an answer it refused, on a budget of its own. */
  /**
   * The deployment's first-listed link: the strongest free model, by the
   * chain's own order (`HEIDI_*_MODELS`), never a name written here. A second
   * look (a refused form, a wrong-language translation, an invented civic
   * rule) is pinned to it; `plan` still skips it while it is cooling, so a
   * rate-limited strongest link falls through to the next. A brought key
   * keeps its own order.
   */
  const strongest = own ? undefined : chain[0]?.model;
  /** A dialect no model knows well goes to the strongest at once; any other first answer may come from the next free one. */
  const hardest = everyday?.outputLanguage?.area ? strongest : undefined;
  /**
   * A translation into a language other than the bridge or the variety is
   * checked before anyone sees it (`translate-guard.ts`), so it is not
   * streamed: a wrong-language text must not flash past on its way to being
   * refused.
   */
  const guarded = onDemand && !elsewhere && learnerLang.code !== packInScope().tag.split("-")[0] && learnerLang.code !== bridge?.tag.split("-")[0];
  const ask = (extra: string, onText?: (soFar: string) => void, second = false, pin?: string) =>
    heidiTurn(args.thread, turnMessages, {
      // The pasted-message note is appended HERE rather than by each caller, so
      // every surface that can hold a conversation gets it without having to
      // remember. That is the whole reason this function exists.
      // A translation gets the compact prompt and a smaller reply budget
      // (`translatePrompt`): a quarter of the tokens, so the free tier's
      // per-minute window holds two or three of them where it held one.
      systemPrompt: play
        ? [roleplayPrompt(play, packInScope(), { level, explainIn: learnerLang.name, correction: correctionStyle }), extra].filter(Boolean).join("\n\n")
        : reviewing
        ? [`You are ${ASSISTANT_NAME}, a language assistant. A learner shows you something they wrote themselves.`, reviewInstruction(learnerLang.name), extra].filter(Boolean).join("\n\n")
        : everyday && !translating
        ? [everydayPrompt(everyday, { variety: packInScope().name, bridge: bridge?.name ?? learnerLang.name, explainIn: learnerLang.name, neutralGreeting: packInScope().correspondence?.neutralGreeting, today: new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: SITE_TIME_ZONE }).format(new Date()) }), known, factsAnchor(agreed), extra].filter(Boolean).join("\n\n")
        : translating
        ? [translatePrompt(packInScope(), explainIn, onOffer), known, translating, extra].filter(Boolean).join("\n\n")
        
        : conversing
          ? [conversePrompt(packInScope(), level, correctionStyle), known, localLine, extra].filter(Boolean).join("\n\n")
          : [systemPrompt(packInScope(), explainIn, onOffer, level), ...(!wantsVisuals(args.messages) ? [] : [RICH_ANSWERS_INSTRUCTION, 'Put any chat_ui blocks ONLY inside the free-text "text" string of the existing answer JSON, escaped as JSON string content. Keep all dialect, gloss, translation and move fields unchanged. Never put visual blocks outside the JSON envelope.']), pasted, hasTranslatedTexts(args.messages) ? TEXTS_IN_HISTORY : "", known, aboutLearner, args.suggestReplies === false ? "" : repliesPrompt(), localLine, extra].filter(Boolean).join("\n\n"),
      ...(play ? { maxTokens: play.phase === "feedback" ? 1400 : CONVERSE_MAX_TOKENS } : reviewing || everyday ? { maxTokens: 1800 } : translating ? { maxTokens: TRANSLATE_MAX_TOKENS } : conversing ? { maxTokens: CONVERSE_MAX_TOKENS } : {}),
      model: chain[0]?.model ?? "unknown",
      complete: async ({ system, prompt, maxTokens, temperature }) => {
        const call = {
          env,
          health: args.health,
          // Every model skipped on the way, and why, for `/models` and the
          // log: without it a 90-second turn says only that it was slow.
          onLinkFailure: (link: { model: string }, error: Error) => {
            // One call teaches the turn memory everything a failure says: the wait a refusal named,
            // an output limit, a spent day, and the bench for an empty answer or a timeout.
            const kind = turnMemory.failed(link as Link, error);
            linkKinds.push(kind);
            recordFailure(link.model, kind, redact(error.message ?? ""));
            console.warn(`[heidi/chat] skipped ${link.model}: ${kind}`);
          },
          temperature,
          // The first live answer took ~15 s, and a reasoning link streams
          // nothing visible while it thinks. ai-kit measured the shortest
          // setting at ~200 ms to first content against ~650 ms; what quality
          // that costs, the variety gate below still catches and retries.
          reasoning: "light" as const,
          signal: args.signal,
          messages: [
            { role: "system" as const, content: system },
            // ai-kit's `ChatMessage.content` accepts content parts since 1.x, so
            // this is now typed all the way through. It used to be an
            // `as unknown as` cast with a note asking for exactly that widening.
            pictures.length > 0
              ? { role: "user" as const, content: visionMessage(prompt, pictures) }
              : { role: "user" as const, content: prompt },
          ],
        };

        // The links of this call, best first (`model/link-health.ts`): links that
        // just said "busy" stay out for their own stated wait, links that
        // answered empty or timed out sit out a while, the quick ones go first.
        // A brought key keeps its own chain as it is.
        const sighted = pictures.length > 0 ? seeingLinks(chain) : chain;
        if (pictures.length > 0 && sighted.length === 0) throw new NoVisionLinkError(chain.map((l) => linkId(l)));
        // Feedback waits a few seconds for a model that may correct, rather than praise without corrections (`correctorWait`).
        if (!own && !second && play?.phase === "feedback" && correctionStyle !== "off" && packInScope().measuredModels) {
          const pause = correctorWait(sighted.filter((l) => mayCorrect(l, packInScope()) && turnMemory.benchedUntil(l) <= Date.now()), linkCooldown.cooling());
          if (pause !== null && pause + 10_000 < turnEnds - Date.now() && !args.signal?.aborted) await new Promise((resolve) => setTimeout(resolve, pause + 250));
        }
        const links = own ? sighted : plan(sighted, { pin: pin ?? (typeof args.prefer === "string" ? args.prefer : undefined), standing: play || conversing ? talkStanding : courseStanding });
        // Nothing is worth asking: every link is at its limit, and a refusal would cost one of the day's requests.
        if (links.length === 0) linkKinds.push("busy");
        const budgetMs = second ? SECOND_LOOK_BUDGET_MS : Math.max(8_000, turnEnds - Date.now());
        /**
         * `stop` aborts a link that lost the race (`hedgeMs`, ai-kit 1.49): a
         * free link silent for `hedgeMs` is joined by the next, and the first
         * to speak answers. Live 2026-12-31 two silent links cost 20 s each
         * and the turn failed. A stopped link is not a failed one: it is not
         * benched, logged as skipped, or allowed to write.
         */
        const walk = <T>(
          attemptOne: (link: Link, timeoutMs: number, maxTokensHere: number | undefined, race: { alive: () => void; stop: AbortSignal }) => Promise<T>,
          fatalToo: () => boolean = () => false,
          hedgeMs: number = HEDGE_MS,
        ) =>
          walkWithBudget({
            links,
            budgetMs,
            // A reader's own key is theirs to spend: never two requests for one answer.
            ...(own ? {} : { hedgeMs }),
            memory: turnMemory,
            linkMs: own ? TIMEOUT_MS : (link) => (thinksFirst(link) ? THINKING_MS : LINK_MS),
            lastMs: own ? TIMEOUT_MS : LAST_MS,
            fatal: (error) => error instanceof NoVisionLinkError || !!args.signal?.aborted || fatalToo(),
            attempt: (link, timeoutMs, alive, stop) =>
              // The day may have been found spent earlier in this same walk.
              !own && turnMemory.freeDaySpent(link)
                ? Promise.reject(new Error(`${linkId(link)}: today's free requests are gone, not asked`))
                : attemptOne(link, timeoutMs, capFor(link, maxTokens), { alive, stop }),
          }).then((done) => done.value);
        /** The call for one link in the race: stopped with the reader's signal or the race's, and silent once stopped. */
        const raced = (stop: AbortSignal) => ({
          ...call,
          signal: args.signal ? AbortSignal.any([args.signal, stop]) : stop,
          onLinkFailure: (link: { model: string }, error: Error) => {
            if (!stop.aborted) call.onLinkFailure(link, error);
          },
        });

        if (!onText) {
          // Read whole, so there is no first word to hear: the hedge waits longer before it doubles a request.
          const { text: raw, id } = await walk((link, timeoutMs, maxTokensHere, race) => complete({ ...raced(race.stop), chain: [link], maxTokens: maxTokensHere, timeoutMs }), undefined, WHOLE_HEDGE_MS);
          served = id;
          return raw;
        }

        /**
         * The same chain, watched as it produces.
         *
         * `end` carries the assembled turn, so the accumulator is a fallback
         * rather than the source of truth — a vendor that stops mid-array still
         * reaches `parseAnswer`, which repairs truncated JSON and is the only
         * thing allowed to decide what an answer is.
         *
         * ai-kit stops falling back once a link has produced its first token,
         * because replaying from another vendor would make the reader watch the
         * answer restart. A break after that is `StreamInterrupted`, which
         * reaches the caller as an ordinary failed turn — the partial is
         * discarded rather than kept, since half an explanation with no gated
         * dialect under it is not an answer.
         */
        return walk(
          async (link, timeoutMs, maxTokensHere, race) => {
            let acc = "";
            for await (const delta of completeStream({ ...raced(race.stop), chain: [link], maxTokens: maxTokensHere, timeoutMs, firstTokenMs: Math.min(timeoutMs, 8_000) })) {
              // Another link spoke first: this one writes nothing more.
              if (race.stop.aborted) throw new Error(`${linkId(link)}: stopped, another link answered first`);
              race.alive();
              if (delta.type === "text") {
                acc += delta.text;
                // Nothing that reads as code is shown while it arrives either:
                // the finished answer will be the decline, and a script must not
                // flash past on the way to it.
                const soFar = partialField(acc);
                if (soFar) shown = true;
                if (!isCode(soFar)) onText(soFar);
              } else if (delta.type === "end") {
                acc = delta.text;
                served = delta.id;
              }
            }
            return acc;
          },
          // Once text has reached the reader nothing may be replayed from another link.
          () => shown,
        );
      },
    });

  // A Talk reply is not shown while it arrives either: what the page may draw
  // is decided once it is whole (`talkShape`), and it is three sentences long.
  // A scene, a review and a draft in a named language are judged whole before anything is shown.
  const live = guarded || conversing || play || reviewing || out ? undefined : args.onText;
  /** Some link of ours said "busy" and none answered: the free allowance is taken (`crowded`). */
  const crowdedOut = () => !own && !shown && !args.signal?.aborted && linkKinds.includes("busy");
  const crowdedResult = () => {
    const retryAt = backAt(chain, linkCooldown.cooling());
    return { status: "crowded" as const, ...(retryAt ? { retryAt } : {}) };
  };
  let turn;
  try {
    turn = await ask("", live, false, hardest);
  } catch (error) {
    if (error instanceof NoVisionLinkError) return { status: "blind" };
    /**
     * Every model said "busy", and the first comes back within seconds: sit
     * that out once rather than fail. Measured live 2026-11-26, a turn after
     * the per-minute window filled failed in 0.3 s with "try again in a
     * moment" — while the refusals themselves said how many seconds. Nothing
     * was shown before the failure, so retrying cannot repeat any text.
     */
    // A 429 without a stated wait leaves no cooldown to read: when every link
    // that was tried said "busy" and nothing was shown, one short fixed wait
    // and one more pass over the same free chain (first try of a long prompt
    // against the per-minute window, live 2026-12-04). Timeouts are not
    // retried: they already cost 25 s a link.
    const wait = shown ? null : (briefWait(chain, linkCooldown.cooling()) ?? retryWait(chain, linkCooldown.cooling(), linkKinds, BUSY_RETRY_MS));
    if (wait === null || args.signal?.aborted) {
      if (!args.signal?.aborted) recordOutcome(false);
      if (crowdedOut()) return crowdedResult();
      throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, wait + 250));
    if (args.signal?.aborted) throw error;
    linkKinds = [];
    try {
      turn = await ask("", live, false, hardest);
    } catch (again) {
      if (again instanceof NoVisionLinkError) return { status: "blind" };
      if (!args.signal?.aborted) recordOutcome(false);
      if (crowdedOut()) return crowdedResult();
      throw again;
    }
  }

  // Silence is a normal outcome in a group — threadkit's rule is that the
  // assistant waits to be addressed once there are three or more people. It
  // spends no model call and is not an error.
  if (turn.status === "skipped") return { status: "silent", reason: turn.reason };

  const writes = everyday?.task === "draft" || everyday?.task === "reply";
  const parse = (raw: string, model: string) => {
    const shaped = withLocal(forReader(parseAnswer(raw, packInScope(), served || model, { explainInVariety, ...(everyday ? { task: everyday.task } : {}), ...(play?.phase === "feedback" ? { fixes: ROLEPLAY_TURNS } : {}) }), writtenIn), learnerLang, localWanted);
    // The quiet lines under it, held to the turn's languages (`withoutStrayNotes`): no third one, whatever the model wrote.
    const read = withoutStrayNotes(shaped, [writtenIn, learnerLang.code, args.locale]);
    const stamped: Answer = { ...read, sentIn: chosen, explainedIn: writes ? learnerLang.code : writtenIn, ...(everyday ? { task: writes && !everyday.unasked && !everyday.previousDraft && asksFirst(extractJson(raw)) ? ("clarify-reply" as const) : everyday.task } : {}), ...(asksToWrite ? { asksToWrite: true as const } : {}), ...(translating ? { intent: "translate" as const } : {}) };
    // Conversation practice has one shape, whatever format the model answered in (`talkShape`).
    // No language chip there: a chip's sentence is an instruction about the previous text,
    // and in a conversation nothing the learner sends is read as one (`conversing`).
    if (conversing) return talkShape(stamped, packInScope(), latestBody);
    if (play) return roleplayAnswer(play, stamped, correctionStyle);
    if (reviewing) {
      const { next: _next, ...rest } = stamped;
      void _next;
      return { ...rest, task: "review" as const, dialect: "", glosses: [], suggestions: [], review: { original: reviewing, edits: editsFromRaw(raw, reviewing) } };
    }
    if (!elsewhere) {
      // «In Standard German»: under a line of the variety, and only there, unless the answer
      // already holds a Standard German version (`languageChips`); the model is not asked.
      const chips = stamped.dialect?.trim() ? languageChips(packInScope(), stamped.next, stamped.suggestions.some((x) => x.variety === "bridge")) : [];
      return chips.length ? { ...stamped, languages: chips } : stamped;
    }
    // Carried into another language: the whole text is the answer, and there
    // is no dialect line to gate. A model that put it in the dialect field
    // anyway has it moved; the bridge's certain fixes are put in (`repairBridge`).
    const said = stamped.text.trim() || stamped.dialect?.trim() || "";
    const whole = into === "bridge" ? repairBridge(said, packInScope()) : said;
    return { ...stamped, mode: "understand" as const, text: whole, dialect: "", dialectClean: true, dialectFlags: [], glosses: [], suggestions: [] };
  };
  /**
   * An answer that cannot be read (broken JSON, a loop, nothing to show) used
   * to fail the whole turn: «Heidi could not answer that just now», two of nine
   * tries on one short question (live, 2026-12-02), with the first model's
   * reply simply dropped. Nothing has been shown yet, so ask once more before
   * giving up; a second unreadable answer is still a failure.
   */
  let answer: Answer;
  try {
    answer = parse(turn.raw, turn.model);
  } catch (unreadable) {
    if (args.signal?.aborted) throw unreadable;
    const again = await ask("", undefined, true);
    if (again.status !== "responded") throw unreadable;
    turn = again;
    answer = parse(again.raw, again.model);
  }

  /**
   * One second chance. A refused line used to reach the reader marked but
   * otherwise intact — «jetzt weiß mir» under "you can send this". Now the
   * model is told exactly which forms were refused and asked once more; the
   * cleaner of the two answers is kept. Once, not in a loop: the free tier is
   * rationed, and whatever still fails stays visibly marked.
   */
  // A small model opens with the wrapper («It means “What does … mean?”») before the translation.
  if (knownPhrase) answer = withoutWrapperEcho(answer);
  const problems = gateProblems(answer);
  let retried = false;
  // Repair first: when the pack's one-word forms make the line clean, a
  // second model call would only cost the reader time and the free tier a
  // request (`variety/repair.ts`).
  const fixedFirst = problems.length > 0 ? repaired(answer) : answer;
  if (problems.length > 0 && gateProblems(fixedFirst).length === 0) answer = fixedFirst;
  else if (problems.length > 0) {
    retried = true;
    try {
      const again = await ask(correction(problems, explainIn, packInScope().name), undefined, true, strongest);
      if (again.status === "responded") {
        const second = parse(again.raw, again.model);
        if (gateProblems(second).length < problems.length) answer = second;
      }
    } catch {
      // The first answer stands, marked. A failed retry is not a failed turn.
    }
  }

  // Still flagged after the second request: where the pack names the exact
  // one-word form, put it in and check again (`variety/repair.ts`).
  if (gateProblems(answer).length > 0) answer = repaired(answer);
  // The house forms the gate does not refuse («dr», «het», «nid»): put right
  // without asking anybody (`polishLine`).
  answer = polished(answer);

  /**
   * The course's own gate, on top (`doubt.ts`): fixes that need no judgement
   * are put in; a line still doubtful (problems left, or many words the
   * course has never written) is asked for once more, if no second request
   * was spent above, and whatever stays doubtful is named to the reader.
   */
  answer = purifiedAnswer(answer);
  if (explainInVariety && answer.text) answer = { ...answer, text: purifiedProse(answer.text, packInScope(), COURSE_LINES_OF()) };
  let doubt = answer.dialect ? doubtOf(answer.dialect, packInScope(), COURSE_LINES_OF()) : null;
  if (doubt?.doubtful && !retried && !elsewhere) {
    retried = true;
    try {
      const again = await ask(doubtCorrection(doubt, packInScope().name), undefined, true);
      if (again.status === "responded") {
        const second = purifiedAnswer(polished(repaired(parse(again.raw, again.model))));
        const secondDoubt = second.dialect ? doubtOf(second.dialect, packInScope(), COURSE_LINES_OF()) : null;
        const weight = (d: typeof doubt) => (d ? d.problems.length * 2 + d.unseen.length : 0);
        if (secondDoubt && gateProblems(second).length <= gateProblems(answer).length && weight(secondDoubt) < weight(doubt)) {
          answer = second;
          doubt = secondDoubt;
        }
      }
    } catch {
      // The first answer stands, and what is doubtful in it is named below.
    }
  }
  if (doubt?.doubtful) {
    const named = [...new Set([...doubt.problems.map((p) => p.form), ...doubt.unseen])];
    if (named.length > 0) answer = { ...answer, unvouched: named };
  }

  /**
   * Still doubtful, and a translation of a text we have: one question about
   * MEANING (`meaningPrompt`), because a real word with the wrong meaning
   * («räumlich» for "vague") passes every form check. Named, never rewritten.
   * Only here: one free request, on the turns that need it.
   */
  if (doubt?.doubtful && intent === "translate" && !elsewhere && answer.dialect && !args.signal?.aborted) {
    try {
      const { system, user } = meaningPrompt(asked, answer.dialect, packInScope().name, explainIn);
      const { text } = await complete({
        chain: linkCooldown.filter(chain),
        env,
        health: args.health,
        temperature: 0,
        maxTokens: 400,
        timeoutMs: TIMEOUT_MS,
        reasoning: "light" as const,
        signal: args.signal,
        messages: [
          { role: "system" as const, content: system },
          { role: "user" as const, content: user },
        ],
      });
      const slips = readSlips(text, answer.dialect);
      if (slips.length > 0) answer = { ...answer, slips };
    } catch {
      // No verdict on meaning is no claim about it: the unvouched words stay named.
    }
  }

  /**
   * A translation the learner asked for, in the language they asked for
   * (`translate-guard.ts`). Wrong (the bridge, the variety, a mixed or wrong
   * script, the source handed back): asked once more, on the strongest link,
   * with a stricter instruction. Still wrong: nothing is shown or stored, and
   * the reader is told the translation is not available (`untranslated`).
   */
  if (guarded && answer.mode === "understand") {
    let why = wrongLanguage(answer.text, learnerLang.code, asked);
    if (why && !args.signal?.aborted) {
      try {
        const again = await ask(strictTranslateInstruction(learnerLang.name, why), undefined, true, strongest);
        if (again.status === "responded") {
          const second = parse(again.raw, again.model);
          const still = second.mode === "understand" ? wrongLanguage(second.text, learnerLang.code, asked) : null;
          if (!still) {
            answer = second;
            why = null;
          }
        }
      } catch {
        // A failed second look is not a translation either.
      }
    }
    if (why) {
      recordOutcome(true);
      recordTurn({ model: answer.model, cleanFirstTry: false, retried: true, ms: Date.now() - started });
      return { status: "untranslated" };
    }
  }

  /**
   * A translation INTO the variety: the line is the variety, and the one line
   * about it is for the reader, in their language (`wrongExplanation`). Wrong
   * (the bridge, the variety, the wrong script): asked once more on the
   * strongest link, and only the explanation is taken from the second answer;
   * the line already passed the gate. Still wrong: the dictionary's own lead in
   * the reader's language, never the written standard.
   */
  if (guarded && answer.mode === "produce" && answer.dialect) {
    let why = wrongExplanation(answer.text, learnerLang.code);
    if (why && !args.signal?.aborted) {
      try {
        const again = await ask(strictExplanationInstruction(learnerLang.name, packInScope().name, why), undefined, true, strongest);
        if (again.status === "responded") {
          const second = parse(again.raw, again.model);
          if (second.text.trim() && !wrongExplanation(second.text, learnerLang.code)) {
            answer = { ...answer, text: second.text };
            why = null;
          }
        }
      } catch {
        // A failed second look leaves the deterministic lead below.
      }
    }
    if (why) {
      const site = siteLocaleOf(learnerLang, args.locale);
      answer = { ...answer, text: getDictionary(site).chat.translatedLead, explainedIn: site };
    }
  }

  /**
   * The everyday task, held to its language and its facts (C02, C03). A draft
   * in the wrong language («the recurring English drift»), an explanation not
   * in the learner's, or a revision that dropped an agreed time, link or name
   * is asked for ONCE more, on the strongest link: one extra model call, only
   * on a turn that failed one of these deterministic checks. A draft in a
   * language the learner NAMED that is still wrong is not shown.
   */
  // A question back to the learner is not a draft: it has no draft's language and no agreed facts to keep.
  if (everyday && !translating && answer.task !== "clarify-reply" && !args.signal?.aborted) {
    const drafting = everyday.task === "draft" || everyday.task === "reply";
    const bridgeCode = bridge?.tag.split("-")[0] ?? learnerLang.code;
    const expected = drafting ? (out?.code ?? (everyday.written ? bridgeCode : TAUGHT())) : (out?.code ?? learnerLang.code);
    const expectedName = drafting ? (out?.name ?? (everyday.written ? (bridge?.name ?? learnerLang.name) : packInScope().name)) : (out?.name ?? learnerLang.name);
    const wrong = (a: Answer) => drift(a.text, expected);
    const lost = (a: Answer) => (drafting ? missingFacts(a.text, agreed) : []);
    /** A bare text made ready in its own language must still be that text. */
    const strayed = (a: Answer) => bare && Boolean(out) && !isStillTheirs(a.text, latestBody);
    const firstWrong = wrong(answer);
    const firstLost = lost(answer);
    if (firstWrong || firstLost.length > 0 || strayed(answer)) {
      try {
        const again = await ask(
          [firstWrong ? driftInstruction(drafting ? "draft" : "explanation", expectedName, firstWrong) : "", firstLost.length ? factsCorrection(firstLost) : "", strayed(answer) ? STILL_THEIRS : ""].filter(Boolean).join("\n\n"),
          undefined,
          true,
          strongest,
        );
        if (again.status === "responded") {
          const second = parse(again.raw, again.model);
          const score = (a: Answer) => (wrong(a) ? 10 : 0) + (strayed(a) ? 5 : 0) + lost(a).length;
          if (score(second) < score(answer)) answer = second;
        }
      } catch {
        // The first answer stands; a named language still wrong is refused below.
      }
    }
    // Twice not their message: their own words, as they wrote them, are ready to send too.
    if (strayed(answer)) answer = { ...answer, text: latestBody };
    if (drafting && out && wrong(answer)) {
      recordOutcome(true);
      recordTurn({ model: answer.model, cleanFirstTry: false, retried: true, ms: Date.now() - started });
      return { status: "untranslated" };
    }
    // A message in the variety is held to the course's words like any line to send (`doubt.ts`):
    // asked once more with the doubtful ones named, and whatever stays doubtful is said.
    if (drafting && expected === TAUGHT() && !out) {
      const weigh = (text: string) => doubtOf(text, packInScope(), COURSE_LINES_OF());
      const weight = (d: ReturnType<typeof weigh>) => d.problems.length * 2 + d.unseen.length;
      let found = weigh(answer.text);
      if (found.doubtful) {
        try {
          const again = await ask(doubtCorrection(found, packInScope().name), undefined, true, strongest);
          if (again.status === "responded") {
            const second = purifiedAnswer(polished(repaired(parse(again.raw, again.model))));
            const better = weigh(second.text);
            if (second.task === everyday.task && !wrong(second) && lost(second).length <= lost(answer).length && weight(better) < weight(found)) {
              answer = second;
              found = better;
            }
          }
        } catch {
          // The first draft stands, and what is doubtful in it is named below.
        }
      }
      const named = [...new Set([...found.problems.map((p) => p.form), ...found.unseen])];
      if (found.doubtful && named.length > 0) answer = { ...answer, unvouched: named };
    }
    if (everyday.unasked && answer.task === "draft") answer = { ...answer, unasked: true };
    // What Heidi says about the draft: in the learner's language, or the dictionary's words. Never nothing: the talk goes on.
    if (drafting) {
      const said = answer.note && !drift(answer.note, learnerLang.code) && !(out && out.code !== learnerLang.code && readLanguage(answer.note).code !== learnerLang.code) ? answer.note : [out && !out.area ? fill(tasks.draftIn, { language: languageName(out.code, siteLocale) }) : "", tasks.draftAsk].filter(Boolean).join(" ");
      const offer = bare && out && out.code !== TAUGHT() ? fill(tasks.bareAsk, { language: languageName(TAUGHT(), siteLocale) }) : "";
      // A dialect nobody here has checked says so, in our words and not the model's.
      answer = { ...answer, text: withoutPlaceholders(out?.area ? inAreaForms(answer.text, out.area) : answer.text, everyday.instructions ?? []), note: out?.area ? `${tasks.areaDraft} ${tasks.draftAsk}` : offer ? offer : learnerLang.code === "de" ? repairBridge(said, packInScope()) : said };
    }
  }

  /**
   * Leaving Switzerland, held to the checked note (`civic.ts`): an answer that
   * invents a cantonal consent or veto (live: «brucht d'Zustimmig vo de
   * betroffene Kantone») is asked once more on the strongest link with the note
   * repeated. Still invented: the pack's own «not sure» line, never the rule.
   */
  if (aboutLeaving && inventsCantonConsent(`${answer.text} ${answer.dialect ?? ""}`) && !args.signal?.aborted) {
    try {
      const again = await ask(civicCorrection(civic), undefined, true, strongest);
      if (again.status === "responded") {
        const second = purifiedAnswer(polished(repaired(parse(again.raw, again.model))));
        if (!inventsCantonConsent(`${second.text} ${second.dialect ?? ""}`)) answer = second;
      }
    } catch {
      // Handled below: the invented rule is not shown either way.
    }
    if (inventsCantonConsent(`${answer.text} ${answer.dialect ?? ""}`)) {
      answer = { ...answer, text: packInScope().chatExamples?.unsure ?? answer.text, dialect: "", glosses: [], suggestions: [] };
    }
  }

  /**
   * A fixed civic term stays fixed (`keepFixedTerms`): live on 9f8de40 the
   * Ständemehr came back as «de Meischter vo de Kantone». Put back in place,
   * no model call.
   */
  if (civic !== "") {
    answer = {
      ...answer,
      text: keepFixedTerms(answer.text),
      ...(answer.dialect ? { dialect: keepFixedTerms(answer.dialect) } : {}),
      // The rewordings too («More formal», «Shorter»): a variant is the same answer said again.
      suggestions: answer.suggestions.map((s) => ({ ...s, text: keepFixedTerms(s.text) })),
    };
  }

  /**
   * Nothing in the variety is shown that the gates did not pass
   * (`shown-lines.ts`): a line still refused is replaced by the plain «not
   * sure», a second version of the line in the explanation is taken out, and
   * a gloss is kept only for a word a shown line holds. Both sentences are
   * the dictionary's, in the language the explanation is written in.
   */
  {
    const words = getDictionary(isLocale(writtenIn) ? writtenIn : siteLocale).chat;
    const notBridge = (text: string) => readsAsVariety(text, packInScope(), BRIDGE_LINES_OF());
    answer = glossesOfShownLines(withoutRestatement(withoutRefusedLine(withoutFalseBridges(answer, notBridge), words.notSure), words.translatedLead), asked);
  }

  // What `/models` shows: which model served, whether its dialect passed the
  // gate first time, how long it took. A model id and numbers, no content.
  recordOutcome(true);
  recordTurn({ model: answer.model, cleanFirstTry: problems.length === 0, retried, ms: Date.now() - started });

  // Held to its scope by code, after the gate and before anything is offered
  // from it: an answer that did programming work is replaced by the decline
  // sentence in the reader's language (`scope.ts`).
  if (outOfScope(answer)) return { status: "answered", answer: declined(getDictionary(siteLocaleOf(learnerLang, args.locale)).chat.outOfScope) };

  // A situation is suggested only from the ids this turn offered (`learner.ts`): anything else is dropped.
  {
    const { situation: named, ...rest } = answer;
    const situation = suggestedSituation(named, learner, sceneIds);
    answer = situation ? { ...rest, situation } : rest;
  }

  const latest = [...args.messages].reverse().find((m) => m.authorId !== HEIDI_ID)?.body ?? "";
  answer = withoutEchoedGlosses(answer, latest);
  answer = withoutRepeatedLine(answer);
  answer = withoutMachineryNote(answer);
  if (isWeakFallback(answer.model)) answer = { ...answer, fallback: true };

  // A fix from a model that did not clear the course's floor is not shown (`mayCorrect`): it is filed into the learner's review.
  const writer = own ? undefined : chain.find((l) => linkId(l) === answer.model);
  if (writer && !mayCorrect(writer, packInScope())) {
    const { corrections: _unsure, ...rest } = answer;
    void _unsure;
    // Asked for feedback and given none that may be shown: said, so praise does not read as "no mistakes".
    answer = play?.phase === "feedback" && correctionStyle !== "off" ? { ...rest, correctionsPaused: true } : rest;
  }

  // A role-play: the scene's shape and its controls once more, and never the small-talk question (`roleplay.ts`).
  if (play) return { status: "answered", answer: roleplayAnswer(play, answer, correctionStyle) };

  // «Talk with Heidi»: the shape once more, after everything above could add
  // to it, and a question at the end of every reply (`withFollowUp`). No model call.
  if (conversing) {
    // «off» (`profile/preferences.ts`): the prompt asks for no fixes; a model that lists some anyway is not shown them.
    const { corrections, ...talked } = talkShape(answer, packInScope(), latestBody);
    const shown = correctionStyle === "off" || !corrections?.length ? talked : { ...talked, corrections };
    return { status: "answered", answer: withFollowUp(shown, { pack: packInScope(), level, messages: args.messages }) };
  }

  // The one follow-up we can be sure about without asking a model. See
  // `withReply` for why an instruction in the prompt is not enough.
  if (reviewing) return { status: "answered", answer };
  /**
   * A message about WHEN (`schedule.ts`) gets the two moves that fit it —
   * confirm this time, propose another — instead of the generic «write a
   * reply» (C04); every correspondence task offers «practise this» (C07).
   */
  if (pasted || everyday?.task === "received") {
    const scheduling = isScheduling(latestBody) || (everyday?.picture === true && isScheduling(answer.text));
    return {
      status: "answered",
      answer: scheduling
        ? { ...answer, next: (answer.next ?? []).filter((m) => m.id !== "reply"), actions: ["confirm-time", "other-time", "practise"] }
        : { ...answer, next: withReply(answer.next ?? []), actions: ["practise"] },
    };
  }
  if (everyday?.task === "reply" || everyday?.task === "draft") return { status: "answered", answer: { ...answer, actions: ["practise"] } };

  return { status: "answered", answer };
}
