"use client";

import { usable, type Delivery, type Spoken } from "@bitbaum/speechkit";
import type { Dictionary } from "@/lib/i18n";
import type { Note } from "@/lib/domain/speaking/feedback";
import { NOTE_WORDING, type PlainNoteId } from "@/lib/i18n/speaking-notes";

type T = Dictionary["speaking"];

/** Formats a number the way the reader writes it. See `num` in `use-take.ts`. */
export type Num = (n: number) => string;

/**
 * What a take is answered with: the verdict, then everything behind it.
 *
 * With no note at all the figures are the only answer there is, so they stay
 * open — folding the whole reply would leave a take answered by one word.
 */
export function TakeFeedback({ t, notes, figures }: { t: T; notes: string[]; figures: React.ReactNode }) {
  const [verdict, ...rest] = notes;
  if (!verdict && !figures) return null;
  const more = figures || rest.length > 0;

  return (
    <div className="mt-5">
      {verdict && (
        <p role="status" className="max-w-measure text-base leading-relaxed text-fg-primary">
          {verdict}
        </p>
      )}
      {more && (
        <details className="group mt-2" open={!verdict}>
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm text-link underline underline-offset-4 [&::-webkit-details-marker]:hidden">
            <span aria-hidden="true" className="transition-transform group-open:rotate-90">&rsaquo;</span>
            {t.measured}
          </summary>
          {figures}
          {rest.length > 0 && (
            <ul className="mt-4 grid grid-cols-safe gap-2">
              {rest.map((note, i) => (
                <li key={`${i}-${note}`} className="text-sm leading-relaxed text-fg-secondary">
                  {note}
                </li>
              ))}
            </ul>
          )}
        </details>
      )}
    </div>
  );
}

/**
 * The numbers, plainly — and with their denominators.
 *
 * THE RECORDING LENGTH IS FIRST because it is what every other figure here is
 * measured against, and it was the one the screen did not print. A learner who
 * talked for most of a minute and read "spoke for 16 s" had no way to tell a
 * short answer from a microphone that stopped listening; the pair settles it
 * in one glance, and the share below spells it out.
 *
 * The rate figures appear only once there are words to divide by, which is
 * after transcription on the bridge and after typing on the dialect. Absent
 * rather than zero: a `0.0 Silben/Sek.` under a take nobody has written out
 * yet is a measurement of nothing, printed in the same type as the real ones.
 */
export function Measured({ t, num, delivery, spoken }: { t: T; num: Num; delivery: Delivery; spoken: Spoken | null }) {
  if (!usable(delivery)) return null;
  const s = (ms: number) => `${num(Math.round(ms / 100) / 10)} ${t.seconds}`;

  const figures: Array<{ label: string; value: string }> = [
    { label: t.recordedFor, value: s(delivery.totalMs) },
    { label: t.spokeFor, value: s(delivery.speechMs) },
    { label: t.pauseLabel, value: num(delivery.pauseCount) },
    { label: t.longestLabel, value: s(delivery.longestPauseMs) },
    { label: t.runLabel, value: s(delivery.meanRunMs) },
  ];

  if (spoken && spoken.speechRate > 0) {
    figures.push({ label: t.rateLabel, value: num(spoken.speechRate) });
  }
  if (spoken && spoken.wordCount > 0) {
    figures.push({ label: t.wordsLabel, value: num(spoken.wordCount) });
  }

  return (
    <dl className="mt-2 grid grid-cols-2 gap-px overflow-hidden rounded-control border border-border-subtle bg-border-subtle sm:grid-cols-3">
      {figures.map((figure) => (
        <Figure key={figure.label} label={figure.label} value={figure.value} />
      ))}
      {/* The grid shows the border colour through any cell a row is short of,
          so an odd number of figures ends in a grey rectangle that reads as a
          tile whose contents failed to load. The count is genuinely variable —
          five figures before there are words, seven after — so padding is the
          fix rather than choosing a count that happens to divide. */}
      {Array.from({ length: (COLUMNS - (figures.length % COLUMNS)) % COLUMNS }).map((_, i) => (
        <div key={`pad-${i}`} aria-hidden="true" className="hidden bg-surface-page sm:block" />
      ))}
      {figures.length % 2 === 1 && <div aria-hidden="true" className="bg-surface-page sm:hidden" />}
    </dl>
  );
}

/** The widest the figure grid gets. Matches `sm:grid-cols-3` above. */
const COLUMNS = 3;

export function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface-page px-3 py-3">
      <dt className="font-mono text-caption uppercase tracking-caps text-fg-muted">{label}</dt>
      <dd className="mt-1 font-heading text-xl leading-none tracking-display text-fg-primary">{value}</dd>
    </div>
  );
}

/**
 * A note id becomes a sentence in the reader's language.
 *
 * The map lives in `lib/i18n/speaking-notes` rather than here, so a test can
 * assert that every id has wording in all seven languages — a join nobody can
 * assert on is how a feature ends up rendering a blank line in six of them.
 */
export function renderNote(t: T, num: Num, note: Note): string {
  if (note.id === "nothing-flagged") return t.notes.nothingFlagged;
  if (note.id === "foreign-form") {
    const origin = note.origin ?? "";
    const template = note.suggest ? t.foreignForm : t.foreignFormPlain;
    return template
      .replace("{form}", note.form ?? "")
      .replace("{origin}", origin)
      .replace("{suggest}", note.suggest ?? "");
  }
  const wording = t.notes[NOTE_WORDING[note.id as PlainNoteId]];
  return note.value === undefined ? wording : wording.replace("{n}", num(note.value));
}
