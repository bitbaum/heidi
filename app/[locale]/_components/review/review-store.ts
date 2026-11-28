"use client";

import { createBrowserStore, useBrowserStore } from "@/lib/browser/store";
import { MAX_ORIGIN, VERDICTS, readReader, type Verdict } from "@/lib/domain/review/lines";

/**
 * What a native-speaker reader's browser remembers (`line_reviews` in the
 * schema for the review itself): the random id their verdicts are filed
 * under, where they said their dialect is from, and which lines they have
 * already answered, so a reader who comes back sees where they stopped.
 *
 * Declared on the privacy page (`reviewReader`).
 */
export type ReviewState = {
  id: string;
  origin: string;
  /** `<scene>:<line>` → what they said. */
  verdicts: Record<string, Verdict>;
};

const store = createBrowserStore<ReviewState>("heidi.review.reader.v1", (raw) => {
  try {
    const parsed = JSON.parse(raw) as Partial<ReviewState> | null;
    const id = readReader(parsed?.id);
    if (!id) return null;
    const verdicts: Record<string, Verdict> = {};
    for (const [key, value] of Object.entries(parsed?.verdicts ?? {})) {
      if ((VERDICTS as readonly string[]).includes(value as string)) verdicts[key] = value as Verdict;
    }
    return { id, origin: typeof parsed?.origin === "string" ? parsed.origin.slice(0, MAX_ORIGIN) : "", verdicts };
  } catch {
    return null;
  }
});

let unsaved: ReviewState | null = null;

/** The reader's state, made on first use: an id nobody else has, and nothing more. */
export function readerState(): ReviewState {
  const have = store.read() ?? unsaved;
  if (have) return have;
  const fresh: ReviewState = { id: crypto.randomUUID(), origin: "", verdicts: {} };
  // Kept in memory too: where storage is blocked, a reader is still one
  // reader for as long as the page is open, not a new one per line.
  unsaved = fresh;
  store.write(fresh);
  return fresh;
}

export function setOrigin(origin: string): void {
  store.write({ ...readerState(), origin: origin.slice(0, MAX_ORIGIN) });
}

export function noteVerdict(scene: string, line: number, verdict: Verdict): void {
  const state = readerState();
  store.write({ ...state, verdicts: { ...state.verdicts, [`${scene}:${line}`]: verdict } });
}

/** Null until the browser has been read, and for a reader who has answered nothing yet. */
export function useReviewState(): ReviewState | null {
  return useBrowserStore(store);
}
