"use client";

import { startLevelOf } from "@/lib/domain/profile/profile";
import { useMemo, useState } from "react";
import { focusStore } from "@/lib/browser/focus-store";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { warmupStore } from "@/lib/browser/warmup-store";
import { planOf, type Plan } from "@/lib/domain/progress/plan";
import { portrait } from "@/lib/domain/warmup/run";
import { profileStore } from "../profile/profile-store";
import { useMemoryView, useModelView } from "../sync/sync-stores";
import type { SituationKit } from "../situations/situation-kit";
import type { KnowledgeKit } from "./knowledge-kit";

export type Knowledge = Plan & {
  /** False until this browser's stores are readable: draw no state before. */
  ready: boolean;
};

/**
 * Where this learner stands and what to do next (`planOf`). Read from this
 * browser's records, with the other devices' added where progress is kept
 * with the account (`sync-stores.ts`) — the same views, the same profile and
 * the same warm-up every situation screen reads (`use-situations.ts`), so
 * this page and the list of situations recommend the same situation.
 */
export function useKnowledge(kit: Pick<KnowledgeKit, "course">, situations: Pick<SituationKit, "outlines" | "warmupScenes" | "warmupLadder">): Knowledge {
  const ready = useStorageReady();
  const model = useModelView();
  const memory = useMemoryView();
  const record = useBrowserStore(profileStore);
  const focus = useBrowserStore(focusStore);
  const warmup = useBrowserStore(warmupStore);
  const [now] = useState(() => new Date());

  return useMemo(() => {
    const plan = planOf({
      course: kit.course,
      outlines: situations.outlines,
      ledger: { model, memory },
      profile: { reasons: record?.reasons ?? [], situations: focus?.scenes ?? [], start: startLevelOf(record) },
      warmup: warmup ? portrait(warmup.answers, (id) => situations.warmupScenes[id], situations.warmupLadder) : null,
      now,
    });
    return { ...plan, ready };
  }, [kit.course, situations.outlines, situations.warmupScenes, situations.warmupLadder, model, memory, record, focus, warmup, ready, now]);
}
