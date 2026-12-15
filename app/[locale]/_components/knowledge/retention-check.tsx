"use client";

import Link from "next/link";
import { useState } from "react";
import { commitAnswer } from "@/lib/browser/record-answer";
import type { AnswerMode } from "@/lib/domain/practice/stats";
import type { PracticeItem } from "@/lib/domain/practice/types";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { Actions, PRIMARY, QUIET } from "../exercises/actions";
import { Explanation } from "../exercises/explanation";
import { QuestionCard } from "../exercises/question-card";
import { ExerciseWordsProvider, type ExerciseWords } from "../exercises/words";

type Given = { item: PracticeItem; outcome: "right" | "wrong" | "skipped" };

/**
 * The delayed retention check (G04): a few questions on what the learner
 * first met a week ago or more and has not answered since
 * (`lib/domain/mastery/retention.ts`). Asked like a test (the answer is said
 * at the end, nothing is requeued), recorded as a `probe`: into its own
 * series, beside the trend and never in it.
 */
export function RetentionCheck({
  items,
  words,
  t,
  backHref,
}: {
  items: readonly PracticeItem[];
  words: ExerciseWords;
  t: Dictionary["learning"]["retention"];
  backHref: string;
}) {
  const [given, setGiven] = useState<readonly Given[]>([]);
  const at = given.length;
  const item = items[at];

  function record(id: string, outcome: Given["outcome"], chose?: string, ms?: number, mode?: AnswerMode) {
    if (!item || item.id !== id) return;
    commitAnswer({ item, outcome, first: true, kind: "probe", how: { given: chose, ms, ...(mode ? { mode } : {}) } });
    setGiven((g) => [...g, { item, outcome }]);
  }

  if (items.length === 0) {
    return (
      <div className="flex min-w-0 flex-col gap-4" data-retention-empty>
        <p className="mb-0 max-w-measure text-base text-fg-secondary">{t.empty}</p>
        <Link href={backHref} className={`${PRIMARY} inline-flex items-center justify-center self-start`}>
          {t.back}
        </Link>
      </div>
    );
  }

  if (!item) {
    const right = given.filter((g) => g.outcome === "right").length;
    return (
      <div className="flex min-w-0 flex-col gap-6" data-retention-done>
        <div>
          <p className="mb-1 font-heading text-3xl font-semibold tracking-display text-fg-primary">
            {fill(t.done, { right: String(right), total: String(given.length) })}
          </p>
          <p className="mb-0 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.doneNote}</p>
        </div>
        <ExerciseWordsProvider {...words}>
          <ol className="m-0 flex list-none flex-col gap-3 p-0">
            {given.map((g) => (
              <li key={g.item.id} className="min-w-0 border-b border-border-subtle pb-3" data-retention-answer={g.outcome}>
                <Explanation item={g.item} missed={g.outcome !== "right"} compact={g.outcome === "right"} />
              </li>
            ))}
          </ol>
        </ExerciseWordsProvider>
        <Link href={backHref} className={`${PRIMARY} inline-flex items-center justify-center self-start`}>
          {t.back}
        </Link>
      </div>
    );
  }

  return (
    <ExerciseWordsProvider {...words}>
      <section aria-live="off" className="flex min-w-0 flex-col gap-2" data-retention-question={at}>
        <p className="mb-2 font-mono text-caption tabular-nums text-fg-muted">{fill(t.of, { n: String(at + 1), total: String(items.length) })}</p>
        <QuestionCard
          key={item.id}
          item={item}
          reveal="later"
          onAnswer={record}
          onRecall={() => {
            /* A retention check asks only what a test may ask: no cards. */
          }}
        />
        <Actions>
          <button type="button" onClick={() => record(item.id, "skipped")} className={QUIET}>
            {words.t.skip}
          </button>
        </Actions>
      </section>
    </ExerciseWordsProvider>
  );
}
