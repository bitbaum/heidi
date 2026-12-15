"use client";

import { useMemo } from "react";
import { useBrowserStore } from "@/lib/browser/store";
import { warmupStore } from "@/lib/browser/warmup-store";
import { currentImmediate, type Placement } from "@/lib/domain/paths/placement";
import type { ProfileRecord } from "@/lib/domain/profile/profile";
import { portrait } from "@/lib/domain/warmup/run";
import { bridgeLevelStore } from "../shared/use-meaning";

/**
 * The learner's placement (L02), as the guided path card and the one next
 * action both pass it to `guidedPlan`: read in one place, so the two cannot
 * place the learner differently (L01).
 */
export function usePlacement(profile: ProfileRecord | null | undefined, warmupScenes: Readonly<Record<string, string>> | undefined, now: number): Placement {
  const bridge = useBrowserStore(bridgeLevelStore);
  const warmup = useBrowserStore(warmupStore);
  return useMemo(() => {
    const immediate = currentImmediate(profile?.immediate, now);
    const warmed = warmup && warmupScenes ? portrait(warmup.answers, (id) => warmupScenes[id]) : null;
    return { bridge, production: profile?.produce ?? null, warmup: warmed, immediate };
  }, [bridge, warmup, warmupScenes, profile?.immediate, profile?.produce, now]);
}
