"use client";

/**
 * One to seven days a week, as a row of numbers: the weekly goal, wherever it
 * is asked (the profile's «Rhythmus» row and the line at the end of a
 * sitting), so the two cannot offer different choices.
 */
export function WeekGoalChoice({
  label,
  chosen,
  dayLabel,
  onChoose,
}: {
  /** What the group is called for a screen reader: the question. */
  label: string;
  /** The goal in force, or null where nothing should read as chosen yet. */
  chosen: number | null;
  /** «3 days a week», for each number's accessible name. */
  dayLabel: (n: number) => string;
  onChoose: (n: number) => void;
}) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-4 gap-2">
      {[1, 2, 3, 4, 5, 6, 7].map((n) => (
        <button
          key={n}
          type="button"
          aria-pressed={chosen === n}
          aria-label={dayLabel(n)}
          onClick={() => onChoose(n)}
          className="choice flex min-h-14 min-w-0 items-center justify-center font-heading text-xl font-semibold tracking-display"
        >
          {n}
        </button>
      ))}
    </div>
  );
}
