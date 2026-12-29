/**
 * A PATH YOU CAN SEE: one mark per lesson, ticked when its test is passed,
 * ringed where the learner is. The path was a sentence and a grey bar
 * («1 of 3 lessons done»), so passing a lesson changed a number; now a tick
 * lands in a row the learner has seen fill up. Shown on Today, on a lesson,
 * and at the moment a lesson is passed.
 *
 * The marks wrap: a path of fourteen lessons is two rows on a phone.
 */
export type PathStep = { id: string; title: string; done: boolean };

export function PathSteps({ steps, current, label, just }: { steps: readonly PathStep[]; /** The lesson the learner is on. */ current?: string; /** What the row is, for a screen reader: «2 of 3 lessons done». */ label: string; /** The lesson passed a moment ago: its tick arrives. */ just?: string }) {
  return (
    <ol aria-label={label} data-path-steps className="m-0 flex list-none flex-wrap items-center gap-x-1 gap-y-2.5 sm:gap-x-1.5 p-1">
      {steps.map((step, index) => {
        const here = step.id === current && !step.done;
        return (
          <li key={step.id} title={step.title} aria-current={here ? "step" : undefined} data-path-step={step.done ? "done" : here ? "here" : "ahead"} className="flex items-center gap-1 sm:gap-1.5">
            <span
              className={`inline-flex size-7 items-center justify-center rounded-full border-2 font-mono text-caption tabular-nums ${
                step.done ? "border-fg-primary bg-fg-primary text-surface-page" : here ? "border-fg-primary font-semibold text-fg-primary ring-2 ring-fg-primary ring-offset-2 ring-offset-surface-page" : "border-border-subtle text-fg-muted"
              } ${step.id === just ? "path-step-lands" : ""}`}
            >
              {step.done ? (
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              ) : (
                <span aria-hidden="true">{index + 1}</span>
              )}
              <span className="sr-only">
                {index + 1}. {step.title}
              </span>
            </span>
            {index < steps.length - 1 && <span aria-hidden="true" className={`h-0.5 w-2 rounded-full sm:w-3 ${step.done ? "bg-fg-primary" : "bg-border-subtle"}`} />}
          </li>
        );
      })}
    </ol>
  );
}
