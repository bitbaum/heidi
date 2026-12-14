"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { MemberRow, TeamCheck } from "@/lib/domain/teams/overview";
import type { Standing } from "@/lib/domain/practice/situation-strength";

type Overview = { focus: string | null; scenes?: string[]; members: MemberRow[]; check?: TeamCheck; hasCheck?: boolean };

/**
 * The organiser's side of a team: pick what the team works on, then see how
 * far the members who chose to share are in each of those situations.
 *
 * Standings only, as `lib/domain/teams/overview.ts` explains — this panel has
 * no way to show which lines or answers, because the server never sends them.
 */
export function TeamPanel({
  groupId,
  locale,
  t,
  domains,
  scenes,
}: {
  groupId: string;
  locale: string;
  t: Dictionary["team"];
  /** `[id, localised title]` for every situation domain. */
  domains: readonly (readonly [string, string])[];
  /** Localised scene titles by id. */
  scenes: Record<string, string>;
}) {
  const [data, setData] = useState<Overview | null>(null);
  const [failed, setFailed] = useState(false);

  const [version, setVersion] = useState(0);

  useEffect(() => {
    let live = true;
    fetch(`/api/groups/${groupId}/team`)
      .then((res) => (res.ok ? (res.json() as Promise<Overview>) : Promise.reject(new Error(String(res.status)))))
      .then((next) => {
        if (!live) return;
        setData(next);
        setFailed(false);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [groupId, version]);

  const choose = async (focus: string) => {
    await fetch(`/api/groups/${groupId}/team`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ focus: focus || null }),
    });
    setVersion((v) => v + 1);
  };

  const label: Record<Standing, string> = { new: t.new, met: t.met, steady: t.steady, sure: t.sure };

  return (
    <div>
      <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{t.lead}</p>
      <label className="mt-4 inline-flex flex-wrap items-center gap-3 text-sm text-fg-secondary">
        {t.focusLabel}
        <select
          value={data?.focus ?? ""}
          onChange={(e) => void choose(e.target.value)}
          className="min-h-11 rounded-control border border-border-strong bg-surface-page px-2 text-base text-fg-primary"
        >
          <option value="">{t.none}</option>
          {domains.map(([id, title]) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
      </label>

      {failed && (
        <p role="alert" className="mt-4 text-sm text-fg-secondary">
          {t.failed}
        </p>
      )}

      {data?.focus && (
        <section aria-labelledby="team-check" className="mt-6 rounded-control border border-border-subtle p-4" data-team-check>
          <h3 id="team-check" className="mb-0 font-heading text-lg font-semibold text-fg-primary">
            {t.checkTitle}
          </h3>
          {data.hasCheck ? (
            <>
              <p className="mb-0 mt-2 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.checkLead}</p>
              <p className="mb-0 mt-2 wrap-anywhere">
                <a href={`/${locale}/check/${data.focus}`} className="text-link underline underline-offset-4 hover:text-accent">
                  {typeof window === "undefined" ? `/${locale}/check/${data.focus}` : `${window.location.origin}/${locale}/check/${data.focus}`}
                </a>
              </p>
              {data.check && <TeamFigures t={t} check={data.check} />}
              <a href={`/${locale}/groups/${groupId}/report`} className="mt-3 inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
                {t.report}
              </a>
            </>
          ) : (
            <p className="mb-0 mt-2 text-sm text-fg-muted">{t.checkNone}</p>
          )}
        </section>
      )}

      {data?.focus && data.members.every((m) => m.state !== "shared") && (
        <p className="mt-6 max-w-measure text-sm leading-relaxed text-fg-muted">{t.overviewEmpty}</p>
      )}

      {data?.focus && data.members.length > 0 && (
        <ul className="mt-6 flex flex-col gap-4">
          {data.members.map((m) => (
            <li key={m.actorId} className="min-w-0 rounded-control border border-border-subtle p-4">
              <p className="font-medium text-fg-primary">{m.displayName}</p>
              {m.state === "private" && <p className="mt-1 text-sm text-fg-muted">{t.private}</p>}
              {m.state === "no-sync" && <p className="mt-1 text-sm text-fg-muted">{t.noSync}</p>}
              {m.state === "shared" && (
                <>
                  <p className="mt-1 font-mono text-caption uppercase tracking-caps text-fg-muted">
                    {fill(t.ready, { n: String(m.ready), total: String(m.scenes.length) })} ·{" "}
                    {fill(t.certificates, { n: String(m.certificates) })}
                  </p>
                  {data.hasCheck && (
                    <p className="mt-1 text-sm text-fg-secondary" data-member-check>
                      {m.check.before === null && m.check.after === null
                        ? t.checkNotYet
                        : fill(t.checkMember, { before: m.check.before === null ? "–" : String(m.check.before), after: m.check.after === null ? "–" : String(m.check.after), total: String(m.check.total ?? "") })}
                    </p>
                  )}
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {m.scenes.map((s) => (
                      <li
                        key={s.scene}
                        className={`rounded-control border px-2 py-1 text-sm ${
                          s.standing === "sure" ? "border-border-strong text-fg-primary" : "border-border-subtle text-fg-secondary"
                        }`}
                      >
                        {scenes[s.scene] ?? s.scene}: {label[s.standing]}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The team's averages, each with its count; none below three people (`teamCheck`). */
export function TeamFigures({ t, check }: { t: Dictionary["team"]; check: TeamCheck }) {
  const total = String(check.total ?? 10);
  const lines = [
    check.before && fill(t.checkBefore, { mean: String(check.before.mean), total, n: String(check.before.n) }),
    check.after && fill(t.checkAfter, { mean: String(check.after.mean), total, n: String(check.after.n) }),
    check.change && fill(t.checkChange, { change: `${check.change.mean > 0 ? "+" : ""}${check.change.mean}`, n: String(check.change.n) }),
  ].filter(Boolean);
  return lines.length === 0 ? (
    <p className="mb-0 mt-3 text-sm text-fg-muted">{t.checkTooFew}</p>
  ) : (
    <ul className="mb-0 mt-3 flex flex-col gap-1 text-sm text-fg-primary">
      {lines.map((line) => (
        <li key={line as string}>{line}</li>
      ))}
    </ul>
  );
}
