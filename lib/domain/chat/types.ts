/**
 * What a turn DID, so a later turn can build on it. The first five are the
 * everyday correspondence tasks (`everyday.ts`); the rest are turns the
 * harness recognised itself: a role-play scene (`roleplay.ts`), a practice
 * exercise (`practise.ts`), a review of the learner's own text (`review.ts`)
 * and a live listing (`live.ts`).
 */
export const ANSWER_TASKS = ["received", "reply", "draft", "explain", "clarify-reply", "roleplay", "practise", "review", "live"] as const;
export type AnswerTask = (typeof ANSWER_TASKS)[number];

/**
 * A conversation with Heidi.
 *
 * The thing this replaces was a form with a mode switch — "Understand" or
 * "Say it" — and the switch was the bug. Someone arrives with a communication
 * problem, not with a decision about which of our tools to use, and making
 * them classify their own problem before we help is the oldest way to make
 * software feel like software.
 *
 * So there is one input, Heidi recognises what was wanted, and the exchange
 * is a thread rather than a vending machine: a follow-up ("why did they say it
 * like that?") is an ordinary next message instead of a new query with no past.
 */

/** What the model decided the person wanted. Not asked of them. */
export type Mode =
  /** They pasted something in the target variety and need it decoded. */
  | "understand"
  /** They said what they mean and need it in the target variety. */
  | "produce"
  /** A question about the language or the conversation so far. */
  | "answer";

export const MODES: readonly Mode[] = ["understand", "produce", "answer"];

export type Tone = "warm" | "neutral" | "formal" | "curt" | "playful" | "annoyed";
export const TONES: readonly Tone[] = ["warm", "neutral", "formal", "curt", "playful", "annoyed"];

/** One word worth keeping, tied back to the language the learner already has. */
export type Gloss = {
  form: string;
  /** The bridge-language equivalent, when there is one. */
  standard: string;
  /** The explanation, in the reader's language. */
  english: string;
  /** A correspondence the PACK vouches for, or "" — never the model's invention. */
  rule: string;
};

/**
 * Which variety a sendable line is IN.
 *
 * `target` is the dialect. `bridge` is Swiss Standard German — the written
 * half of a diglossic pair, and the one an email to a landlord, a doctor or an
 * employer is actually written in.
 *
 * This field exists because the gate has to know which standard to judge
 * against. Without it a Swiss Standard German line goes through the DIALECT
 * gate, which flags it as not-Zurich-German — correctly, and uselessly,
 * because it was never meant to be. The learner would be shown a warning on
 * the one line that was right for their situation.
 */
export type SuggestionVariety = "target" | "bridge";

/** Something sendable. `clean` is the deterministic gate's verdict, not the model's. */
export type Suggestion = {
  label: string;
  text: string;
  english: string;
  /** Absent means `target` — the overwhelming majority, and what old rows are. */
  variety?: SuggestionVariety;
  clean: boolean;
  /** Why it is not clean. Shown, not hidden — drift we cannot see is drift we ship. */
  flags: string[];
};

import type { NextMove } from "./moves.ts";

/** One turn from Heidi. */
/**
 * One gentle fix in «Talk with Heidi» (`conversePrompt`): what the learner
 * wrote, the right Zurich German, and what it means in the bridge language.
 * `better` has passed the dialect gate; the page files it into the review.
 */
export type Correction = { said: string; better: string; means: string };

export type Answer = {
  mode: Mode;
  /** The completed task, so a follow-up can revise the sendable text rather than its instructions. */
  task?: AnswerTask;
  /** Translated on the reader's switch, but the text reads as a request to write something (`everyday.ts`). */
  asksToWrite?: true;
  /** A draft nobody asked for in words: the text came bare, so «Just translate» stays on offer (`isBareText`). */
  unasked?: true;
  /** The main body: the meaning, the sentence to send, or the answer. */
  text: string;
  /**
   * Present when the answer itself is target-variety text the person could
   * send. Split from `text` so the gate has something unambiguous to check and
   * the UI has something unambiguous to offer a copy button for.
   */
  dialect?: string;
  /** The gate's verdict on `dialect`, when there is one. */
  dialectClean?: boolean;
  dialectFlags?: string[];
  /**
   * The explanation's own verdict — set only when the explanation was written
   * IN the variety (a reader on the variety's own site). Elsewhere it is prose
   * in the reader's language and is not the gate's business.
   */
  textClean?: boolean;
  textFlags?: string[];
  tone?: Tone;
  toneNote?: string;
  glosses: Gloss[];
  suggestions: Suggestion[];
  /**
   * What to offer doing next — the two or three moves that make sense for
   * THIS answer, each one tap. See `moves.ts` for why the vocabulary is
   * closed. Absent on an old row, which simply shows no chips.
   */
  next?: NextMove[];
  /**
   * A situation of the course this message plainly belongs to and the learner
   * has not chosen: a scene id, offered to be added to «Meine Situationen» on
   * their tap (`learner.ts`). Present only when they share their profile with
   * the chat and the model named one of the ids it was offered.
   */
  situation?: string;
  note?: string;
  /**
   * What the person is likely to say next, written by the model in their own
   * language — one tap sends it as their message. Unlike `next`, these are
   * conversational (an answer to a question Heidi asked), so the model writes
   * the words; chatkit's `extractReplies` has already bounded them. Absent
   * when no reply is likely, and on every old row.
   */
  replies?: string[];
  /** «Talk with Heidi» only: up to two gentle fixes of what the learner wrote. Absent elsewhere and on old rows. */
  corrections?: Correction[];
  /**
   * One short line in the language the learner wrote in, saying what the
   * answer means (`local-line.ts`). Written by the same model call; absent
   * when their language is the taught variety, on Translate, and on old rows.
   */
  local?: string;
  /** The language `local` is in (`ReplyLanguage.code`), for its `lang` attribute. */
  localIn?: string;
  /**
   * «How is it in French?»: the language chips for this answer, as keys of
   * `chat.moves` (`moves.ts` `languageChips`). Decided by the harness from
   * the learner's language, never by the model. Absent on old rows.
   */
  languages?: string[];
  /**
   * The server's seal on what a share of this answer would publish
   * (`share/seal.ts`): a public page is made only from a phrase and meaning
   * Heidi gave. Absent when the answer cannot be shared, share pages are
   * off, or on old rows.
   */
  share?: string;
  /** Which model answered. An answer with no provenance is a rumour. */
  model: string;
  /**
   * The franc meter kept this turn off the plan's billed model
   * (`lib/domain/spend/gate.ts`): it was answered on the free route, and the
   * screen says so and from when there is room again. Absent otherwise.
   */
  meter?: import("../spend/note.ts").MeterNote;
  /**
   * Answered by the last-resort fallback (`WEAK_FALLBACKS`), because every
   * stronger model was busy. The reader is told to check it before sending.
   * Absent on every other answer and on old rows.
   */
  fallback?: true;
  /**
   * Feedback on a role play, written by a model that may not correct this
   * variety (`mayCorrect`): it carries no corrections, and the screen says so
   * instead of letting praise read as "no mistakes". Absent otherwise.
   */
  correctionsPaused?: true;
  /**
   * Set when the reader's message was carried across as a text (Translate,
   * or an instruction about the previous text). The model's history marks
   * that message as a text, never a request (`thread.ts`), and the
   * transcript shows where the mode changed. Absent on talk answers and old rows.
   */
  intent?: "translate";
  /** The switch the reader's message was sent with, for the transcript's mode divider. Absent on old rows. */
  sentIn?: "translate" | "talk";
  /** The language the explanation was written in (`ReplyLanguage.code`), for the footer. Absent on old rows: the interface language then. */
  explainedIn?: string;
  /**
   * Words of the dialect line that nothing in the course vouches for, after
   * one more try (`doubt.ts`). Shown to the reader as worth checking, so a
   * line is never presented as checked when its doubtful words were not.
   */
  unvouched?: string[];
  /** Words whose meaning differs from the source, by one question asked of a doubtful translation (`doubt.ts`). */
  slips?: { word: string; means: string; meant: string }[];
  /**
   * What the HARNESS offers next for a task it recognised (`actions.ts`):
   * confirm or move a proposed time, practise the skill, a role-play's hint and
   * end. Never the model's choice. Absent on old rows.
   */
  actions?: import("./action-ids.ts").TaskAction[];
  /** «Review my text» (`review.ts`): the learner's own text, and each edit with its reason. Absent elsewhere. */
  review?: Review;
  /** A live listing (`live.ts`): only events verified on the asked date, each with its time and listing. */
  events?: LiveEvent[];
};

/** One proposed change to the learner's own text: `from` occurs in it verbatim. */
export type Edit = { from: string; to: string; why: string };
export type Review = { original: string; edits: Edit[] };

/** An event whose date and time were found on its own listing page. */
export type LiveEvent = { title: string; time: string; url: string };

/** A message in the thread, as the UI holds it. */
export type ChatMessage = {
  id: string;
  /** `me` is the learner; `heidi` is the assistant. Humans join later. */
  authorId: string;
  /** What the person typed, for their own turns. */
  body: string;
  createdAt: string;
  /** Present on Heidi's turns. */
  answer?: Answer;
  /** Set on an optimistic send, cleared when the server confirms. */
  clientId?: string;
  /** Set when this turn failed, so the UI can offer a retry instead of a void. */
  error?: string;
  /**
   * The last answer a visitor without an account gets (`chat/guest.ts`):
   * the sign-up prompt is drawn under it. Set by the browser from the
   * route's header, never stored on the server.
   */
  guestDone?: true;
};

export const LEARNER_ID = "me";
export const HEIDI_ID = "heidi";
