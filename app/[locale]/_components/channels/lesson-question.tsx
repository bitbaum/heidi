"use client";

import type { Dictionary } from "@/lib/i18n";
import type { Question } from "@/lib/channels/questions";
import type { Transcript } from "@/lib/channels/transcript";
import { OptionMark, optionClass } from "../exercises/chrome";

type T = Dictionary["channels"]["lesson"];

/** A titled step of the lesson: first listen, second listen. */
export function Stage({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section>
      <p className="mb-0 font-mono text-caption uppercase tracking-caps text-fg-muted">{title}</p>
      <p className="mt-1 mb-0 max-w-measure text-sm leading-relaxed text-fg-secondary">{hint}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/**
 * One question. Once answered it says whether that is what was said and
 * shows «Hier gesagt» — the lines the question was written from, each a
 * button that plays that moment. A wrong answer is answered with the audio,
 * not with "no".
 */
export function QuestionBlock({
  q,
  number,
  chosen,
  onPick,
  t,
  lines,
  onReplay,
}: {
  q: Question;
  number?: number;
  chosen: number | null;
  onPick: (option: number) => void;
  t: T;
  lines: Transcript["lines"];
  onReplay: (seconds: number) => void;
}) {
  return (
    <div className="rounded-control border border-border-strong bg-surface-raised p-5 sm:p-6">
      <p className="mb-0 font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
        {number !== undefined && <span className="mr-2 font-mono text-caption font-normal text-fg-muted">{number}</span>}
        {q.prompt}
      </p>
      <ul className="mt-4 flex flex-col gap-2">
        {q.options.map((option, i) => (
          <li key={option}>
            <button type="button" disabled={chosen !== null} onClick={() => onPick(i)} className={optionClass(i, chosen, q.answer, true)}>
              {/* The tick or the cross, as in a drill: not the outline's colour alone. */}
              <OptionMark index={i} chose={chosen} answer={q.answer} />
              {option}
            </button>
          </li>
        ))}
      </ul>
      {chosen !== null && (
        <div className="mt-4 border-t border-border-subtle pt-4">
          <p role="status" className={`mb-0 text-base font-semibold ${chosen === q.answer ? "text-ok" : "text-fg-primary"}`}>
            {chosen === q.answer ? t.right : t.wrong}
          </p>
          {q.evidence.length > 0 && (
            <>
              <p className="mt-2 mb-0 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.saidHere}</p>
              <ul className="mt-1 flex flex-col gap-1">
                {q.evidence.map((i) => (
                  <li key={i}>
                    <ReplayLine line={lines[i]} onReplay={onReplay} label={t.replay} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/** A line of the transcript as a button that plays it. */
export function ReplayLine({ line, onReplay, label }: { line: Transcript["lines"][number] | undefined; onReplay: (seconds: number) => void; label: string }) {
  if (!line) return null;
  return (
    <button type="button" onClick={() => onReplay(line.start)} aria-label={`${label}: ${line.text}`} className="flex min-h-11 w-full items-start gap-3 rounded-control px-2 py-1 text-left transition-colors hover:bg-surface-page">
      <span aria-hidden="true" className="mt-1 shrink-0 text-fg-muted">
        ▶
      </span>
      <span className="min-w-0 text-base leading-relaxed text-fg-primary wrap-anywhere">{line.text}</span>
    </button>
  );
}
