"use client";

import { useEffect, useState } from "react";
import { useDisplay } from "../course/use-display";
import { sameWords } from "@/lib/domain/practice/kinds/build";
import { permutation, seeded } from "@/lib/domain/practice/random";
import type { AnswerMode } from "@/lib/domain/practice/stats";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { Actions, PRIMARY, SECONDARY } from "./actions";
import { Verdict, ignoreKey } from "./chrome";
import type { ExerciseViewProps } from "./view";
import { useExerciseWords } from "./words";
import { PICKED } from "../shared/picked";

const TILE =
  "min-h-11 rounded-control border-2 px-3 py-1.5 font-heading text-base font-semibold tracking-display transition-[transform,background-color,border-color] active:scale-95";

/**
 * A sentence built from tiles: the words below in a shuffled heap with some
 * that do not belong, tap a word to put it next, tap a placed word to send it
 * back, «Prüfen» marks the order.
 *
 * ONE TILE UI. It was the build kind's own; a typed question answered by
 * tapping (`translate.tsx`, the owner's ask of 2026-12-03) uses the same
 * component rather than a second copy, so the two cannot drift.
 *
 * Marked against the course line: case and the punctuation around words do
 * not count (`sameWords`). Objective, because the tiles can only rebuild the
 * course's own spelling.
 */
export function TileAnswer({
  item,
  words,
  extra,
  answer,
  reveal,
  mode,
  onAnswer,
  onChecked,
}: {
  item: PracticeItem;
  /** The line's words, in order. */
  words: readonly string[];
  /** Words that do not belong. */
  extra: readonly string[];
  /** The line as the course writes it, shown after a wrong order. */
  answer: string;
  reveal: ExerciseViewProps["reveal"];
  /** How the answer is recorded, when it is not the kind's own (`modeOf`). */
  mode?: AnswerMode;
  onAnswer: ExerciseViewProps["onAnswer"];
  /** Told when the order is marked, so a screen can stop offering another way to answer. */
  onChecked?: () => void;
}) {
  const display = useDisplay();
  const { t } = useExerciseWords();
  const [tiles] = useState(() => {
    const all = [...words, ...extra];
    return permutation(all.length, seeded(Math.floor(Math.random() * 2 ** 32))).map((i) => all[i]!);
  });
  const [placed, setPlaced] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);

  const built = placed.map((i) => tiles[i]!);
  const right = sameWords(built, words, display.spelling.locale);
  const full = placed.length >= words.length;

  function check() {
    if (placed.length === 0) return;
    if (reveal === "later") {
      onAnswer(right ? "right" : "wrong", built.join(" "), mode);
      return;
    }
    setChecked(true);
    onChecked?.();
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (ignoreKey(event) || checked) return;
      if (event.key === "Enter" && full) {
        event.preventDefault();
        check();
      }
      if (event.key === "Backspace" && placed.length > 0) {
        event.preventDefault();
        setPlaced((p) => p.slice(0, -1));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div data-tiles>
      {/* The line being built. Its own colour once checked: the whole line is the answer. */}
      <div
        aria-live="polite"
        className={`mt-5 flex min-h-14 flex-wrap items-center gap-2 rounded-control border-2 border-dashed p-2 ${
          checked ? (right ? "oc-pop border-correct bg-correct-tint" : "oc-shake border-incorrect bg-incorrect-tint") : "border-border-strong"
        }`}
      >
        {checked ? (
          /* Once checked it is a sentence again, read as one line — the tiles
             kept their button padding with the border hidden, so «Ich bi zwei
             Jahr sit» floated apart and «da.» fell to a line of its own. A
             word out of place is marked where it stands. */
          <p lang={display.tag} dir={display.dir} className="mb-0 px-1 font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
            {built.map((word, at) => (
              <span key={at}>
                {at > 0 && " "}
                <span className={sameWords([word], [words[at] ?? ""], display.spelling.locale) ? "" : "text-incorrect-ink underline decoration-2 underline-offset-4"}>
                  {word}
                </span>
              </span>
            ))}
          </p>
        ) : (
          placed.map((tileIndex, at) => (
            <button
              key={`${tileIndex}-${at}`}
              type="button"
              lang={display.tag} dir={display.dir}
              onClick={() => setPlaced((p) => p.filter((_, i) => i !== at))}
              className={`${TILE} ${PICKED}`}
            >
              {tiles[tileIndex]}
            </button>
          ))
        )}
      </div>

      {checked && !right && (
        <div className="mt-4">
          <p className="mb-1 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.buildSaid}</p>
          <p lang={display.tag} dir={display.dir} className="font-heading text-xl font-semibold leading-snug tracking-display text-dialect">
            {answer}
          </p>
        </div>
      )}

      {!checked && (
        <ul className="mt-5 flex flex-wrap gap-2">
          {tiles.map((word, index) => {
            const used = placed.includes(index);
            return (
              <li key={`${word}-${index}`}>
                <button
                  type="button"
                  lang={display.tag} dir={display.dir}
                  disabled={used}
                  aria-hidden={used}
                  onClick={() => setPlaced((p) => [...p, index])}
                  className={`${TILE} ${used ? "border-dashed border-border-subtle bg-transparent text-transparent" : "border-border-strong bg-surface-page text-fg-primary hover:bg-surface-raised"}`}
                >
                  {word}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {checked ? (
        <Verdict right={right} item={item} mine={right ? undefined : built.join(" ")} onNext={() => onAnswer(right ? "right" : "wrong", built.join(" "), mode)} />
      ) : (
        <Actions>
          <button type="button" onClick={() => setPlaced([])} disabled={placed.length === 0} className={SECONDARY}>
            {t.buildClear}
          </button>
          <button type="button" onClick={check} disabled={placed.length === 0} className={PRIMARY}>
            {t.buildCheck}
          </button>
        </Actions>
      )}
    </div>
  );
}
