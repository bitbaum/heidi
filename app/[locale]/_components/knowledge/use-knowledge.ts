"use client";

import { useMemo, useState } from "react";
import { focusStore } from "@/lib/browser/focus-store";
import { useBrowserStore } from "@/lib/browser/store";
import { yoursOf } from "@/lib/domain/situations/next";
import { readCourse, slippingWords, vocabularyOf, weakSpots, type NodeReading, type Spot } from "@/lib/domain/progress/knowledge";
import { profileStore } from "../profile/profile-store";
import { useMemoryView, useModelView } from "../sync/sync-stores";
import { useSituations } from "../situations/use-situations";
import type { SituationKit } from "../situations/situation-kit";
import type { KnowledgeKit } from "./knowledge-kit";

export type Knowledge = {
  /** False until this browser's stores are readable: draw no state before. */
  ready: boolean;
  readings: NodeReading[];
  spots: Spot[];
  /** Where a learner with nothing done begins: the situation recommended next. */
  start: string | null;
};

/**
 * Where this learner stands on every node of the course, and the few lines
 * worth acting on. Read from this browser's records, with the other devices'
 * added where progress is kept with the account (`sync-stores.ts`) — the same
 * views every other progress surface reads, so signed out and signed in see
 * the same rule over the data they have.
 */
export function useKnowledge(kit: Pick<KnowledgeKit, "course">, situations: Pick<SituationKit, "outlines" | "warmupScenes">): Knowledge {
  const { ready, progress, next } = useSituations(situations);
  const model = useModelView();
  const memory = useMemoryView();
  const record = useBrowserStore(profileStore);
  const focus = useBrowserStore(focusStore);
  const [now] = useState(() => new Date());

  return useMemo(() => {
    const readings = readCourse(kit.course, situations.outlines, { model, memory }, now);
    const yours = yoursOf({ reason: record?.reason ?? null, situations: focus?.scenes ?? [] }, progress).ids;
    const first = kit.course.nodes.find((n) => n.kind === "scene")?.ref ?? null;
    const start = next?.scene ?? first;
    const spots = weakSpots({ readings, yours, slipping: slippingWords(model, vocabularyOf(kit.course)), start });
    return { ready, readings, spots, start };
  }, [kit.course, situations.outlines, model, memory, record, focus, progress, next, ready, now]);
}
