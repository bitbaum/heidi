import { CHALLENGE_SIZE } from "@/lib/domain/play/questions";
import { matchLine, type MatchView } from "@/lib/domain/orgs/team-match";
import type { OrgWords } from "@/lib/i18n/dictionaries/org-course";
import { fill } from "@/lib/i18n/fill";

type Words = OrgWords["match"];

/**
 * A team game's board (`lib/domain/orgs/team-match.ts`): each team's average
 * as a number and a bar, best first. A team short of three players shows how
 * many have played and no number. Never a person.
 */
export function TeamMatchBoard({ view, w, number, date }: { view: MatchView; w: Words; number: (x: number) => string; date: (iso: string) => string }) {
  const line = matchLine(view);
  const total = String(CHALLENGE_SIZE);
  return (
    <div data-team-match={view.over ? "over" : "open"}>
      <p className="kicker m-0">{fill(view.over ? w.over : w.open, { date: date(view.match.endsAt) })}</p>
      {line && (
        <p className="m-0 mt-2 font-heading text-lg font-semibold leading-snug text-fg-primary" data-match-line={line.kind}>
          {line.kind === "tie" ? w.tie : line.kind === "alone" ? w.alone : fill(line.kind === "won" ? w.won : w.ahead, { team: line.team })}
        </p>
      )}
      <ol className="m-0 mt-4 flex list-none flex-col gap-3 p-0">
        {view.board.map((row) => (
          <li key={row.orgId} className={`min-w-0 rounded-control border p-4 ${row.mine ? "border-border-strong" : "border-border-subtle"}`} data-match-team={row.mine ? "mine" : "other"}>
            <div className="min-w-0">
              <p className="m-0 min-w-0 wrap-anywhere text-base font-medium text-fg-primary">
                {row.name}
                {row.mine && <span className="ml-2 whitespace-nowrap rounded-control px-2 py-0.5 text-caption font-medium text-fg-secondary ring-1 ring-border-strong">{w.yours}</span>}
              </p>
              {row.mean !== null && (
                <p className="m-0 mt-2 font-heading text-2xl font-semibold leading-none tabular-nums text-fg-primary" data-match-mean>
                  {fill(w.mean, { mean: number(row.mean), total })}
                </p>
              )}
            </div>
            {row.mean !== null && (
              <div role="progressbar" aria-valuemin={0} aria-valuemax={CHALLENGE_SIZE} aria-valuenow={row.mean} aria-label={row.name} className="mt-3 h-2 overflow-hidden rounded-full bg-surface-sunk">
                <span className={`block h-full ${row.rank === 1 ? "bg-fg-primary" : "bg-fg-muted"}`} style={{ width: `${Math.round((row.mean / CHALLENGE_SIZE) * 100)}%` }} />
              </div>
            )}
            <p className="m-0 mt-2 text-sm text-fg-secondary">
              {fill(w.players, { n: String(row.players) })}
              {row.mean === null && ` · ${w.early}`}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

const BUTTON = "inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised";

/**
 * «Play together», on a member's course page and on the lead's: the team's
 * game as it stands with the way in, or the button that starts one, and the
 * live round for when everybody is in one room.
 */
export function TeamPlay({ view, w, number, date, matchHref, liveHref, start }: { view: MatchView | null; w: Words; number: (x: number) => string; date: (iso: string) => string; matchHref: string | null; liveHref: string; start: () => Promise<void> }) {
  const total = String(CHALLENGE_SIZE);
  return (
    <section data-team-play={view ? (view.over ? "over" : "open") : "none"} className="max-w-measure">
      <h2 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{w.section}</h2>
      <div className="mt-4">
        <h3 className="m-0 text-base font-semibold text-fg-primary">{w.title}</h3>
        {view && matchHref ? (
          <div className="mt-3">
            <TeamMatchBoard view={view} w={w} number={number} date={date} />
            {view.mine && <p className="m-0 mt-3 text-base text-fg-primary" data-match-mine>{fill(w.mine, { right: String(view.mine.right), total })}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
              <a href={matchHref} className={BUTTON}>{view.mine || view.over ? w.back : w.play}</a>
              {view.over && (
                <form action={start}>
                  <button type="submit" className={BUTTON} data-match-start>{w.again}</button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <>
            <p className="m-0 mt-2 text-base leading-relaxed text-fg-secondary">{w.lead}</p>
            <form action={start} className="mt-3">
              <button type="submit" className={BUTTON} data-match-start>{w.start}</button>
            </form>
          </>
        )}
      </div>
      <div className="mt-8">
        <h3 className="m-0 text-base font-semibold text-fg-primary">{w.liveTitle}</h3>
        <p className="m-0 mt-2 text-base leading-relaxed text-fg-secondary">{w.liveBody}</p>
        <a href={liveHref} className={`${BUTTON} mt-3`} data-live-start>{w.liveDo}</a>
      </div>
      <p className="m-0 mt-6 text-sm text-fg-secondary">{w.who}</p>
    </section>
  );
}
