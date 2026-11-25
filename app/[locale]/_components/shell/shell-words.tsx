"use client";

import { createContext, useContext } from "react";

/**
 * The few words the segment's own error and loading screens say.
 *
 * `error.tsx` must be a Client Component and is handed nothing but the error,
 * so it cannot read the dictionary the way a page does; importing the
 * dictionaries into it would ship all seven to every browser. The layout,
 * which has the reader's dictionary, provides these five strings instead, and
 * both screens sit inside the layout, so they find them.
 */
export type ShellWords = { failedTitle: string; failedBody: string; retry: string; backHome: string; loading: string };

const Words = createContext<ShellWords | null>(null);

export function ShellWordsProvider({ words, children }: { words: ShellWords; children: React.ReactNode }) {
  return <Words.Provider value={words}>{children}</Words.Provider>;
}

/** Null outside the locale layout, which is nowhere a page renders; the callers still draw something. */
export function useShellWords(): ShellWords | null {
  return useContext(Words);
}
