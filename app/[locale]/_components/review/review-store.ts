"use client";

import { createBrowserStore, useBrowserStore } from "@/lib/browser/store";
import { MAX_ORIGIN, VERDICTS, readReader, readVia, type Verdict } from "@/lib/domain/review/lines";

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
  /** The invitation they first came through (`?via=`), kept across pages. */
  via?: string;
  /** `<scene>:<line>` → what they said. */
  verdicts: Record<string, Verdict>;
  /** `<scene>:<line>` of every line they recorded and sent, so the page can offer to take it back. */
  recorded?: string[];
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
    const via = readVia(parsed?.via);
    const recorded = Array.isArray(parsed?.recorded) ? parsed.recorded.filter((key): key is string => typeof key === "string").slice(0, 2000) : [];
    return {
      id,
      origin: typeof parsed?.origin === "string" ? parsed.origin.slice(0, MAX_ORIGIN) : "",
      ...(via ? { via } : {}),
      verdicts,
      ...(recorded.length > 0 ? { recorded } : {}),
    };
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

/**
 * Remember which invitation this reader came through. The FIRST one wins: a
 * nurse invited by her home who later opens a friend's link is still the
 * home's reader.
 */
export function noteVia(raw: unknown): void {
  const via = readVia(raw);
  if (!via) return;
  const state = readerState();
  if (!state.via) store.write({ ...state, via });
}

export function setOrigin(origin: string): void {
  store.write({ ...readerState(), origin: origin.slice(0, MAX_ORIGIN) });
}

export function noteVerdict(scene: string, line: number, verdict: Verdict): void {
  const state = readerState();
  store.write({ ...state, verdicts: { ...state.verdicts, [`${scene}:${line}`]: verdict } });
}

/** A line this reader recorded and sent, or took back. */
export function noteRecorded(scene: string, line: number, sent: boolean): void {
  const state = readerState();
  const key = `${scene}:${line}`;
  const others = (state.recorded ?? []).filter((k) => k !== key);
  store.write({ ...state, recorded: sent ? [...others, key] : others });
}

/** Null until the browser has been read, and for a reader who has answered nothing yet. */
export function useReviewState(): ReviewState | null {
  return useBrowserStore(store);
}

/** A verdict on one of Heidi's own sentences (`ui_reviews`), kept beside the line verdicts under `ui:<locale>:<key>`. */
export function noteUiVerdict(locale: string, key: string, verdict: Verdict): void {
  const state = readerState();
  store.write({ ...state, verdicts: { ...state.verdicts, [`ui:${locale}:${key}`]: verdict } });
}
