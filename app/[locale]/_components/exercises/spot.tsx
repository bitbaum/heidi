"use client";

import { useEffect, useState } from "react";
import { useDisplay } from "../course/use-display";
import type { SpotItem } from "@/lib/domain/practice/types";
import { fill } from "@/lib/i18n/fill";
import { bare } from "@/lib/text/words";
import { Verdict, ignoreKey } from "./chrome";
import type { ExerciseViewProps } from "./view";
import { Meaning } from "../shared/meaning";
import { useExerciseWords } from "./words";

const TILE =
  "min-h-11 rounded-control border-2 px-3 py-1.5 font-heading text-xl font-semibold tracking-display transition-[transform,background-color,border-color] active:scale-95";

/**
 * «Find the German word»: a Zurich line with one word of Standard German in
 * it, each word a tile, and one tap on the word that is not Zurich German.
 * The answer then shows the real word and the real line. Keys 1–9 tap the
 * n-th word.
 */
export function SpotView({ item, reveal, onAnswer }: ExerciseViewProps) {
  const display = useDisplay();
  const { t } = useExerciseWords();
  const spot = item as SpotItem;
  const [chose, setChose] = useState<number | null>(null);
  const right = chose === spot.answer;

  function tap(index: number) {
    if (chose !== null) return;
    if (reveal === "later") {
      onAnswer(index === spot.answer ? "right" : "wrong", spot.words[index]);
      return;
    }
    setChose(index);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (ignoreKey(event) || chose !== null) return;
      const n = Number(event.key);
      if (Number.isInteger(n) && n >= 1 && n <= spot.words.length) tap(n - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const tone = (index: number) => {
    if (chose === null) return "border-border-strong bg-surface-card text-dialect hover:bg-surface-raised";
    if (index === spot.answer) return index === chose ? "oc-pop border-correct bg-correct-tint text-fg-primary" : "border-correct bg-surface-page text-fg-primary";
    if (index === chose) return "oc-shake border-incorrect bg-incorrect-tint text-incorrect-ink";
    return "border-border-subtle text-fg-muted";
  };

  return (
    <>
      <div lang={display.tag} dir={display.dir} className="mt-4 flex flex-wrap gap-2">
        {spot.words.map((word, index) => (
          <button
            key={index}
            type="button"
            disabled={chose !== null}
            onClick={() => tap(index)}
            className={`${TILE} ${tone(index)}`}
          >
            {word}
          </button>
        ))}
      </div>

      {chose !== null && (
        <div className="mt-5 space-y-2">
          <p lang={display.bridgeTag} className="text-base leading-relaxed text-fg-secondary">
            {fill(t.spotWhy, { wrong: bare(spot.words[spot.answer]!), right: spot.right })}
          </p>
          <p lang={display.tag} dir={display.dir} className="wrap-anywhere font-heading text-lg font-semibold text-dialect">
            «{spot.line}»
          </p>
          <p lang={display.bridgeTag} className="wrap-anywhere text-base text-fg-secondary">
            <Meaning text={spot.bridge} />
          </p>
        </div>
      )}

      {chose !== null && (
        <Verdict right={right} item={item} onNext={() => onAnswer(right ? "right" : "wrong", spot.words[chose])} />
      )}
    </>
  );
}
