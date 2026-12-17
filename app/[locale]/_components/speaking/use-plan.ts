"use client";

import { useCallback, useMemo, useState } from "react";
import { nextStep, startLadder, type LadderTag } from "@/lib/domain/speaking/ladder";
import type { Meaning } from "@/lib/domain/speaking/meaning";
import { FREE_TASK_ID, nextTask, taskById, tasksFrom } from "@/lib/domain/speaking/tasks";
import { useScenes } from "../course/use-display";

/**
 * What the learner is working on: the task, the place on the ladder, and the
 * verdict on the take in front of them.
 *
 * Kept apart from the take itself (`use-take.ts`) because it outlives one: a
 * ladder run is three takes of the same task, and the task stays while takes
 * come and go. Changing the task ends the run and forgets the verdict — both
 * belonged to the task that is no longer on screen.
 *
 * Ids are minted in event handlers, never during render.
 *
 * `scene` holds the whole rotation to one situation (`tasksFrom`): a learner
 * who came from the handover is asked for the handover's lines, and «next
 * task» cannot leave it. `task` is the line to open on — a guided run hands
 * over the one it is at.
 *
 * WITH NO LINE GIVEN IT OPENS ON A TASK, not on free talk. «Record yourself
 * talking about something» left a newcomer with nothing to say (walk of the
 * live page, 2026-12-17); the first task of the rotation is a line of the
 * course to get across, and «Speak freely» is one tap away.
 */
export function usePlan({ scene, task: first }: { scene?: string | null; task?: string } = {}) {
  const scenes = useScenes();
  const tasks = useMemo(() => tasksFrom(scenes, scene), [scenes, scene]);
  const [taskId, setTaskId] = useState<string>(() => first ?? nextTask(tasks, FREE_TASK_ID).id);
  const [ladder, setLadder] = useState<LadderTag | null>(null);
  const [meaning, setMeaning] = useState<Meaning | null>(null);
  const task = taskById(tasks, taskId);

  const choose = useCallback((id: string) => {
    setTaskId(id);
    setLadder(null);
    setMeaning(null);
  }, []);
  const next = useCallback(() => choose(nextTask(tasks, taskId).id), [choose, tasks, taskId]);
  const free = useCallback(() => choose(FREE_TASK_ID), [choose]);

  /** A new run, at the ladder's first step. Returns the tag so the caller can start the take with its limit. */
  const fresh = useCallback(() => {
    const tag = startLadder(`${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
    setLadder(tag);
    setMeaning(null);
    return tag;
  }, []);

  /** The next, shorter step of the run in progress; null at the top or with no run. */
  const shorter = useCallback(() => {
    const tag = ladder ? nextStep(ladder) : null;
    if (!tag) return null;
    setLadder(tag);
    setMeaning(null);
    return tag;
  }, [ladder]);

  return { task, ladder, meaning, setMeaning, next, free, fresh, shorter };
}

export type Plan = ReturnType<typeof usePlan>;
