"use client";

import { createContext, useContext } from "react";
import type { ShellWords } from "@/lib/i18n/shell-words";

export type { ShellWords };

/**
 * The few words the segment's own error, loading and not-found screens say.
 *
 * `error.tsx` must be a Client Component and is handed nothing but the error,
 * and `not-found.tsx` is handed nothing at all, so neither can read the
 * dictionary the way a page does; importing the dictionaries into them would
 * ship all seven to every browser. The layout, which has the reader's
 * dictionary, provides these strings instead (`lib/i18n/shell-words.ts`),
 * and all three screens sit inside the layout, so they find them.
 */
const Words = createContext<ShellWords | null>(null);

export function ShellWordsProvider({ words, children }: { words: ShellWords; children: React.ReactNode }) {
  return <Words.Provider value={words}>{children}</Words.Provider>;
}

/** Null outside the locale layout, which is nowhere a page renders; the callers still draw something. */
export function useShellWords(): ShellWords | null {
  return useContext(Words);
}
