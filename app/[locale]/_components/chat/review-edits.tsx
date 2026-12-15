"use client";

import { useState } from "react";
import { applyEdits } from "@/lib/domain/chat/review";
import type { Review } from "@/lib/domain/chat/types";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { Copy } from "./copy-button";

const BUTTON =
  "inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary transition-colors hover:bg-fg-primary hover:text-surface-page";
const PRESSED = "bg-fg-primary text-surface-page";

/**
 * «Review my text» (`review.ts`): each edit Heidi proposes to the learner's
 * OWN text, with its reason, to accept or reject one by one, and «why?» to
 * ask about it as an ordinary message. The text with the accepted edits is
 * rebuilt from the original by code (`applyEdits`) and offered to copy.
 * Nothing is sent from here: sending stays the learner's decision.
 */
export function ReviewEdits({ review, t, onMove }: { review: Review; t: Dictionary["chat"]; onMove?: (say: string) => void }) {
  const words = t.tasks.review;
  const [decided, setDecided] = useState<(boolean | null)[]>(() => review.edits.map(() => null));
  if (review.edits.length === 0) return <p className="mt-3 text-sm text-fg-secondary">{words.none}</p>;
  const result = applyEdits(review.original, review.edits, decided.map((d) => d === true));
  const decide = (i: number, value: boolean) => setDecided((all) => all.map((d, j) => (j === i ? (d === value ? null : value) : d)));

  return (
    <section data-review className="mt-3 min-w-0" aria-label={words.title}>
      <h3 className="mb-2 font-mono text-caption uppercase tracking-caps text-fg-muted">{words.title}</h3>
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {review.edits.map((edit, i) => (
          <li key={`${i}:${edit.from}`} data-review-edit className="min-w-0 rounded-control border border-border-subtle p-3">
            <p className="m-0 text-base leading-relaxed text-fg-primary">
              <s className="wrap-anywhere text-fg-muted">{edit.from}</s> <span aria-hidden="true">→</span>{" "}
              <span className="wrap-anywhere font-medium">{edit.to}</span>
            </p>
            {edit.why && <p className="mb-0 mt-1 text-sm text-fg-secondary">{edit.why}</p>}
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" aria-pressed={decided[i] === true} className={`${BUTTON} ${decided[i] === true ? PRESSED : ""}`} onClick={() => decide(i, true)}>
                {words.accept}
              </button>
              <button type="button" aria-pressed={decided[i] === false} className={`${BUTTON} ${decided[i] === false ? PRESSED : ""}`} onClick={() => decide(i, false)}>
                {words.reject}
              </button>
              {onMove && (
                <button type="button" className={BUTTON} onClick={() => onMove(fill(words.why.say, { from: edit.from, to: edit.to }))}>
                  {words.why.label}
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-3 rounded-control border border-border-subtle bg-surface-raised p-3">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <span className="min-w-0 font-mono text-caption uppercase tracking-caps text-fg-muted">{words.result}</span>
          <Copy text={result} t={t} />
        </div>
        <p data-review-result className="mb-0 mt-1 whitespace-pre-wrap wrap-anywhere text-base leading-relaxed text-fg-primary">
          {result}
        </p>
      </div>
      <p className="mb-0 mt-2 text-sm text-fg-secondary">{words.yours}</p>
    </section>
  );
}
