"use client";

import { useEffect, useState } from "react";
import { count } from "@/lib/browser/count";
import type { Dictionary } from "@/lib/i18n";
import { dealt, rebuilt, tilesOf } from "@/lib/domain/chat/build-own";
import { useDisplay } from "../course/use-display";

const TILE =
  "min-h-11 rounded-control border-2 border-border-strong bg-surface-page px-3 py-1.5 font-heading text-base font-semibold tracking-display text-fg-primary transition-transform active:scale-95";

/**
 * The learner's own sentence, taken apart for them to put back together
 * (`lib/domain/chat/build-own.ts` for why). Drawn IN PLACE OF the line, which
 * is the point: with the answer still printed above it, there is nothing to
 * recall.
 *
 * Tap a word to place it, tap a placed word to take it back. Nothing is
 * typed. Right or not, the line comes back at the end, and it can be dealt
 * again.
 */
export function BuildOwn({ line, t, onClose }: { line: string; t: Dictionary["chat"]; onClose: () => void }) {
  const display = useDisplay();
  const words = tilesOf(line);
  const [order, setOrder] = useState(() => dealt(words.length, Math.random));
  const [placed, setPlaced] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);

  // Opened, once: an anonymous total of how often a sentence is taken apart.
  useEffect(() => count("own:open"), []);

  const answer = placed.map((i) => words[i]!);
  const right = rebuilt(answer, line);
  const full = placed.length === words.length;

  function again() {
    setOrder(dealt(words.length, Math.random));
    setPlaced([]);
    setChecked(false);
  }

  return (
    <div data-build-own className="mt-2">
      <p className="mb-2 text-sm text-fg-secondary">{t.buildHint}</p>

      {/* What has been placed: the sentence so far, each word a way back. */}
      <div lang={display.tag} className="flex min-h-12 flex-wrap items-center gap-2 border-b border-border-strong pb-2">
        {placed.map((i, at) => (
          <button
            key={`${i}:${at}`}
            type="button"
            disabled={checked}
            onClick={() => setPlaced((p) => p.filter((_, k) => k !== at))}
            className={`${TILE} text-dialect`}
          >
            {words[i]}
          </button>
        ))}
      </div>

      {!checked && (
        <div lang={display.tag} className="mt-3 flex flex-wrap gap-2">
          {order
            .filter((i) => !placed.includes(i))
            .map((i) => (
              <button key={i} type="button" onClick={() => setPlaced((p) => [...p, i])} className={TILE}>
                {words[i]}
              </button>
            ))}
        </div>
      )}

      {checked && (
        <div role="status" className="mt-3">
          <p className={`mb-1 text-sm font-semibold ${right ? "text-ok" : "text-fg-primary"}`}>{right ? t.buildRight : t.buildWrong}</p>
          {!right && (
            <p lang={display.tag} className="mb-0 text-lg leading-relaxed text-dialect">
              {line}
            </p>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {!checked ? (
          <button
            type="button"
            disabled={!full}
            onClick={() => {
              setChecked(true);
              count(right ? "own:right" : "own:wrong");
            }}
            className="inline-flex min-h-11 items-center rounded-control bg-fg-primary px-4 text-sm font-medium text-surface-page disabled:opacity-40"
          >
            {t.buildCheck}
          </button>
        ) : (
          <button type="button" onClick={again} className="inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary">
            {t.buildAgain}
          </button>
        )}
        <button type="button" onClick={onClose} className="inline-flex min-h-11 items-center px-3 text-sm text-fg-secondary underline underline-offset-4">
          {t.buildClose}
        </button>
      </div>
    </div>
  );
}
