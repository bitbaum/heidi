import type { TeamWeek as Week } from "@/lib/domain/orgs/team-week";
import type { OrgWords } from "@/lib/i18n/dictionaries/org-course";
import { fill } from "@/lib/i18n/fill";

/** One goal for everybody together, and who can see what said under it (`lib/domain/orgs/team-week.ts`). */
export function TeamWeek({ week, w }: { week: Week; w: OrgWords["week"] }) {
  const { goal, days } = week;
  const values = { n: String(days ?? 0), goal: String(goal) };
  const reached = days !== null && days >= goal;
  return (
    <section data-team-week={days === null ? "early" : reached ? "reached" : "running"} className="max-w-measure">
      <h2 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{w.title}</h2>
      {days === null ? (
        <p className="m-0 mt-2 text-base text-fg-primary">{fill(w.early, values)}</p>
      ) : (
        <>
          <p className="m-0 mt-2 text-base font-medium text-fg-primary">{fill(w.sum, values)}</p>
          <div role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(days, goal)} aria-label={w.title} className="mt-3 h-2 overflow-hidden rounded-full bg-surface-sunk">
            <span className="block h-full bg-fg-primary" style={{ width: `${Math.min(100, Math.round((days / goal) * 100))}%` }} />
          </div>
          {reached && <p className="m-0 mt-3 text-base text-fg-primary">{w.reached}</p>}
        </>
      )}
      <p className="m-0 mt-3 text-sm text-fg-secondary">{w.who}</p>
    </section>
  );
}
