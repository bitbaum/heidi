import type { CSSProperties, ReactNode } from "react";
import type { Occurrence, Status } from "./deadlines.ts";
import { DEADLINE_ENGLISH, type DeadlineWords } from "./words.ts";

export { DEADLINE_ENGLISH, type DeadlineWords };

/**
 * THE DEADLINE CALENDAR as a list by due day: what, to whom, the state with
 * a mark and a word (never colour alone), what happens if it is missed and
 * where that was read. Server-rendered, no client code. Colours are the
 * `--mk-*` custom properties an app maps to its own tokens; without them the
 * text inherits. `actionFor` lets the app put its own control on a row (a
 * "sent on" form); `day` formats a `YYYY-MM-DD` day in the reader's language.
 */

const C = {
  ink: "var(--mk-ink, inherit)",
  ink2: "var(--mk-ink-2, inherit)",
  line: "var(--mk-line, currentColor)",
  good: "var(--mk-good-ink, inherit)",
  bad: "var(--mk-bad-ink, inherit)",
  warn: "var(--mk-warn-ink, inherit)",
};

const MARK: Record<Status, { mark: string; color: string }> = {
  done: { mark: "✓", color: C.good },
  "done-late": { mark: "✓!", color: C.warn },
  overdue: { mark: "!", color: C.bad },
  soon: { mark: "→", color: C.warn },
  later: { mark: "·", color: C.ink2 },
};

const cell: CSSProperties = { textAlign: "left", padding: "10px 12px 10px 0", borderTop: `1px solid ${C.line}`, verticalAlign: "top" };
const head: CSSProperties = { ...cell, fontWeight: 500, fontSize: 12, color: C.ink2, borderTop: 0 };

export function Calendar({ list, words = DEADLINE_ENGLISH, day = (d) => d, actionFor }: { list: readonly Occurrence[]; words?: DeadlineWords; day?: (iso: string) => string; actionFor?: (o: Occurrence) => ReactNode }) {
  if (!list.length) return <p style={{ margin: 0, color: C.ink2 }}>{words.empty}</p>;
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 14, color: C.ink }}>
        <thead>
          <tr>
            <th style={head}>{words.due}</th>
            <th style={head}>{words.what}</th>
            <th style={head}>{words.state}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((o) => {
            const m = MARK[o.status];
            return (
              <tr key={`${o.subject}|${o.due}`} data-deadline={o.status}>
                <td style={{ ...cell, whiteSpace: "nowrap" }}>
                  <span style={{ display: "block", fontWeight: 600 }}>{day(o.due)}</span>
                  <span style={{ display: "block", fontSize: 12, color: C.ink2 }}>{words.inDays(o.daysLeft)}</span>
                </td>
                <td style={{ ...cell, minWidth: 0, overflowWrap: "anywhere" }}>
                  <span style={{ display: "block", fontWeight: 600 }}>{o.title}</span>
                  <span style={{ display: "block", fontSize: 12, color: C.ink2 }}>
                    {words.kinds[o.kind]}
                    {o.to && o.to !== o.title ? ` · ${words.to}: ${o.to}` : ""}
                    {o.periodEnd ? ` · ${words.period(day(o.periodEnd))}` : ""}
                  </span>
                  {o.missed || o.source ? (
                    <details style={{ marginTop: 4, fontSize: 12, color: C.ink2 }}>
                      <summary style={{ cursor: "pointer" }}>{words.ifMissed}</summary>
                      {o.missed ? <p style={{ margin: "4px 0 0" }}>{o.missed}</p> : null}
                      {o.source ? (
                        <p style={{ margin: "4px 0 0" }}>
                          {words.source}:{" "}
                          <a href={o.source} rel="noreferrer" target="_blank" style={{ color: "inherit", textDecoration: "underline" }}>
                            {o.source.replace(/^https?:\/\//, "").slice(0, 60)}
                          </a>
                        </p>
                      ) : null}
                    </details>
                  ) : null}
                </td>
                <td style={cell}>
                  <span style={{ display: "block", fontWeight: 600, color: m.color }}>
                    <span aria-hidden="true">{m.mark} </span>
                    {words.status[o.status]}
                  </span>
                  {o.done ? (
                    <span style={{ display: "block", fontSize: 12, color: C.ink2 }}>
                      {words.doneOn(day(o.done.on))}
                      {o.done.to ? ` · ${o.done.to}` : ""}
                    </span>
                  ) : null}
                  {actionFor ? <div style={{ marginTop: 6 }}>{actionFor(o)}</div> : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
