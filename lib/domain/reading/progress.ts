import { REVIEW_STEPS } from "../saved/review.ts";
import type { ReadingText } from "./text.ts";

/**
 * Which texts this learner has read, and when one is worth reading again.
 *
 * A LOG OF ITS OWN, not cards in the practice memory: a text nobody can be
 * asked in a sitting would sit in «fällig» for ever. The spacing is the same
 * ladder (`REVIEW_STEPS`), so "again in a week" means one thing on the site.
 *
 * What is kept per text: when it was last read, how many of its questions
 * were right, and the step on the ladder. No answers and no text.
 */
export type ReadEntry = { at: number; right: number; of: number; step: number; due: number };
export type ReadingLog = Readonly<Record<string, ReadEntry>>;

export const NO_READING_LOG: ReadingLog = {};

const DAY_MS = 86_400_000;

/** A text counts as understood when at least two thirds of its questions were right. */
export function understood(right: number, of: number): boolean {
  return of === 0 || right / of >= 2 / 3;
}

export function logRead(log: ReadingLog, id: string, right: number, of: number, now: Date): ReadingLog {
  const before = log[id];
  const step = understood(right, of) ? (before ? Math.min(before.step + 1, REVIEW_STEPS.length - 1) : 0) : 0;
  const at = now.getTime();
  return { ...log, [id]: { at, right, of, step, due: at + REVIEW_STEPS[step]! * DAY_MS } };
}

export type ReadState = "new" | "read" | "due";

export function stateOf(log: ReadingLog, id: string, now: Date): ReadState {
  const entry = log[id];
  if (!entry) return "new";
  return entry.due <= now.getTime() ? "due" : "read";
}

/** How many of these texts have been read at least once. */
export function readCount(log: ReadingLog, texts: readonly Pick<ReadingText, "id">[]): number {
  return texts.filter((text) => log[text.id]).length;
}

/**
 * The one text to read next: one that is due again, else the first unread
 * one in shelf order (easiest first), never the one just finished.
 */
export function nextText<T extends Pick<ReadingText, "id">>(texts: readonly T[], log: ReadingLog, now: Date, after?: string): T | undefined {
  const others = texts.filter((text) => text.id !== after);
  return others.find((text) => stateOf(log, text.id, now) === "due") ?? others.find((text) => stateOf(log, text.id, now) === "new");
}

export const READING_LOG_LIMIT = 500;

export function decodeReadingLog(raw: string): ReadingLog | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const out: Record<string, ReadEntry> = {};
  for (const [id, value] of Object.entries(parsed as Record<string, unknown>).slice(0, READING_LOG_LIMIT)) {
    if (!id.trim() || id.length > 120 || !value || typeof value !== "object") continue;
    const { at, right, of, step, due } = value as Record<string, unknown>;
    if (![at, right, of, step, due].every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0)) continue;
    if ((right as number) > (of as number)) continue;
    out[id] = {
      at: Math.trunc(at as number),
      right: Math.trunc(right as number),
      of: Math.trunc(of as number),
      step: Math.min(Math.trunc(step as number), REVIEW_STEPS.length - 1),
      due: Math.trunc(due as number),
    };
  }
  return out;
}
