"use client";

import { useMemo, useState } from "react";
import { useStorageReady } from "@/lib/browser/store";
import { progressAcross } from "@/lib/domain/situations/progress";
import type { SceneOutline } from "@/lib/domain/situations/scene";
import { useMemoryView, useModelView } from "../sync/sync-stores";

/**
 * The situations this learner can follow, read from this browser's own
 * record (`situations/progress.ts`): every heard line a question exists for
 * was followed. THE SAME READING the situations list shows, so "learned" at
 * the Stammtisch is never a second opinion about it.
 *
 * `ready` is false until the stores are readable: nothing is asked of the
 * server before, or somebody with twelve situations would be shown the
 * starter's allowance for a moment.
 */
export function useLearned(outlines: readonly SceneOutline[]): { ready: boolean; learned: string[] } {
  const ready = useStorageReady();
  const model = useModelView();
  const memory = useMemoryView();
  const [now] = useState(() => new Date());
  const learned = useMemo(
    () => progressAcross(outlines, { model, memory }, now).filter((p) => p.state === "followed" || p.state === "due").map((p) => p.scene),
    [outlines, model, memory, now],
  );
  return { ready, learned };
}
