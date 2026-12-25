"use client";

import { useEffect, useState } from "react";
import { useDisplay } from "../course/use-display";
import type { BuildItem, VerifyItem } from "@/lib/domain/practice/types";
import { fill } from "@/lib/i18n/fill";
import { PROMPT_TEXT, Verdict, ignoreKey } from "./chrome";
import { TileAnswer } from "./tiles";
import type { ExerciseViewProps } from "./view";
import { useExerciseWords } from "./words";
import { shownText } from "@/lib/domain/meaning/meaning";
import { bare, differing } from "@/lib/domain/practice/claim";
import { Meaning } from "../shared/meaning";
import { useMeaning } from "../shared/use-meaning";

/**
 * Build the sentence: the meaning in German above, the Zurich words below in
 * a shuffled heap with one that does not belong (`TileAnswer`, `tiles.tsx`).
 */
export function BuildView({ item, reveal, onAnswer }: ExerciseViewProps) {
  const display = useDisplay();
  const build = item as BuildItem;
  return (
    <>
      <p lang={display.bridgeTag} className={`${PROMPT_TEXT} wrap-anywhere text-fg-primary`}>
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
  const display = useDisplay();
  const { t } = useExerciseWords();
  const verify = item as VerifyItem;
  const { show } = useMeaning();
  const [said, setSaid] = useState<boolean | null>(null);
  const [tapped, setTapped] = useState<number | null>(null);
  // FIX IT. A false claim spotted is not yet the line understood: the learner
  // then taps the word of the claim that is wrong, and only then sees the
  // truth. A true/false question teaches when a false one ends with the
  // correct form, not with "false" (Brabec et al. 2021; Uner et al. 2022).
  // The words are those of the meaning as SHOWN, in the learner's language.
  const shownClaim = shownText(show(verify.meaning));
  const wrongWords = verify.correct ? [] : differing(shownClaim, shownText(show(verify.truth)));
  const claimWords = shownClaim.split(/\s+/).filter(Boolean);
  const shownTruth = shownText(show(verify.truth));
  const truthWords = shownTruth.split(/\s+/).filter(Boolean);
  const missing = new Set(verify.correct ? [] : differing(shownTruth, shownClaim));
  const fixing = said === false && !verify.correct && wrongWords.length > 0 && reveal !== "later";
  const fixed = tapped !== null && wrongWords.includes(bare(claimWords[tapped] ?? ""));
  const done = said !== null && (!fixing || tapped !== null);
  const right = said !== null && said === verify.correct && (!fixing || fixed);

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
      <p lang={display.tag} dir={display.dir} className={`${PROMPT_TEXT} wrap-anywhere text-dialect`}>
        «{verify.said}»
      </p>
      <p lang={display.bridgeTag} className="mt-3 flex items-baseline gap-2 text-lg leading-snug text-fg-primary">
        <span aria-hidden="true" className="font-heading text-2xl text-fg-muted">
          =
        </span>
        <span className="wrap-anywhere">
          <Meaning text={verify.meaning} own />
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

      {fixing && (
        <div className="mt-5" data-verify-fix>
          <p className="text-base font-medium text-fg-primary">{t.verifyFix}</p>
          <div lang={display.bridgeTag} className="mt-3 flex flex-wrap gap-2">
            {claimWords.map((word, i) => {
              const wrong = wrongWords.includes(bare(word));
              const tone =
                tapped === null
                  ? "border-border-strong text-fg-primary hover:bg-surface-page"
                  : wrong
                    ? "border-correct bg-correct-tint text-fg-primary"
                    : i === tapped
                      ? "oc-shake border-incorrect bg-incorrect-tint text-incorrect-ink"
                      : "border-border-subtle text-fg-muted";
              return (
                <button
                  key={i}
                  type="button"
                  disabled={tapped !== null}
                  onClick={() => setTapped(i)}
                  className={`inline-flex min-h-11 items-center rounded-control border-2 px-3 text-base transition-colors ${tone}`}
                >
                  {word}
                </button>
              );
            })}
          </div>
          {tapped !== null && fixed && <p className="mb-0 mt-3 text-sm text-fg-secondary">{t.verifyFixRight}</p>}
        </div>
      )}

      {done && !verify.correct && (
        <p lang={display.bridgeTag} className="mt-4 text-base leading-relaxed text-fg-secondary" data-verify-truth>
          {/* The words the claim lacked — a dropped «nicht» most often — in bold. */}
          {fill(t.verifyMeans, { meaning: "\u0000" }).split("\u0000").map((part, i) =>
            i === 0 ? (
              part
            ) : (
              <span key={i}>
                {truthWords.map((word, j) => (
                  <span key={j}>
                    {j > 0 && " "}
                    {missing.has(bare(word)) ? <strong className="font-semibold text-fg-primary">{word}</strong> : word}
                  </span>
                ))}
                {part}
              </span>
            ),
          )}
        </p>
      )}

      {done && (
        <Verdict
          right={right}
          item={item}
          onNext={() => onAnswer(right ? "right" : "wrong", said ? t.verifyYes : t.verifyNo)}
        />
      )}
    </>
  );
}

