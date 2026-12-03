"use client";

import { createContext } from "react";
import type { Dictionary } from "@/lib/i18n";

/** How a typed question is answered: tiles, or a text field. */
export type SentenceHow = "tap" | "type";

/**
 * Where a typed question's «tap or type» comes from, when the screen around it
 * decides: a practice sitting's habit (`habit.ts`), a situation run's turn
 * (`BuildStep.write`). Without it, the question keeps its own choice and
 * starts on the tiles — a learner is never forced to type.
 *
 * `above`: the screen already shows the switch above the question, so the
 * question does not draw a second one.
 */
export const AnswerHow = createContext<{ how: SentenceHow; set: (how: SentenceHow) => void; above: boolean } | null>(null);

/**
 * «Wörter antippen | Tippen»: two buttons, the current one pressed. The same
 * shape as the habit switch over a sitting, so the two read as one control.
 */
export function HowToggle({ how, onChange, t, className = "" }: { how: SentenceHow; onChange: (how: SentenceHow) => void; t: Dictionary["practice"]["answerHow"]; className?: string }) {
  const options: { value: SentenceHow; label: string }[] = [
    { value: "tap", label: t.tap },
    { value: "type", label: t.type },
  ];
  return (
    <div role="group" aria-label={t.label} data-answer-how={how} className={`inline-flex max-w-full rounded-control border border-border-subtle p-0.5 ${className}`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={how === option.value}
          onClick={() => how !== option.value && onChange(option.value)}
          className={`min-h-9 min-w-0 rounded-control px-3 text-sm font-medium ${how === option.value ? "bg-action text-on-action" : "text-fg-secondary hover:text-fg-primary"}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
