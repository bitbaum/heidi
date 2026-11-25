/**
 * A take: one recording, what it measured, and what the learner said they said.
 *
 * KEPT ON THE DEVICE, and this file is where that decision is written down.
 *
 * Saved vocabulary already established the pattern and the reason: it needs no
 * account, works signed out, and keeps Heidi from holding a record of what a
 * particular person cannot understand. A take is the same argument with more
 * force behind it. §10 names voice notes among the most private things a
 * person owns, and a table of how somebody sounds when they are bad at a
 * language is worse than a table of the words they looked up. The audio never
 * leaves the browser at all; the numbers derived from it stay there too.
 *
 * Three things follow, and all three are good:
 *
 *  1. It works signed out — which matters most for exactly this feature, since
 *     practising out loud is a thing done alone on a phone, not a thing done
 *     after making an account.
 *  2. "Fewer pauses than last time" needs only YOUR last take, which is on
 *     your own device. The comparison never needed a server.
 *  3. There is no breach to have. The most sensitive artefact this product
 *     touches is one we do not hold.
 *
 * The cost is real and stated: clear your browser data and your history is
 * gone, and it does not follow you to a second device. That is the same deal
 * saved words already make, and it is the right way round.
 */

import type { Delivery } from "@bitbaum/speechkit";
import { decodeLadderTag, type LadderTag } from "./ladder.ts";
import { decodeMeaning, type Meaning } from "./meaning.ts";
import { DEFAULT_COURSE, courseOfStored, type CourseId } from "../../course/registry.ts";

/**
 * One line, generously. A take is a thing you SAY in one breath-group or two,
 * and past this the learner is transcribing an essay rather than a sentence —
 * which is a different, worse exercise.
 */
export const MAX_SAID_LENGTH = 600;

/** How many takes are kept. Enough for a trend, not enough to be an archive. */
export const MAX_TAKES = 50;

export type Take = {
  id: string;
  /** ISO. */
  at: string;
  /** What the recording measured. No audio, ever. */
  delivery: Delivery;
  /** The learner's own write-up of what they said. Empty until they write it. */
  said: string;
  /** The round or topic it was practice for, when it was. */
  roundId?: string | null;
  topicId?: string | null;
  /** The title, copied so a take still reads after the round is gone. */
  about?: string;
  /**
   * The course it was practice for (`lib/course/registry.ts`). Absent on a
   * take from before courses, which reads as the default course.
   */
  course?: CourseId;
  /** Which variety was practised. Absent on a take from before it was kept. */
  variety?: "target" | "bridge";
  /** The task it answered (`tasks.ts`); absent for free talk before tasks existed. */
  taskId?: string;
  /** Its place on a ladder run (`ladder.ts`). */
  ladder?: LadderTag;
  /** Whether the meaning got across (`meaning.ts`). Never a score. */
  meaning?: Meaning;
};

export const TAKES_KEY = "heidi.takes.v1";

/**
 * Validate what came out of storage rather than trusting it.
 *
 * localStorage is writable by anything that ever ran on this origin, and a
 * half-written value from an older build must degrade to "no history" instead
 * of crashing the page somebody opened to practise. Unknown fields are
 * dropped, not preserved: the shape here is the shape.
 */
export function decodeTakes(raw: string): Take[] | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parsed)) return null;

  const takes: Take[] = [];
  for (const entry of parsed) {
    const take = decodeTake(entry);
    if (take) takes.push(take);
  }
  return takes.slice(0, MAX_TAKES);
}

function decodeTake(value: unknown): Take | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (typeof row.id !== "string" || typeof row.at !== "string") return null;

  const delivery = decodeDelivery(row.delivery);
  if (!delivery) return null;

  return {
    id: row.id,
    at: row.at,
    delivery,
    said: typeof row.said === "string" ? row.said.slice(0, MAX_SAID_LENGTH) : "",
    roundId: typeof row.roundId === "string" ? row.roundId : null,
    topicId: typeof row.topicId === "string" ? row.topicId : null,
    ...(typeof row.about === "string" ? { about: row.about } : {}),
    ...tagsOf(row),
  };
}

/**
 * What a take is tagged with since tasks and the ladder exist. All optional:
 * a take from before them stays untagged and is still a take.
 */
function tagsOf(row: Record<string, unknown>): Pick<Take, "course" | "variety" | "taskId" | "ladder" | "meaning"> {
  const ladder = decodeLadderTag(row.ladder);
  const meaning = decodeMeaning(row.meaning);
  // A course this build does not list is kept under its own name: the take is
  // still the learner's, it is only not shown in another course.
  const course = courseOfStored(row.course) ?? (typeof row.course === "string" && COURSE_NAME.test(row.course) ? row.course : null);
  return {
    ...(course ? { course } : {}),
    ...(row.variety === "target" || row.variety === "bridge" ? { variety: row.variety } : {}),
    ...(typeof row.taskId === "string" && row.taskId && row.taskId.length <= 120 ? { taskId: row.taskId } : {}),
    ...(ladder ? { ladder } : {}),
    ...(meaning ? { meaning } : {}),
  };
}

const NUMERIC_FIELDS = [
  "totalMs",
  "speechMs",
  "pauseMs",
  "pauseCount",
  "longestPauseMs",
  "runCount",
  "meanRunMs",
  "phonationRatio",
  "clippedRatio",
] as const;

function decodeDelivery(value: unknown): Delivery | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;

  const out: Record<string, unknown> = {};
  for (const field of NUMERIC_FIELDS) {
    const n = row[field];
    if (typeof n !== "number" || !Number.isFinite(n)) return null;
    out[field] = n;
  }
  out.problems = Array.isArray(row.problems)
    ? row.problems.filter((p): p is string => typeof p === "string")
    : [];
  return out as Delivery;
}

/**
 * The take before this one, for the comparison.
 *
 * "Before" by time rather than by position, because the list is kept newest
 * first and a bug that compared a take with itself would look exactly like a
 * learner who never improves.
 */
const COURSE_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** The course a take belongs to: the one it names, or the one every take was for before it named any. */
export function courseOfTake(take: Pick<Take, "course">): CourseId {
  return take.course ?? DEFAULT_COURSE.id;
}

/** The takes of one course, in the order they are stored. */
export function takesOf(takes: Take[], course: CourseId): Take[] {
  return takes.filter((take) => courseOfTake(take) === course);
}

export function previousTake(takes: Take[], id: string): Take | undefined {
  const index = takes.findIndex((t) => t.id === id);
  if (index < 0) return undefined;
  return takes
    .slice(index + 1)
    .find((t) => t.delivery.problems.length === 0 || !t.delivery.problems.includes("too-short"));
}

/** Newest first, capped. The cap is enforced on write so storage cannot creep. */
export function withTake(takes: Take[], take: Take): Take[] {
  const stored: Take = { ...take, delivery: storedDelivery(take.delivery) };
  return [stored, ...takes.filter((t) => t.id !== take.id)].slice(0, MAX_TAKES);
}

/**
 * The delivery as it is KEPT: the numbers and the problems, nothing else.
 *
 * Applied on write, not only on read. `pauseSpans` — a timeline of where this
 * person went silent — is needed while a take is on screen and nowhere after,
 * and `decodeTakes` dropping it on the way back in would still have left it
 * sitting in storage. The shape on disk is the shape `decodeDelivery` accepts.
 */
function storedDelivery(delivery: Delivery): Delivery {
  const out: Record<string, unknown> = {};
  for (const field of NUMERIC_FIELDS) out[field] = delivery[field];
  out.problems = delivery.problems;
  return out as Delivery;
}

export function withoutTake(takes: Take[], id: string): Take[] {
  return takes.filter((t) => t.id !== id);
}

/**
 * Which practice variety a take request is in.
 *
 * Anything that is not exactly `"bridge"` is the target: the dialect is the
 * subject, it is the only mode on a pack without a transcribable sibling, and
 * a request from a page loaded before the field existed carries none.
 */
export function takeVariety(raw: unknown): "target" | "bridge" {
  return raw === "bridge" ? "bridge" : "target";
}
