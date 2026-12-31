import { decodeMade, type MadeScene } from "../made/made.ts";
import { decodeOwnPaths, type OwnPath } from "../paths/own-path.ts";
import type { CourseId } from "../../course/registry.ts";
import type { BridgeLevel } from "../meaning/meaning.ts";
import { DEFAULT_DIFFICULTY, type Difficulty } from "../practice/difficulty.ts";
import type { Focus } from "../practice/focus.ts";
import { EMPTY_STREAK, type Streak } from "../progress/streak.ts";
import { portrait, type SceneOf, type WarmupRecord } from "../warmup/run.ts";
import { decodeInterests, type Interest } from "../../listening/interests.ts";
import { REASONS, isReason, type Reason } from "./reasons.ts";
import { decodeReview, type ReviewRecord } from "../coach/review.ts";
import { isCorrectionStyle, isSessionLength, type CorrectionStyle, type SessionLength } from "./preferences.ts";
import { decodeImmediate, isProduction, type ImmediateAnswer, type Production } from "../paths/placement.ts";
import { cleanLabel, decodeGoal, decodeRole, isDay, type Goal, type GoalKind, type Role, type WorkRole } from "./goal.ts";
import type { WarmupLadder } from "../warmup/ladder.ts";

/**
 * The learner's profile: ONE model, and almost none of it is stored here.
 *
 * WHY A VIEW. Every answer a profile holds already had a home before there
 * was a profile: the German level in the bridge store, the weekly rhythm in
 * the streak, the situations in «Meine Situationen», the difficulty in its
 * own store, the starting point in the warm-up record, the reminder switch on
 * the server, the own language in the address. A profile that copied them
 * would be a second place each of them is true, and the first edit made
 * through the old control would make the profile wrong. So `profileOf` READS
 * those stores and the profile's own record holds only what had no home:
 *
 *   reasons  what this person needs the language for (`reasons.ts`), per
 *            course: as many as apply, because a nurse is also a parent
 *   interests what they would listen to anyway (`lib/listening/interests.ts`),
 *            which decides the listening sources they are shown first
 *   side     one more language picked up along the way
 *   rude     whether rude words are shown and asked (off until switched on)
 *   chat     whether the chat is told the reasons, situations and German
 *            level with a message (off until switched on)
 *   explain  the language meanings are shown in, when not the page's own
 *   known    the other languages they know: a word they have from one of
 *            them counts as easy and is named (`knowing` in
 *            `lib/domain/vocabulary/distance.ts`)
 *   hears    how much Zurich German they say they follow already (`HEARS`):
 *            the level reading texts are chosen and written at
 *   name     a first name or handle, only for the Stammtisch, only shown
 *            there when `meet` is on
 *   meet     whether people at the Stammtisch may be suggested to them, and
 *            they to others, by shared interests (off until switched on)
 *   setup    whether the setup was finished or skipped, and when
 *   step     where an unfinished setup stands, so it resumes there
 *   offered  that the setup was opened by itself once, so it is not again
 *   asked    which of the two end-of-sitting questions were shown already
 *            (`sittingAsk`), so each is shown once
 *   produce  how much they already say, separately from what they follow
 *            (`PRODUCTION` in `lib/domain/paths/placement.ts`)
 *   immediate something coming up this week and when it was said
 *            (`IMMEDIATE_GOALS`): it chooses the guided path for two weeks
 *   goal     a goal with a date («fide in March», «start on 1 February»,
 *            `goal.ts`): rounds lean toward the paths marked for it and the
 *            next step counts down to it
 *   role     the work they do, from a short list plus «other» (`goal.ts`):
 *            rounds lean toward the situations of that work
 *   review   the last «Rückblick» the learner asked for and when
 *            (`lib/domain/coach/review.ts`): the next one is a week later,
 *            and kept here it is a week later on every device of an account
 *
 * NO LEVEL, NO SCORE (HEIDI.md §8). Nothing here is a judgement about the
 * person: every field is something they said, or (the starting point) a
 * place in the material.
 *
 * Pure. `app/[locale]/_components/profile/` is the part that touches storage.
 */
export type ProfileRecord = {
  /** How many questions a sitting holds (L07, `preferences.ts`). Absent: the standard sitting. */
  sessionLength?: SessionLength;
  /** How the conversation partner corrects (L07, `preferences.ts`). Absent: at the start of its reply. */
  correctionStyle?: CorrectionStyle;
  guidedPath?: string;
  /** The paths they made themselves (`paths/own-path.ts`), newest first; `guidedPath` names the chosen one like any other. */
  ownPaths?: OwnPath[];
  /** The conversations written for this learner, planned or written (`made/made.ts`): the lessons only their own paths have. */
  made?: MadeScene[];
  /** Guided lessons marked «Skip, I know this» (L03): done for the path, undone with one tap. */
  guidedSkipped?: string[];
  /** When each guided lesson's test was passed (`lessons/lesson.ts`): a date, never a score. */
  lessonsPassed?: Record<string, string>;
  guidedFocus?: "understand" | "respond";
  guidedFeedback?: "practice" | "test";
  /**
   * Absent: never answered. Empty: answered, and nothing chosen. In the
   * packs' order, never the order of the taps, so two devices that chose the
   * same things hold the same record.
   */
  reasons?: Reason[];
  /** Absent: never answered. Empty: answered, and nothing chosen. */
  interests?: Interest[];
  /**
   * The languages they know besides the one the course is entered from, as
   * language tags, sorted. Absent: never answered, and nothing is tailored.
   * Which tags mean anything is the pack's (`KinRegister`); a tag no pack
   * has words for is kept and changes nothing.
   */
  known?: string[];
  /**
   * RETIRED 2026-12-28: the answer to the row «Meanings in», which chose a
   * language to be explained in apart from the site's. Heidi explains in the
   * language the site is read in (`lib/course/read-in.ts`), and the row
   * «Language» of the same profile changes that. Nothing reads or writes
   * this any more; it is still decoded, so a record that holds one comes
   * back from sync as it went.
   */
  explain?: string;
  /**
   * One more language picked up along the way: its word is shown as an extra
   * line on a word that already holds (`lib/domain/meaning/side.ts`). Absent:
   * none.
   */
  side?: string;
  /**
   * Whether rude words are shown and asked (`lib/domain/practice/register.ts`).
   * Absent or false: they are held back.
   */
  rude?: boolean;
  /**
   * Whether a few lines of this profile go with a chat message
   * (`lib/domain/chat/learner.ts`). Absent or false: nothing is sent.
   */
  chat?: boolean;
  /** How much Zurich German they say they follow. Absent: never answered. */
  hears?: Hears;
  /**
   * The dialect area spoken around them, as an area id of the pack's family
   * (`DialectArea.id`). Absent: never answered, or «several / don't know».
   * Used only to label comparisons (which row is theirs); the course they
   * practise does not change with it.
   */
  dialect?: string;
  /** A first name or handle for the Stammtisch (`cleanName`). Absent: none. */
  name?: string;
  /** Stammtisch suggestions by shared interests. Absent or false: off, and nothing is shared. */
  meet?: boolean;
  /**
   * A CHILD'S PROFILE (X01, `lib/domain/social/child.ts`): every adult social
   * entry point and discovery is hidden and closed. Only `true` is kept; set
   * by the children's setup, which does not exist until the review in
   * `docs/product/children.md` is done.
   */
  child?: true;
  setup?: { state: "done" | "skipped"; at: string };
  step?: StepId;
  offered?: string;
  review?: ReviewRecord;
  /** When each question asked at the end of a sitting was shown (`sittingAsk`): each is shown once. */
  asked?: Partial<Record<SittingAsk, string>>;
  /** How much they already say in the taught variety (L02). Absent: never answered. */
  produce?: Production;
  /** Something coming up soon, and when they said so (L02). Absent: never answered. */
  immediate?: ImmediateAnswer;
  /** A goal with a date (`goal.ts`). Absent: none. */
  goal?: Goal;
  /** The work they do (`goal.ts`). Absent: never said. */
  role?: WorkRole;
  /** When the record last changed, ISO 8601: what lets a newer one from another device be told from an older. */
  at: string;
};

/**
 * The single-question screens, by name. `STEP_ORDER` is the order the setup
 * asks them in.
 *
 * FOUR TAPS, NOT A FORM (2026-12-06). The setup asks what the learner would
 * tell a friend in a minute: how much they follow already, what they like,
 * what they need it for, and (only if they want) a name for the Stammtisch.
 * Each answer decides something they see straight away: the level of their
 * reading feed, its topics, the situations they practise, and who they may
 * meet. Everything else (the situations in detail, the German level, the
 * warm-up, the rhythm) is a row of the same profile, open until answered and
 * answered where it stands. A step saved by an older setup («situations»,
 * «bridge», «warmup») is still a step: the setup just resumes at its start.
 */
// «dialect» added 2026-12-15 (product handoff item 6): one tap, skippable,
// and the answer only labels comparisons, so it is a tap and not a form.
export const STEP_ORDER = ["hears", "dialect", "interests", "reason", "about"] as const;
/** Questions the profile's rows can open that the setup does not ask. */
export const EXTRA_STEPS = ["situations", "bridge", "warmup", "known", "side", "rude", "chat", "rhythm", "reminders", "difficulty", "language", "produce", "goal", "target", "role"] as const;
export type StepId = (typeof STEP_ORDER)[number] | (typeof EXTRA_STEPS)[number];

export function isStep(value: unknown): value is StepId {
  return typeof value === "string" && ([...STEP_ORDER, ...EXTRA_STEPS] as readonly string[]).includes(value);
}

const ISO = (value: unknown): value is string => typeof value === "string" && !Number.isNaN(Date.parse(value));

/** Read the stored record, dropping anything that is not one of the values above. */
export function decodeProfile(raw: string): ProfileRecord | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const { reason, reasons, interests, known, explain, side, rude, chat, hears, name, meet, child, setup, step, offered, review, asked, guidedPath, guidedFocus, guidedFeedback, guidedSkipped, lessonsPassed, sessionLength, correctionStyle, at } = value as Record<string, unknown>;
  if (!ISO(at)) return null;
  const placement = decodePlacementFields(value as Record<string, unknown>);
  const s = setup && typeof setup === "object" ? (setup as Record<string, unknown>) : null;
  const dialect = decodeDialect((value as Record<string, unknown>).dialect);
  return {
    ...(isSessionLength(sessionLength) ? { sessionLength } : {}),
    ...(Array.isArray(guidedSkipped)
      ? { guidedSkipped: [...new Set(guidedSkipped.filter((id): id is string => typeof id === "string" && /^[a-z][a-z0-9-]{0,63}$/.test(id)))].sort().slice(0, 100) }
      : {}),
    ...(decodePassed(lessonsPassed) ? { lessonsPassed: decodePassed(lessonsPassed)! } : {}),
    ...(isCorrectionStyle(correctionStyle) ? { correctionStyle } : {}),
    ...(guidedFocus === "understand" || guidedFocus === "respond" ? { guidedFocus } : {}),
    ...(typeof guidedPath === "string" && /^[a-z][a-z0-9-]{0,63}$/.test(guidedPath) ? { guidedPath } : {}),
    ...(decodeOwnPaths((value as Record<string, unknown>).ownPaths) ? { ownPaths: decodeOwnPaths((value as Record<string, unknown>).ownPaths)! } : {}),
    ...(decodeMade((value as Record<string, unknown>).made) ? { made: decodeMade((value as Record<string, unknown>).made)! } : {}),
    ...(guidedFeedback === "practice" || guidedFeedback === "test" ? { guidedFeedback } : {}),
    ...(decodeReasons(reasons, reason) ? { reasons: decodeReasons(reasons, reason) } : {}),
    ...(decodeInterests(interests) ? { interests: decodeInterests(interests) } : {}),
    ...(decodeKnown(known) ? { known: decodeKnown(known) } : {}),
    ...(typeof explain === "string" && TAG.test(explain) ? { explain } : {}),
    ...(typeof side === "string" && TAG.test(side) ? { side } : {}),
    ...(rude === true ? { rude: true } : {}),
    ...(chat === true ? { chat: true } : {}),
    ...(isHears(hears) ? { hears } : {}),
    ...(dialect ? { dialect } : {}),
    ...(cleanName(name) ? { name: cleanName(name)! } : {}),
    ...(meet === true ? { meet: true } : {}),
    ...(child === true ? { child: true as const } : {}),
    ...(s && (s.state === "done" || s.state === "skipped") && ISO(s.at) ? { setup: { state: s.state, at: s.at } } : {}),
    ...(isStep(step) ? { step } : {}),
    ...(ISO(offered) ? { offered } : {}),
    ...(decodeReview(review) ? { review: decodeReview(review) } : {}),
    ...(decodeAsked(asked) ? { asked: decodeAsked(asked) } : {}),
    ...placement,
    at,
  };
}

/** Lesson id → the date its test was passed; anything else is dropped, at most 200. */
function decodePassed(value: unknown): Record<string, string> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter((e): e is [string, string] => /^[a-z][a-z0-9-]{0,63}$/.test(e[0]) && ISO(e[1]))
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, 200);
  return entries.length > 0 ? Object.fromEntries(entries) : null;
}

/** The placement answers a stored record holds (L02), each dropped when it is not one of the values. */
function decodePlacementFields(value: Record<string, unknown>): Pick<ProfileRecord, "produce" | "immediate" | "goal" | "role"> {
  const immediate = decodeImmediate(value.immediate);
  const goal = decodeGoal(value.goal);
  const role = decodeRole(value.role);
  return {
    ...(isProduction(value.produce) ? { produce: value.produce } : {}),
    ...(immediate ? { immediate } : {}),
    ...(goal ? { goal } : {}),
    ...(role ? { role } : {}),
  };
}

/**
 * The goal with a date; null removes it. A day that does not exist, or a
 * kind that is not one of `GOAL_KINDS`, removes it too rather than storing
 * something no screen can read.
 */
export function withGoal(record: ProfileRecord | null, goal: { kind: GoalKind; date: string; label?: string } | null, now: Date = new Date()): ProfileRecord {
  const next: ProfileRecord = { ...record, at: stamp(now) };
  if (goal && isDay(goal.date)) {
    const label = cleanLabel(goal.label);
    next.goal = { kind: goal.kind, date: goal.date, ...(label ? { label } : {}) };
  } else delete next.goal;
  return next;
}

/** The work they do; null removes it. Only «other» keeps words of its own. */
export function withRole(record: ProfileRecord | null, role: { kind: Role; label?: string } | null, now: Date = new Date()): ProfileRecord {
  const next: ProfileRecord = { ...record, at: stamp(now) };
  const clean = role ? decodeRole(role) : undefined;
  if (clean) next.role = clean;
  else delete next.role;
  return next;
}

/** How much they already say. */
export function withProduce(record: ProfileRecord | null, produce: Production, now: Date = new Date()): ProfileRecord {
  return { ...record, produce, at: stamp(now) };
}

/** Something coming up soon, or «none»; stamped now, so it stops choosing the path after two weeks. */
export function withImmediate(record: ProfileRecord | null, goal: ImmediateAnswer["goal"], now: Date = new Date()): ProfileRecord {
  return { ...record, immediate: { goal, at: stamp(now) }, at: stamp(now) };
}

/**
 * The reasons a stored record holds, or undefined when it never answered.
 *
 * A RECORD FROM BEFORE 2026-12-03 HELD ONE (`reason`). It is read as a list
 * of that one, so nobody who answered is asked again; it is written back as
 * `reasons` on the next change.
 */
function decodeReasons(reasons: unknown, legacy: unknown): Reason[] | undefined {
  if (Array.isArray(reasons)) return inPackOrder(reasons.filter(isReason));
  return isReason(legacy) ? [legacy] : undefined;
}

/** A language tag's shape: a primary subtag and, at most, one more («fr», «pt-BR»). */
const TAG = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/;

/** The known languages a stored value holds: well-formed tags, each once, sorted so two devices agree. */
function decodeKnown(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return [...new Set(value.filter((tag): tag is string => typeof tag === "string" && TAG.test(tag)))].sort();
}

const inPackOrder = (reasons: readonly Reason[]): Reason[] => REASONS.filter((reason) => reasons.includes(reason));

const stamp = (now: Date) => now.toISOString();

export function withReasons(record: ProfileRecord | null, reasons: readonly Reason[], now: Date = new Date()): ProfileRecord {
  return { ...record, reasons: inPackOrder(reasons), at: stamp(now) };
}

export function withInterests(record: ProfileRecord | null, interests: readonly Interest[], now: Date = new Date()): ProfileRecord {
  return { ...record, interests: decodeInterests(interests) ?? [], at: stamp(now) };
}

export function withKnown(record: ProfileRecord | null, known: readonly string[], now: Date = new Date()): ProfileRecord {
  return { ...record, known: decodeKnown([...known]) ?? [], at: stamp(now) };
}

/** The side language; null for none. */
export function withSide(record: ProfileRecord | null, language: string | null, now: Date = new Date()): ProfileRecord {
  const next: ProfileRecord = { ...record, at: stamp(now) };
  if (language && TAG.test(language)) next.side = language;
  else delete next.side;
  return next;
}

/** Whether rude words are shown and asked. Off is stored as absent. */
export function withRude(record: ProfileRecord | null, on: boolean, now: Date = new Date()): ProfileRecord {
  const next: ProfileRecord = { ...record, at: stamp(now) };
  if (on) next.rude = true;
  else delete next.rude;
  return next;
}

/** Whether the chat is told about this profile. Off is stored as absent: the default and the refusal are the same record. */
export function withChat(record: ProfileRecord | null, on: boolean, now: Date = new Date()): ProfileRecord {
  const next: ProfileRecord = { ...record, at: stamp(now) };
  if (on) next.chat = true;
  else delete next.chat;
  return next;
}

/**
 * How much Zurich German a learner says they follow, in three steps a person
 * can answer about themselves. It is what they said, not a mark (HEIDI.md §8),
 * and it is read as the level a reading text is chosen and written at
 * (`readingLevel`) and as where practice starts (`startLevelOf`).
 */
export const HEARS = ["little", "some", "most"] as const;
export type Hears = (typeof HEARS)[number];

export function isHears(value: unknown): value is Hears {
  return typeof value === "string" && (HEARS as readonly string[]).includes(value);
}

/** The reading level (1 easiest, 3 ordinary speech) a self-description stands for; unanswered reads as the easiest. */
export function readingLevel(hears: Hears | null | undefined): 1 | 2 | 3 {
  return hears === "most" ? 3 : hears === "some" ? 2 : 1;
}

/**
 * WHERE A LEARNER STARTS, for everything that chooses what to ask: practice,
 * lessons, the word list, the path. One rule, so no screen asks somebody who
 * follows most of a language what «be» means. Unanswered, the beginning.
 */
export function startLevelOf(record: Pick<ProfileRecord, "hears"> | null | undefined): 1 | 2 | 3 {
  return readingLevel(record?.hears);
}

export function withHears(record: ProfileRecord | null, hears: Hears, now: Date = new Date()): ProfileRecord {
  return { ...record, hears, at: stamp(now) };
}

/** An area id's shape (`zueriduetsch`, `liechtensteinerisch`): which ids exist is the pack's, checked where they are offered. */
const AREA_ID = /^[a-z]{2,40}$/;

function decodeDialect(value: unknown): string | undefined {
  return typeof value === "string" && AREA_ID.test(value) ? value : undefined;
}

/** The dialect around them; null for «several / don't know», which is stored as absent. */
export function withDialect(record: ProfileRecord | null, area: string | null, now: Date = new Date()): ProfileRecord {
  const next: ProfileRecord = { ...record, at: stamp(now) };
  if (area && AREA_ID.test(area)) next.dialect = area;
  else delete next.dialect;
  return next;
}

/** Longest name kept: a first name or a handle, not a full name with titles. */
export const NAME_MAX = 24;

/**
 * A name as it may be stored and shown: trimmed, inner spaces folded, at most
 * `NAME_MAX` characters, letters (any script), digits, spaces, «.», «-», «_»
 * and «'». Anything else (an address, a link, a number to call) is not a
 * name, and null is returned: an at sign or a slash is refused outright.
 */
export function cleanName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.replace(/\s+/g, " ").trim();
  if (!name || name.length > NAME_MAX) return null;
  return /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} ._'’-]*$/u.test(name) ? name : null;
}

/** The Stammtisch name; empty or unusable removes it. */
export function withName(record: ProfileRecord | null, name: string, now: Date = new Date()): ProfileRecord {
  const next: ProfileRecord = { ...record, at: stamp(now) };
  const clean = cleanName(name);
  if (clean) next.name = clean;
  else delete next.name;
  return next;
}

/** Stammtisch suggestions. Off is stored as absent: the default and the refusal are the same record. */
export function withMeet(record: ProfileRecord | null, on: boolean, now: Date = new Date()): ProfileRecord {
  const next: ProfileRecord = { ...record, at: stamp(now) };
  if (on) next.meet = true;
  else delete next.meet;
  return next;
}

export function withStep(record: ProfileRecord | null, step: StepId, now: Date = new Date()): ProfileRecord {
  return { ...record, step, at: stamp(now) };
}

/** The setup is over: finished, or put aside. Either way it is not opened by itself again. */
export function withSetup(record: ProfileRecord | null, state: "done" | "skipped", now: Date = new Date()): ProfileRecord {
  const next: ProfileRecord = { ...record, setup: { state, at: stamp(now) }, at: stamp(now) };
  delete next.step;
  return next;
}

export function withReview(record: ProfileRecord | null, review: ReviewRecord): ProfileRecord {
  return { ...record, review, at: review.at };
}

export function withOffered(record: ProfileRecord | null, now: Date = new Date()): ProfileRecord {
  return { ...record, offered: stamp(now), at: record?.at ?? stamp(now) };
}

/**
 * THE TWO QUESTIONS ASKED WHEN THEY MATTER, not up front.
 *
 * How many days a week, and whether to be reminded, change nothing about a
 * first sitting, so the setup stopped asking them (see `STEP_ORDER`). They
 * matter at the END of a sitting, when "when do I come back?" is the open
 * question. So each is offered there as one quiet line, ONCE, and can be
 * closed unanswered; after that it is a row of the profile like any other.
 *
 *   never during the first finished sitting: that one opens the setup
 *   one line per sitting, the weekly goal before the reminder
 *   the reminder only for an account that can be mailed and has it off
 *
 * A rule, no model: it reads the record and what the caller knows.
 */
export const SITTING_ASKS = ["rhythm", "reminders"] as const;
export type SittingAsk = (typeof SITTING_ASKS)[number];

export function sittingAsk(record: ProfileRecord | null, can: { reminders: boolean }): SittingAsk | null {
  if (setupDue(record)) return null;
  if (!record?.asked?.rhythm) return "rhythm";
  if (can.reminders && !record.asked.reminders) return "reminders";
  return null;
}

/** The line was shown: it is not shown a second time, answered or not. */
export function withAsked(record: ProfileRecord | null, ask: SittingAsk, now: Date = new Date()): ProfileRecord {
  return { ...record, asked: { ...record?.asked, [ask]: stamp(now) }, at: record?.at ?? stamp(now) };
}

function decodeAsked(value: unknown): Partial<Record<SittingAsk, string>> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const from = value as Record<string, unknown>;
  const asked = Object.fromEntries(SITTING_ASKS.filter((ask) => ISO(from[ask])).map((ask) => [ask, from[ask] as string]));
  return Object.keys(asked).length > 0 ? asked : undefined;
}

/**
 * The questions the setup asks, in order. All of them for everyone, each one
 * tap or none and each changing what the learner sees next, except «which
 * dialect do you hear around you?»: only a course with dialect areas has any
 * to name (`dialects`), and a Swiss French learner was offered none but
 * «several / don't know».
 */
export function stepsFor(course: { dialects: boolean } = { dialects: true }): StepId[] {
  return STEP_ORDER.filter((step) => step !== "dialect" || course.dialects);
}

/** Where a setup opens: the step it was left at when that is still asked, otherwise the first. */
export function resumeAt(record: ProfileRecord | null, steps: readonly StepId[]): StepId {
  return record?.step && steps.includes(record.step) ? record.step : steps[0]!;
}

/** The step after this one, or null when the summary is next. */
export function stepAfter(step: StepId, steps: readonly StepId[]): StepId | null {
  const at = steps.indexOf(step);
  return at === -1 ? (steps[0] ?? null) : (steps[at + 1] ?? null);
}

export function stepBefore(step: StepId, steps: readonly StepId[]): StepId | null {
  const at = steps.indexOf(step);
  return at > 0 ? steps[at - 1]! : null;
}

/**
 * Whether the setup should open by itself now.
 *
 * ONCE, AND ONLY AFTER SOMETHING WENT WELL. A newcomer is never met with
 * questions: the chat and the first sitting work with nothing answered. The
 * setup is offered after the first positive action (a finished sitting, a
 * finished warm-up) and never a second time: `offered` is written the moment
 * it opens, whether or not a single question is answered.
 */
export function setupDue(record: ProfileRecord | null): boolean {
  return !record?.setup && !record?.offered;
}

/** Whether the profile card should still invite the setup. */
export function setupOpen(record: ProfileRecord | null): boolean {
  return record?.setup?.state !== "done";
}

/** Reminders: whether they are on and how they arrive. Mail is the only channel a reminder has. */
export type Reminders = { state: "on" | "off"; channel: "email" } | { state: "unavailable" };

export type Profile = {
  course: CourseId;
  /** What they need it for, in the packs' order; empty until chosen. */
  reasons: Reason[];
  /** What they said interests them; empty until chosen. */
  interests: Interest[];
  /** How much Zurich German they say they follow; null until answered. */
  hears: Hears | null;
  /** The dialect area around them; null until answered or when they said «several / don't know». */
  dialect: string | null;
  /** Their Stammtisch name; null for none. */
  name: string | null;
  /** Whether Stammtisch suggestions are on. Off until they say so. */
  meet: boolean;
  /** The other languages they said they know; null until answered. */
  known: string[] | null;
  /** How good their German is, as they said; null until answered. */
  bridge: BridgeLevel | null;
  /** The interface language. */
  ownLanguage: string;
  /** The language they pick up along the way; null for none. */
  side: string | null;
  /** Whether rude words are shown and asked. Off until they say so. */
  rude: boolean;
  /** Whether a few lines of the profile go with a chat message. Off until they say so. */
  chat: boolean;
  /** Where the warm-up says starting pays off, as a scene; null before a warm-up or when nothing was missed. */
  startAt: string | null;
  /** The scenes the warm-up found they already follow. */
  followed: string[];
  warmupDone: boolean;
  /** Days per week they aim for. */
  weekGoal: number;
  reminders: Reminders;
  situations: string[];
  difficulty: Difficulty;
  setup: "open" | "done" | "skipped";
  /** How much they already say; null until answered. */
  produce: Production | null;
  /** Something coming up soon, as they said it; null until answered. */
  immediate: ImmediateAnswer | null;
  /** A goal with a date; null for none. */
  goal: Goal | null;
  /** The work they do; null until said. */
  role: WorkRole | null;
};

export type ProfileSources = {
  course: CourseId;
  locale: string;
  record: ProfileRecord | null;
  bridge: BridgeLevel | null;
  streak: Streak | null;
  focus: Focus | null;
  difficulty: Difficulty | null;
  warmup: WarmupRecord | null;
  sceneOf: SceneOf;
  /** The course's warm-up ladder: the portrait reads its tiers (`warmup/run.ts`). */
  ladder: WarmupLadder;
  reminders: Reminders;
};

/** The profile, read from where each answer lives. */
export function profileOf(s: ProfileSources): Profile {
  const p = s.warmup ? portrait(s.warmup.answers, s.sceneOf, s.ladder) : null;
  return {
    course: s.course,
    reasons: s.record?.reasons ?? [],
    interests: s.record?.interests ?? [],
    hears: s.record?.hears ?? null,
    dialect: s.record?.dialect ?? null,
    name: s.record?.name ?? null,
    meet: s.record?.meet === true,
    known: s.record?.known ?? null,
    bridge: s.bridge,
    ownLanguage: s.locale,
    side: s.record?.side ?? null,
    rude: s.record?.rude === true,
    chat: s.record?.chat === true,
    startAt: p?.startAt ?? null,
    followed: p?.followed ?? [],
    warmupDone: s.warmup !== null,
    weekGoal: (s.streak ?? EMPTY_STREAK).weekGoal,
    reminders: s.reminders,
    situations: s.focus?.scenes ?? [],
    difficulty: s.difficulty ?? DEFAULT_DIFFICULTY,
    setup: s.record?.setup?.state ?? "open",
    produce: s.record?.produce ?? null,
    immediate: s.record?.immediate ?? null,
    goal: s.record?.goal ?? null,
    role: s.record?.role ?? null,
  };
}

/**
 * What the summary's one button starts: the scene the warm-up pointed at when
 * the learner chose it (or chose nothing), else the first situation they
 * chose, else everything.
 */
export function firstSession(profile: Pick<Profile, "startAt" | "situations">): { kind: "scene"; id: string } | { kind: "all" } {
  const { startAt, situations } = profile;
  if (startAt && (situations.length === 0 || situations.includes(startAt))) return { kind: "scene", id: startAt };
  if (situations.length > 0) return { kind: "scene", id: situations[0]! };
  return { kind: "all" };
}
