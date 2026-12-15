"use client";

import { useState } from "react";
import { OptionMark, optionClass } from "../exercises/chrome";

/**
 * «When is this appropriate?» — one question, options to press, then the
 * verdict and the sourced reason (`why`). No score is kept: it is the
 * lesson's check, not a test.
 */
export function AppropriateQuestion({
  ask,
  options,
  answer,
  why,
  labels,
}: {
  ask: string;
  options: readonly string[];
  answer: number;
  why: string;
  labels: { right: string; wrong: string; whyTitle: string; again: string };
}) {
  const [chose, setChose] = useState<number | null>(null);
  return (
    <div data-culture-question className="min-w-0">
      <p className="mb-0 max-w-measure font-heading text-2xl font-semibold leading-snug tracking-display text-fg-primary">{ask}</p>
      <ul className="mt-5 flex list-none flex-col gap-2 p-0">
        {options.map((option, index) => (
          <li key={option}>
            <button type="button" disabled={chose !== null} onClick={() => setChose(index)} className={optionClass(index, chose, answer, true)}>
              <OptionMark index={index} chose={chose} answer={answer} />
              <span>{option}</span>
            </button>
          </li>
        ))}
      </ul>
      {chose !== null && (
        <div role="status" className="oc-verdict mt-6 border-t border-border-subtle pt-5">
          <p className="mb-0 text-base font-semibold text-fg-primary">{chose === answer ? labels.right : labels.wrong}</p>
          <p className="kicker mb-0 mt-4">{labels.whyTitle}</p>
          <p className="mb-0 mt-1 max-w-measure text-base leading-relaxed text-fg-secondary">{why}</p>
          <button type="button" onClick={() => setChose(null)} className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4 hover:text-accent">
            {labels.again}
          </button>
        </div>
      )}
    </div>
  );
}
