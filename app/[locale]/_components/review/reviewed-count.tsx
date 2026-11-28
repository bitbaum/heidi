"use client";

import { useReviewState } from "./review-store";

/** «3 of 21» beside a scene: how far THIS reader has got, from their own browser. */
export function ReviewedCount({ scene, total, label }: { scene: string; total: number; label: string }) {
  const state = useReviewState();
  const done = Object.keys(state?.verdicts ?? {}).filter((key) => key.startsWith(`${scene}:`)).length;
  return (
    <span className="shrink-0 font-mono text-caption text-fg-muted" data-reviewed={done}>
      {label.replace("{done}", String(done)).replace("{total}", String(total))}
    </span>
  );
}
