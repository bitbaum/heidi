"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useDisplay } from "../course/use-display";
import { optionLabels, promptLine, type PlayItem } from "@/lib/domain/play/questions";
import type { CheckForm } from "@/lib/domain/check/forms";
import { ExerciseWordsProvider, type ExerciseWords } from "../exercises/words";
import { Actions, PRIMARY, QUIET } from "../exercises/actions";
import { CTA } from "../shared/cta";
import { useMeaning } from "../shared/use-meaning";
import { PlayQuestion } from "../play/play-question";

type Marked = { score: number; total: number; correct: boolean[]; answers: number[]; counted: boolean };
type Stage = { kind: "intro" } | { kind: "play"; at: number } | { kind: "sending" } | { kind: "done"; marked: Marked; picks: number[] };

/**
 * One form of a sector's check, sat: ten taps, handed in together, marked on
 * the server (`/api/check/[domain]`). Nothing is said between questions: a
 * check measures, the practice teaches (`practice/mode.ts`, «flow»). At the
 * end, every question with its right answer, and the one next step.
 */
export function CheckRun(props: {
  domain: string;
  form: CheckForm;
  questions: readonly PlayItem[];
  /** The score of the first form, shown beside the second one's. */
  before: { score: number; total: number } | null;
  practiseHref: string;
  words: ExerciseWords;
  t: Dictionary["progressCheck"];
  play: Dictionary["play"];
}) {
  return (
    <ExerciseWordsProvider {...props.words}>
      <Run {...props} />
    </ExerciseWordsProvider>
  );
}

function Run({ domain, form, questions, before, practiseHref, words, t, play }: Parameters<typeof CheckRun>[0]) {
  const { text: read } = useMeaning();
  const display = useDisplay();
  const [stage, setStage] = useState<Stage>({ kind: "intro" });
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const picks = useRef<number[]>([]);
  const total = questions.length;
  const yesNo = { yes: words.t.verifyYes, no: words.t.verifyNo };

  async function handIn() {
    setBusy(true);
    setFailed(false);
    const response = await fetch(`/api/check/${encodeURIComponent(domain)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ form, picks: picks.current }),
    }).catch(() => null);
    setBusy(false);
    if (!response?.ok) return setFailed(true);
    setStage({ kind: "done", marked: (await response.json()) as Marked, picks: [...picks.current] });
  }

  function choose(index: number) {
    if (stage.kind !== "play") return;
    picks.current[stage.at] = index;
    if (stage.at + 1 < total) return setStage({ kind: "play", at: stage.at + 1 });
    setStage({ kind: "sending" });
    void handIn();
  }

  if (stage.kind === "intro") {
    return (
      <div className="flex min-w-0 flex-col gap-4">
        <button
          type="button"
          className={`${PRIMARY} mt-6 self-start`}
          onClick={() => {
            picks.current = [];
            setStage({ kind: "play", at: 0 });
          }}
          data-check-start
        >
          {form === "before" ? t.start : t.startAfter}
        </button>
      </div>
    );
  }

  if (stage.kind === "sending") {
    return (
      <section className="flex min-w-0 flex-col gap-3">
        {failed ? (
          <>
            <p role="alert" className="mb-0 text-sm text-incorrect-ink">
              {t.failed}
            </p>
            <button type="button" onClick={() => void handIn()} disabled={busy} className={`${PRIMARY} self-start`}>
              {play.retry}
            </button>
          </>
        ) : (
          <p className="mb-0 text-base text-fg-secondary">{play.sending}</p>
        )}
      </section>
    );
  }

  if (stage.kind === "play") {
    const item = questions[stage.at]!;
    return (
      <section aria-live="off" className="flex min-w-0 flex-col gap-2" data-check-question={stage.at}>
        <p className="mb-2 font-mono text-caption tabular-nums text-fg-muted">{fill(play.questionOf, { n: String(stage.at + 1), total: String(total) })}</p>
        <PlayQuestion key={stage.at} item={item} onChoose={choose} />
        <Actions>
          <button type="button" onClick={() => choose(-1)} className={QUIET}>
            {words.t.skip}
          </button>
        </Actions>
      </section>
    );
  }

  const { marked, picks: mine } = stage;
  return (
    <div className="mt-6 flex min-w-0 flex-col gap-8" data-check-done>
      <div>
        <p className="mb-1 font-heading text-3xl font-semibold tracking-display text-fg-primary" data-check-score>
          {before
            ? fill(t.after, { before: String(before.score), after: String(marked.score), total: String(marked.total) })
            : fill(t.before, { score: String(marked.score), total: String(marked.total) })}
        </p>
        {!marked.counted && <p className="mb-0 text-base text-fg-secondary">{t.notCounted}</p>}
        <p className="mb-0 mt-2 max-w-measure text-sm text-fg-secondary">{t.team}</p>
      </div>

      <Link href={practiseHref} className={`${CTA} self-start`}>
        {t.practise}
      </Link>

      <section aria-labelledby="check-answers" className="flex min-w-0 flex-col gap-3">
        <h2 id="check-answers" className="mb-0 font-heading text-xl font-semibold text-fg-primary">
          {play.yourAnswers}
        </h2>
        <ol className="flex flex-col gap-3">
          {questions.map((item, i) => {
            const labels = optionLabels(item, yesNo, read);
            const right = marked.correct[i];
            const chose = mine[i] ?? -1;
            return (
              <li key={item.id} className="flex min-w-0 flex-col gap-0.5 border-b border-border-subtle pb-3">
                <span lang={display.tag} dir={display.dir} className="wrap-anywhere text-base text-fg-primary">
                  <span aria-hidden="true" className={right ? "text-correct" : "text-incorrect-ink"}>
                    {right ? "✓ " : "✕ "}
                  </span>
                  {promptLine(item)}
                </span>
                <span className="wrap-anywhere text-sm text-fg-secondary">
                  {fill(play.rightWas, { answer: labels[marked.answers[i]!] ?? "" })}
                  {!right && ` · ${fill(play.youChose, { answer: chose >= 0 ? (labels[chose] ?? "") : play.none })}`}
                </span>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
