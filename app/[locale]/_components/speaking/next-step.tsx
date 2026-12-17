"use client";

import { useMemo } from "react";
import { measureSpoken, usable } from "@bitbaum/speechkit";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useDisplay } from "../course/use-display";
import { nextAction, type Advice } from "@/lib/domain/speaking/advice";
import { ladderView, type LadderTake } from "@/lib/domain/speaking/ladder";
import { judgeable } from "@/lib/domain/speaking/meaning";
import { useMeaning } from "../shared/use-meaning";
import type { Plan } from "./use-plan";
import type { TakeState } from "./use-take";

type T = Dictionary["speaking"];

function sentence(t: T, advice: Advice, num: (n: number) => string, transcribes: boolean): string {
  switch (advice.id) {
    case "record-longer":
      return t.adviceRecordLonger;
    case "come-closer":
      return t.adviceComeCloser;
    case "move-back":
      return t.adviceMoveBack;
    case "type-what-you-said":
      // Heard by a machine that failed this once: write it down and it can be checked.
      // Never heard by one: that is the variety's fact, and the sentence names it.
      return transcribes ? t.adviceTypeBridge : t.meaningNeedsText;
    case "say-missing":
      return fill(t.adviceSayMissing, { point: advice.point });
    case "say-it-again":
      return t.adviceSayItAgain;
    case "again-shorter":
      return fill(t.adviceAgainShorter, { n: num(advice.seconds) });
    case "same-again":
      return t.adviceSameAgain;
    case "next-task":
      return t.adviceNextTask;
  }
}

/**
 * After a take: whether the meaning got across, ONE next step, and — on a
 * ladder run — the trend. `lib/domain/speaking/advice.ts` picks the step;
 * this draws it, with the one button that takes it.
 *
 * The pause trend is shown from the second delivery on. The rate trend only
 * when every delivery had words, because a rate without words is not a
 * number (`ladder.ts`). No mark, no score.
 */
export function NextStep({ t, take, plan }: { t: T; take: TakeState; plan: Plan }) {
  const display = useDisplay();
  const { recorder, feedback, spokenFeedback, said, takes, num, busy } = take;
  const { task, ladder: tag, meaning } = plan;
  const { text } = useMeaning();
  const delivery = recorder.delivery;

  const view = useMemo(() => {
    if (!tag) return null;
    const run: LadderTake[] = takes.flatMap((stored) =>
      stored.ladder
        ? [{ delivery: stored.delivery, ladder: stored.ladder, spoken: stored.said.trim() ? measureSpoken(stored.delivery, stored.said, display.speechRule, display.fillers) : null }]
        : [],
    );
    return ladderView(run, tag.runId);
  }, [takes, tag, display]);

  if (!delivery || recorder.state !== "done") return null;
  const about = meaning ?? (task.kind === "say" ? judgeable(task.points, said) : "no-task");
  const advice = nextAction({ delivery, notes: feedback ? [...feedback.recording, ...feedback.delivery, ...spokenFeedback] : [], meaning: about, ladder: view });

  return (
    <div className="mt-6 border-t border-border-subtle pt-5">
      {meaning && usable(delivery) && (
        <p role="status" className="mb-3 max-w-measure text-base leading-relaxed text-fg-primary">
          <span className="font-semibold">{meaning.verdict === "yes" ? t.meaningYes : meaning.verdict === "partly" ? t.meaningPartly : t.meaningNo}</span>
          {meaning.missing.length > 0 && <> {fill(t.meaningMissing, { point: text(meaning.missing[0]!) })}</>}
        </p>
      )}
      <p className="mb-0 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.adviceTitle}</p>
      <p className="mt-1 mb-0 max-w-measure text-base leading-relaxed text-fg-primary wrap-anywhere">{sentence(t, advice, num, take.transcribes)}</p>
      {advice.id === "again-shorter" && (
        <button type="button" onClick={take.beginShorter} disabled={busy} className="mt-3 inline-flex min-h-12 items-center rounded-control border border-border-strong px-5 text-base font-semibold text-fg-primary disabled:cursor-not-allowed disabled:border-border-subtle disabled:text-fg-muted">
          {fill(t.ladderAgain, { n: num(advice.seconds) })}
        </button>
      )}
      {advice.id === "next-task" && (
        <button type="button" onClick={plan.next} disabled={busy} className="mt-3 inline-flex min-h-12 items-center rounded-control border border-border-strong px-5 text-base font-semibold text-fg-primary disabled:cursor-not-allowed disabled:border-border-subtle disabled:text-fg-muted">
          {t.taskNext}
        </button>
      )}
      {view && view.pauseTrend && (
        <ul className="mt-4 flex flex-col gap-1 text-sm leading-relaxed text-fg-secondary">
          <li>{t.trendPauses[view.pauseTrend]}</li>
          {view.rateTrend && <li>{t.trendRate[view.rateTrend]}</li>}
        </ul>
      )}
    </div>
  );
}
