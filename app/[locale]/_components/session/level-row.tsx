"use client";

import type { Dictionary } from "@/lib/i18n";
import type { LevelNotice } from "../practice/use-sitting";

/**
 * Under every question: «Too easy? · Too hard?» — one tap, applied to the
 * questions still ahead — and, after the level moved (by that tap or by the
 * sitting itself), a line saying so with the way back.
 */
export function LevelRow({
  t,
  notice,
  canEasier,
  canHarder,
  onStep,
  onUndo,
}: {
  t: Dictionary["practice"]["fresh"];
  notice: LevelNotice | null;
  canEasier: boolean;
  canHarder: boolean;
  onStep: (by: -1 | 1) => void;
  onUndo: () => void;
}) {
  const QUIET_LINK = "inline-flex min-h-11 items-center text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary";
  if (notice) {
    return (
      <p role="status" className="mb-0 mt-3 flex flex-wrap items-center gap-x-4 text-sm text-fg-secondary">
        <span className="min-w-0">{notice.text}</span>
        <button type="button" onClick={onUndo} className={QUIET_LINK}>
          {t.undo}
        </button>
      </p>
    );
  }
  if (!canEasier && !canHarder) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-6">
      {canEasier && (
        <button type="button" onClick={() => onStep(-1)} className={QUIET_LINK}>
          {t.tooHard}
        </button>
      )}
      {canHarder && (
        <button type="button" onClick={() => onStep(1)} className={QUIET_LINK}>
          {t.tooEasy}
        </button>
      )}
    </div>
  );
}
