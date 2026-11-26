"use client";

import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useMeaning } from "../shared/use-meaning";
import type { Plan } from "./use-plan";

type T = Dictionary["speaking"];

const CHOICE = "inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary disabled:cursor-not-allowed disabled:border-border-subtle disabled:text-fg-muted";

/**
 * What to say. A task is a MEANING, shown in the language the learner reads
 * — «Sag: …» — and never the sentence to read out (`lib/domain/speaking/
 * tasks.ts`). Free talk is the other choice, and it is the default: nobody is
 * made to take a task.
 */
export function TaskPanel({ t, plan, disabled }: { t: T; plan: Plan; disabled: boolean }) {
  const { task } = plan;
  // The one meaning display: a learner who said their German is not good
  // reads the task in their own language, like every other meaning.
  const { text } = useMeaning();
  return (
    <div className="mt-5">
      {task.kind === "say" && (
        <p className="mb-3 max-w-measure font-heading text-xl leading-snug text-fg-primary wrap-anywhere">{fill(t.taskSay, { meaning: text(task.meaning) })}</p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={plan.next} disabled={disabled} className={CHOICE}>
          {task.kind === "say" ? t.taskNext : t.taskPick}
        </button>
        {task.kind === "say" && (
          <button type="button" onClick={plan.free} disabled={disabled} className={CHOICE}>
            {t.taskFree}
          </button>
        )}
      </div>
    </div>
  );
}
