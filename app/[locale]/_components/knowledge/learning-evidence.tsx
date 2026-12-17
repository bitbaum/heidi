"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { evidenceStore } from "@/lib/browser/practice-stores";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { NO_EVIDENCE } from "@/lib/domain/mastery/evidence";
import { independenceOf } from "@/lib/domain/mastery/independence";
import { overdue } from "@/lib/domain/mastery/mastery";
import { dateOf, practiseSkill, trendsOf } from "@/lib/domain/mastery/trend";
import { restedSubjects, retentionsOf } from "@/lib/domain/mastery/retention";
import { scopeQuery, subjectsScope } from "@/lib/domain/practice/scope";
import { href } from "@/lib/i18n/routes";
import type { Dictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { SessionLink } from "../session/links";
import { useMemoryView, useStatsView } from "../sync/sync-stores";

const LINK = "inline-flex min-h-11 items-center text-base font-medium text-fg-primary underline decoration-border-strong underline-offset-4 hover:decoration-2";

/**
 * Two things the rest of «Was du kannst» does not say (L08, G04):
 *
 * 1. «ON YOUR OWN n OF m», beside all answers, and why a review is
 *    recommended. A choice or a tile is an answer, not something done alone;
 *    the two counts stand apart so a page of right taps never reads as «can».
 * 2. CHANGE OVER TIME per skill and level: first tries on questions new to
 *    the learner, without help, session by session with each sample size.
 *    A rate only when two sessions are large enough and far enough apart
 *    (`trend.ts`); otherwise the results as recorded.
 * 3. WHAT STAYED, beside the trend and apart from it: the delayed retention
 *    check (`retention.ts`) on what rested a week or more, with each sample
 *    size, and a rate only from enough answers.
 *
 * This browser's record only: the evidence does not travel with the account.
 */
export function LearningEvidence({
  t,
  skills,
  tiers,
  locale,
}: {
  t: Dictionary["learning"];
  skills: Dictionary["progressBy"]["skills"];
  tiers: Dictionary["mastery"]["tiers"];
  locale: Locale;
}) {
  const ready = useStorageReady();
  const evidence = useBrowserStore(evidenceStore) ?? NO_EVIDENCE;
  const memory = useMemoryView();
  const stats = useStatsView();
  const [now] = useState(() => new Date());
  const view = useMemo(() => {
    const ids = Object.keys(memory);
    return {
      own: independenceOf(evidence, now, overdue(memory, ids, now.getTime())),
      trends: trendsOf(evidence),
      retained: retentionsOf(evidence),
      rested: restedSubjects(stats, now),
    };
  }, [evidence, memory, stats, now]);

  if (!ready) return <div className="min-h-48" aria-hidden="true" />;
  const { own, trends, retained, rested } = view;
  const rt = t.retention;
  const a = t.alone;
  const tr = t.trend;
  const day = (n: number) => formatDate(dateOf(n).toISOString(), locale, "short");
  // Before the first answer this was three headings, three explanations and
  // three «nothing yet» lines. One line says what will be here.
  if (!own.all && trends.length === 0 && retained.length === 0 && rested.length === 0) {
    return <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary" data-learning-none>{t.evidenceNone}</p>;
  }

  return (
    <div className="flex min-w-0 flex-col gap-12">
      <section aria-labelledby="on-your-own" className="min-w-0" data-learning-alone>
        <h2 id="on-your-own" className="kicker mb-3 font-normal">
          {a.title}
        </h2>
        <p className="mb-3 max-w-measure text-sm leading-relaxed text-fg-secondary">{a.lead}</p>
        {own.all ? (
          <ul className="m-0 flex list-none flex-col gap-1 p-0 text-base text-fg-primary">
            <li data-row="all">{fill(a.all, { right: String(own.all.right), asked: String(own.all.asked) })}</li>
            <li data-row="alone">{own.alone ? fill(a.alone, { right: String(own.alone.right), asked: String(own.alone.asked) }) : a.aloneNone}</li>
          </ul>
        ) : (
          <p className="mb-0 max-w-measure text-base text-fg-secondary">{a.none}</p>
        )}
        {own.review.length > 0 && (
          <div className="mt-4 min-w-0">
            <h3 className="mb-1 text-sm font-normal text-fg-secondary">{a.whyTitle}</h3>
            <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-base text-fg-primary" data-review-reasons>
              {own.review.map((reason) => (
                <li key={reason} data-reason={reason}>
                  {a.why[reason]}
                </li>
              ))}
            </ul>
            <p className="mb-0 mt-2">
              <SessionLink locale={locale} scope={{ kind: "all" }} mode={own.review.includes("supported") ? "write" : undefined} className={LINK}>
                {own.review.includes("supported") ? a.practiseAlone : a.practise} <span aria-hidden="true">→</span>
              </SessionLink>
            </p>
          </div>
        )}
      </section>

      <section aria-labelledby="over-time" className="min-w-0" data-learning-trend>
        <h2 id="over-time" className="kicker mb-3 font-normal">
          {tr.title}
        </h2>
        <p className="mb-3 max-w-measure text-sm leading-relaxed text-fg-secondary">{tr.lead}</p>
        {trends.length === 0 ? (
          <p className="mb-0 max-w-measure text-base text-fg-secondary">{tr.none}</p>
        ) : (
          <ul className="divide-y divide-border-subtle border-y border-border-subtle">
            {trends.map((trend) => {
              const go = practiseSkill(trend.skill);
              const c = trend.change;
              return (
                <li key={`${trend.skill}:${trend.tier}`} className="min-w-0 py-3" data-trend={`${trend.skill}:${trend.tier}`}>
                  <p className="mb-0 text-base font-medium text-fg-primary">{fill(tr.series, { skill: skills[trend.skill], level: tiers[trend.tier] })}</p>
                  <p className="mb-0 mt-1 max-w-measure text-base text-fg-secondary" data-trend-change={c ? "rate" : "thin"}>
                    {c
                      ? fill(tr.change, {
                          from: `${c.from.right}/${c.from.asked}`,
                          to: `${c.to.right}/${c.to.asked}`,
                          start: day(c.from.day),
                          end: day(c.to.day),
                        })
                      : fill(tr.thin, { right: String(trend.total.right), asked: String(trend.total.asked) })}
                  </p>
                  {/* One session is the line above again: a fold that opens on it is a tap for nothing. */}
                  {trend.sessions.length > 1 && (
                    <details className="mt-1 min-w-0">
                      <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-fg-secondary">{fill(tr.sessions, { n: String(trend.sessions.length) })}</summary>
                      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm tabular-nums text-fg-secondary">
                        {trend.sessions.map((s) => (
                          <li key={s.day}>{fill(tr.session, { date: day(s.day), right: String(s.right), asked: String(s.asked) })}</li>
                        ))}
                      </ul>
                    </details>
                  )}
                  <SessionLink locale={locale} scope={go.scope} mode={go.mode} className={LINK}>
                    {tr.practise} <span aria-hidden="true">→</span>
                  </SessionLink>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="what-stayed" className="min-w-0" data-learning-retention>
        <h2 id="what-stayed" className="kicker mb-3 font-normal">
          {rt.title}
        </h2>
        <p className="mb-3 max-w-measure text-sm leading-relaxed text-fg-secondary">{rt.lead}</p>
        {retained.length > 0 && (
          <ul className="mb-4 divide-y divide-border-subtle border-y border-border-subtle">
            {retained.map((r) => (
              <li key={`${r.skill}:${r.tier}`} className="min-w-0 py-3" data-retention={`${r.skill}:${r.tier}`}>
                <p className="mb-0 text-base font-medium text-fg-primary">{fill(tr.series, { skill: skills[r.skill], level: tiers[r.tier] })}</p>
                <p className="mb-0 mt-1 max-w-measure text-base text-fg-secondary" data-retention-rate={r.rate ? "rate" : "thin"}>
                  {r.rate
                    ? fill(rt.rate, { right: String(r.rate.right), asked: String(r.rate.asked) })
                    : fill(rt.thin, { right: String(r.total.right), asked: String(r.total.asked) })}
                </p>
                <details className="mt-1 min-w-0">
                  <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-fg-secondary">{fill(tr.sessions, { n: String(r.sessions.length) })}</summary>
                  <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm tabular-nums text-fg-secondary">
                    {r.sessions.map((s) => (
                      <li key={s.day}>{fill(tr.session, { date: day(s.day), right: String(s.right), asked: String(s.asked) })}</li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        )}
        {rested.length > 0 ? (
          <Link href={`${href(locale, "progress")}/check${scopeQuery(subjectsScope(rested))}`} prefetch={false} className={LINK} data-retention-start>
            {rt.start} <span aria-hidden="true">→</span>
          </Link>
        ) : (
          retained.length === 0 && <p className="mb-0 max-w-measure text-base text-fg-secondary">{rt.none}</p>
        )}
      </section>
    </div>
  );
}
