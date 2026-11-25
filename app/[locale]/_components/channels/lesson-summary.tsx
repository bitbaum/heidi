"use client";

import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { plural } from "@/lib/i18n/plural";
import type { Transcript } from "@/lib/channels/transcript";
import { SECONDARY } from "../exercises/actions";
import { ReplayLine } from "./lesson-question";

type T = Dictionary["channels"]["lesson"];

/**
 * The end of a lesson. NO SCORE: a count with a denominator — four questions
 * about this clip — and the lines to hear again, which is the part that
 * teaches.
 */
export function LessonSummary({
  t,
  locale,
  right,
  total,
  missed,
  lines,
  notes,
  onReplay,
  onAgain,
}: {
  t: T;
  locale: Locale;
  right: number;
  total: number;
  missed: readonly number[];
  lines: Transcript["lines"];
  /** One-line notes about the set: machine-made text, which clip. */
  notes: readonly string[];
  onReplay: (seconds: number) => void;
  onAgain: () => void;
}) {
  return (
    <section aria-labelledby="summary-heading" className="rounded-control border border-border-strong bg-surface-raised p-5 sm:p-6">
      <h2 id="summary-heading" className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">
        {t.summaryTitle}
      </h2>
      <p className="mt-2 mb-0 text-base text-fg-primary">{plural(t.summary, right, locale, { total: String(total) })}</p>
      {missed.length > 0 && (
        <>
          <p className="mt-4 mb-0 text-sm text-fg-secondary">{t.replayMissed}</p>
          <ul className="mt-2 flex flex-col gap-1">
            {missed.map((i) => (
              <li key={i}>
                <ReplayLine line={lines[i]} onReplay={onReplay} label={t.replay} />
              </li>
            ))}
          </ul>
        </>
      )}
      {notes.map((note) => (
        <p key={note} className="mt-4 mb-0 max-w-measure text-sm leading-relaxed text-fg-secondary">
          {note}
        </p>
      ))}
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={onAgain} className={SECONDARY}>
          {t.again}
        </button>
      </div>
    </section>
  );
}
