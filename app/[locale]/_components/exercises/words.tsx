"use client";

import { createContext, useContext, useMemo } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";

/**
 * The words an exercise needs, handed down once.
 *
 * Six values used to travel as six props from the page through the sitting,
 * the question card, the view, the verdict and the explanation: thirteen
 * files that each named `grammarT`, eleven of them only to pass it on. Adding
 * a seventh meant touching all of them, and a view that forgot one compiled
 * anyway when the prop was optional.
 *
 * A sitting (practice, test, warm-up) provides them; anything under it reads
 * what it uses. They come from the server as plain dictionary slices, so the
 * page still decides WHICH words reach the browser: a slice that is not in
 * here is not shipped.
 */
export type ExerciseWords = {
  /** The practice section's own words. */
  t: Dictionary["practice"];
  /** The grammar section's, so a verdict can say WHY in the topic's own `rule` line. */
  grammarT: Dictionary["grammar"];
  situationsT: Dictionary["situations"];
  vocabularyT: Dictionary["vocabulary"];
  /** The "ask Heidi" sentences: the chat's own, so a tap here and a tap there send the same words. */
  learnT: Dictionary["chat"]["learn"];
  /** «Not right?» under a word: anybody can say Heidi has it wrong (`review/not-right.tsx`). */
  notRightT: Dictionary["notRight"];
  /** «Listen» on a line the course's voice can read, and what it says about that voice (`voice/listen-line.tsx`). */
  voiceT: Dictionary["voice"];
  disputeT: Dictionary["play"]["loop"];
  micT: Dictionary["chat"];
  locale: Locale;
};

const Words = createContext<ExerciseWords | null>(null);

export function ExerciseWordsProvider({ t, grammarT, situationsT, vocabularyT, learnT, notRightT, voiceT, disputeT, micT, locale, children }: ExerciseWords & { children: React.ReactNode }) {
  // One object per change of any slice: a fresh one each render would re-render every view under it.
  const value = useMemo(
    () => ({ t, grammarT, situationsT, vocabularyT, learnT, notRightT, voiceT, disputeT, micT, locale }),
    [t, grammarT, situationsT, vocabularyT, learnT, notRightT, voiceT, disputeT, micT, locale],
  );
  return <Words.Provider value={value}>{children}</Words.Provider>;
}

/** Throws outside a sitting: an exercise with no words is a bug to find in development, not a blank card. */
export function useExerciseWords(): ExerciseWords {
  const words = useContext(Words);
  if (!words) throw new Error("useExerciseWords: no <ExerciseWordsProvider> above this exercise");
  return words;
}
