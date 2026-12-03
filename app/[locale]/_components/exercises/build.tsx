"use client";

import { useEffect, useState } from "react";
import { DISPLAY } from "@/lib/variety/display";
import type { BuildItem, VerifyItem } from "@/lib/domain/practice/types";
import { fill } from "@/lib/i18n/fill";
import { PROMPT_TEXT, Verdict, ignoreKey } from "./chrome";
import { TileAnswer } from "./tiles";
import type { ExerciseViewProps } from "./view";
import { useExerciseWords } from "./words";
import { shownText } from "@/lib/domain/meaning/meaning";
import { Meaning } from "../shared/meaning";
import { useMeaning } from "../shared/use-meaning";

/**
 * Build the sentence: the meaning in German above, the Zurich words below in
 * a shuffled heap with one that does not belong (`TileAnswer`, `tiles.tsx`).
 */
export function BuildView({ item, reveal, onAnswer }: ExerciseViewProps) {
  const build = item as BuildItem;
  return (
    <>
      <p lang={DISPLAY.bridgeTag} className={`${PROMPT_TEXT} wrap-anywhere text-fg-primary`}>
        <Meaning text={build.prompt} />
      </p>
      <TileAnswer item={item} words={build.words} extra={build.extra} answer={build.answer} reveal={reveal} onAnswer={onAnswer} />
    </>
  );
}

/**
 * "Stimmt das?" — a line that is heard, a meaning beside it, two buttons.
 * One glance, one tap, the verdict at once. Keys: 1 for right, 2 for not.
 */
export function VerifyView({ item, reveal, onAnswer }: ExerciseViewProps) {
  const { t } = useExerciseWords();
  const verify = item as VerifyItem;
  const { show } = useMeaning();
  const [said, setSaid] = useState<boolean | null>(null);
  const right = said !== null && said === verify.correct;

  function answer(yes: boolean) {
    if (said !== null) return;
    if (reveal === "later") {
      onAnswer(yes === verify.correct ? "right" : "wrong", yes ? t.verifyYes : t.verifyNo);
      return;
    }
    setSaid(yes);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (ignoreKey(event) || said !== null) return;
      if (event.key === "1" || event.key === "ArrowLeft") answer(true);
      if (event.key === "2" || event.key === "ArrowRight") answer(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const tone = (yes: boolean) => {
    if (said === null) return "border-border-strong text-fg-primary hover:bg-surface-page";
    if (yes === verify.correct) return yes === said ? "oc-pop border-correct bg-correct-tint text-fg-primary" : "border-correct bg-surface-page text-fg-primary";
    if (yes === said) return "oc-shake border-incorrect bg-incorrect-tint text-incorrect-ink";
    return "border-border-subtle text-fg-muted opacity-60";
  };

  return (
    <>
      <p lang={DISPLAY.tag} className={`${PROMPT_TEXT} wrap-anywhere text-dialect`}>
        «{verify.said}»
      </p>
      <p lang={DISPLAY.bridgeTag} className="mt-3 flex items-baseline gap-2 text-lg leading-snug text-fg-primary">
        <span aria-hidden="true" className="font-heading text-2xl text-fg-muted">
          =
        </span>
        <span className="wrap-anywhere">
          <Meaning text={verify.meaning} />
        </span>
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {[true, false].map((yes) => (
          <button
            key={String(yes)}
            type="button"
            disabled={said !== null}
            onClick={() => answer(yes)}
            className={`flex min-h-14 items-center justify-center gap-1.5 whitespace-nowrap rounded-control border-2 px-2 font-heading text-base font-semibold tracking-display transition-colors active:scale-[0.98] ${tone(yes)}`}
          >
            <span aria-hidden="true">{yes ? "✓" : "✕"}</span>
            {yes ? t.verifyYes : t.verifyNo}
          </button>
        ))}
      </div>

      {said !== null && !verify.correct && (
        <p lang={DISPLAY.bridgeTag} className="mt-4 text-base leading-relaxed text-fg-secondary">
          {fill(t.verifyMeans, { meaning: shownText(show(verify.truth)) })}
        </p>
      )}

      {said !== null && (
        <Verdict
          right={right}
          item={item}
          onNext={() => onAnswer(right ? "right" : "wrong", said ? t.verifyYes : t.verifyNo)}
        />
      )}
    </>
  );
}
