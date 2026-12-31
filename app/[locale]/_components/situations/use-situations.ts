"use client";

import { startLevelOf } from "@/lib/domain/profile/profile";
import { useMemo, useState } from "react";
import { focusStore } from "@/lib/browser/focus-store";
import { runStore } from "@/lib/browser/practice-stores";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { warmupStore } from "@/lib/browser/warmup-store";
import { nextSituation, orderSituations, type ListedSituation, type NextSituation } from "@/lib/domain/situations/next";
import { progressAcross, type SituationProgress } from "@/lib/domain/situations/progress";
import { RUN_RESUME_WITHIN_MS, runOver } from "@/lib/domain/situations/run";
import { portrait } from "@/lib/domain/warmup/run";
import { profileStore } from "../profile/profile-store";
import { useMemoryView, useModelView } from "../sync/sync-stores";
import { startHref } from "./scene-flow";
import type { SituationKit } from "./situation-kit";

/** A run left unfinished: which situation, and how far. */
export type OpenRun = { scene: string; step: number; total: number };

export type Situations = {
  /** False until this browser's stores are readable: draw no state before. */
  ready: boolean;
  progress: SituationProgress[];
  /** Yours first, then the ones beside them, then the rest — each with its state. */
  listed: ListedSituation[];
  /** The one situation to do next, with its reason. */
  next: NextSituation | null;
  /** The same, never recommending `scene` back: for the end of that scene's run. */
  nextAfter: (scene: string) => NextSituation | null;
  /** The run to pick up again, when there is one. */
  open: OpenRun | null;
};

/**
 * Where this learner stands across the situations: ONE reading of the ledger
 * for every screen that says it — the list, the endings, the personal page.
 *
 * Nothing is stored here. Progress is read from the learner model and the
 * memory (`progress.ts`), the order and the recommendation from what the
 * learner said and what the warm-up found (`next.ts`), and the open run from
 * the run store.
 */
export function useSituations(kit: Pick<SituationKit, "outlines" | "warmupScenes" | "warmupLadder">): Situations {
  const ready = useStorageReady();
  const model = useModelView();
  const memory = useMemoryView();
  const record = useBrowserStore(profileStore);
  const focus = useBrowserStore(focusStore);
  const warmup = useBrowserStore(warmupStore);
  const stored = useBrowserStore(runStore);
  const [now] = useState(() => new Date());

  return useMemo(() => {
    const progress = progressAcross(kit.outlines, { model, memory }, now);
    const profile = { reasons: record?.reasons ?? [], situations: focus?.scenes ?? [], start: startLevelOf(record) };
    const found = warmup ? portrait(warmup.answers, (id) => kit.warmupScenes[id], kit.warmupLadder) : null;
    const open =
      stored && !runOver(stored) && now.getTime() - Date.parse(stored.savedAt) <= RUN_RESUME_WITHIN_MS && stored.at > 0
        ? { scene: stored.scene, step: stored.at + 1, total: stored.steps.length }
        : null;
    return {
      ready,
      progress,
      listed: orderSituations(profile, progress, found),
      next: nextSituation(profile, progress, found),
      nextAfter: (scene: string) => nextSituation(profile, progress, found, { after: scene }),
      open,
    };
  }, [kit.outlines, kit.warmupScenes, kit.warmupLadder, ready, model, memory, record, focus, warmup, stored, now]);
}

/** The reasons that are about THIS learner: what they began, what is due, what they said and what the warm-up found. */
const OWN_REASONS: ReadonlySet<string> = new Set(["started", "due", "warmup", "chosen", "reason"]);

/**
 * The hand-over from another sitting to a situation: the one recommended
 * next, with its name and address — or null when there is none to offer.
 *
 * `own` asks for a recommendation that is about this learner. Practice uses
 * it: for somebody who has told the product nothing, "the next one in the
 * list" is no better a step than another round, so practice keeps its own.
 */
export function useNextSituation(kit: SituationKit, { own = false }: { own?: boolean } = {}): { next: NextSituation; title: string; href: string } | null {
  const { ready, next } = useSituations(kit);
  if (!ready || !next || (own && !OWN_REASONS.has(next.why))) return null;
  return { next, title: kit.titles[next.scene] ?? next.scene, href: startHref(kit, next.scene) };
}
