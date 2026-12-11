"use client";

import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import {
  DEFAULT_DIFFICULTY,
  DIFFICULTIES,
  difficultiesFor,
  targetLevel,
  type Difficulty,
} from "@/lib/domain/practice/difficulty";
import { difficultyStore } from "@/lib/browser/practice-stores";
import { useModelView } from "../sync/sync-stores";

/** The setting as this browser holds it; `fit` until the learner has chosen. */
export function useDifficulty(): Difficulty {
  return useBrowserStore(difficultyStore) ?? DEFAULT_DIFFICULTY;
}

/**
 * Easier · just right · harder — the learner's own lever on a sitting.
 *
 * ONE ROW OF THREE, on the practice page and at the end of a round, in the
 * shared `choice` style (outline and a tick, never a filled block: the filled
 * block is the button that starts). Under it, in words, the level the next
 * new questions come from — so the setting is never a mystery knob.
 *
 * A setting that would change nothing for this learner (nothing is easier
 * than level 1) is shown and switched off rather than hidden: a row whose
 * buttons come and go reads as broken.
 */
export function DifficultyControl({
  t,
  levels,
  onChange,
  className = "",
}: {
  t: Dictionary["practice"]["fresh"];
  /** The three level names, as the progress page prints them. */
  levels: Dictionary["progressBy"]["levels"];
  /** After the store is written — the session uses it to re-plan what is left. */
  onChange?: (next: Difficulty) => void;
  className?: string;
}) {
  const ready = useStorageReady();
  const model = useModelView();
  const chosen = useDifficulty();
  const open = difficultiesFor(model);
  // A stored setting that no longer changes anything reads as "just right".
  const current = open.includes(chosen) ? chosen : DEFAULT_DIFFICULTY;
  const label: Record<Difficulty, string> = { easier: t.easier, fit: t.fit, harder: t.harder };

  return (
    <div className={className}>
      <h2 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.difficultyTitle}</h2>
      <div role="group" aria-label={t.difficultyTitle} className="mt-2 grid grid-cols-3 gap-2">
        {DIFFICULTIES.map((value) => (
          <button
            key={value}
            type="button"
            disabled={!ready || !open.includes(value)}
            aria-pressed={ready && value === current}
            onClick={() => {
              difficultyStore.write(value);
              onChange?.(value);
            }}
            className="choice min-h-11 min-w-0 px-1 py-2 text-center font-heading text-sm font-semibold tracking-display disabled:cursor-not-allowed disabled:border-border-subtle disabled:text-fg-muted xs:px-3 xs:text-base"
          >
            {label[value]}
          </button>
        ))}
      </div>
      {/* Room kept while storage is read, so the page does not move. */}
      <p className="mb-0 mt-2 min-h-5 text-sm text-fg-secondary">
        {ready ? fill(t.levelNow, { level: levels[String(targetLevel(model, current)) as keyof typeof levels] }) : ""}
      </p>
    </div>
  );
}
