import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import Link from "next/link";
import { BUTTON, Frame, PRIMARY } from "./frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/**
 * What is waiting, already prepared; then four numbers that say how it is
 * going (`lib/domain/admin/actions.ts`). The visitor path that used to be
 * here is a table of counts with nothing to press; it moved to Quality.
 */
export default async function Overview({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ welcome?: string; all?: string }> }) {
  const { locale } = await params;
  const query = await searchParams;
  return (
    <Frame locale={locale} current="" lead="">
      {async (who) => {
        const { run } = await import("@/lib/db/run");
        const { prepared, SHOWN, trendWord } = await import("@/lib/domain/admin/actions");
        const { heidiProviders } = await import("@/lib/domain/operator/provide");
        const { weekTrends } = await import("@/lib/domain/operator/trends");
        const { operatorWords } = await import("@/lib/i18n/dictionaries/operator");
        const { isMailConfigured } = await import("@bitbaum/mail-kit");
        const { DISPLAY } = await import("@/lib/variety/display");
        const { SITE_URL } = await import("@/lib/config/site");
        const { fill } = await import("@/lib/i18n/fill");
        const { PITCH } = await import("@/lib/config/pitch");
        const w = operatorWords(locale);
        const first = DISPLAY.reviewInvitations[0];
        const invitation = first ? fill(first.text, { url: `${SITE_URL}/de/situations/review?via=${first.via}`, min: "2" }) : null;
        const [actions, trends] = await Promise.all([
          prepared(heidiProviders({ run, words: w, from: who.name || "Heidi", invitation, mailWorks: isMailConfigured(), admin: who.role === "admin", locale })),
          weekTrends(run, new Date()).catch(() => []),
        ]);
        const shown = query.all === "1" ? actions : actions.slice(0, SHOWN);
        // What is overdue or due within two weeks (`lib/kits/deadlines`): the portal's front page shows it first.
        const due = who.role === "admin" ? await dueNext(run, locale).catch(() => null) : null;
        const base = `/${locale}/manage`;
        return (
          <>
            {query.welcome === "1" && <p className="mb-6 max-w-measure font-medium text-fg-primary" data-manage-welcome>{w.welcome}</p>}
            <h2 className="kicker">{w.prepared}</h2>
            {actions.length === 0 ? (
              <div className="mt-2 max-w-measure" data-manage-todo="none">
                <p className="mb-0 text-fg-secondary">{w.nothing}</p>
                <Link href={`${base}/quality`} prefetch={false} className={`${BUTTON} mt-3`}>{w.nothingAct}</Link>
              </div>
            ) : (
              <ul className="m-0 mt-3 flex max-w-measure list-none flex-col gap-3 p-0" data-manage-todo>
                {shown.map((a) => (
                  <li key={a.id} className={`rounded-control border p-4 ${a.urgency === "now" ? "border-border-strong" : "border-border-subtle"}`} data-action={a.area}>
                    <p className="mb-0 wrap-anywhere font-heading text-lg font-semibold leading-snug text-fg-primary">{a.title}</p>
                    {a.detail && <p className="mb-0 mt-1 text-sm text-fg-secondary">{a.detail}</p>}
                    {a.draft && (
                      <details className="mt-3">
                        <summary className="cursor-pointer text-sm font-medium text-fg-primary underline underline-offset-4">{w.draft}</summary>
                        <p className="mb-0 mt-2 whitespace-pre-wrap wrap-anywhere rounded-control bg-surface-raised p-3 text-sm text-fg-primary">{a.draft.body}</p>
                      </details>
                    )}
                    <Link href={`${base}/${a.act.href}`} prefetch={false} className={`${a.urgency === "now" ? PRIMARY : BUTTON} mt-3`}>
                      {a.act.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {actions.length > shown.length && (
              <p className="mt-3 text-sm">
                <Link href={`${base}?all=1`} prefetch={false} className="text-link underline underline-offset-4">{fill(w.more, { n: String(actions.length) })}</Link>
              </p>
            )}

            {due && due.items.length > 0 && (
              <div className="mt-10 max-w-measure" data-manage-deadlines>
                <h2 className="kicker">{due.w.dueNext}</h2>
                <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {due.items.map((o) => (
                    <li key={`${o.subject}|${o.due}`} className="flex min-w-0 items-baseline justify-between gap-4 py-2">
                      <span className="min-w-0 wrap-anywhere font-medium text-fg-primary">{o.title}</span>
                      <span className={`shrink-0 text-sm ${o.status === "overdue" ? "font-semibold text-danger" : "text-fg-secondary"}`}>
                        {o.status === "overdue" ? `! ${due.w.kit.status.overdue}` : due.w.kit.inDays(o.daysLeft)}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link href={`${base}/money/deadlines`} prefetch={false} className={`${BUTTON} mt-3`}>{due.w.allDeadlines}</Link>
              </div>
            )}

            {trends.length > 0 && (
              <div className="mt-10 max-w-measure" data-manage-trends>
                <h2 className="kicker">{w.sevenDays}</h2>
                <dl className="m-0 mt-3 grid grid-cols-2 gap-x-6 gap-y-5">
                  {trends.map((t) => {
                    const way = trendWord(t);
                    return (
                      <div key={t.key} className="min-w-0">
                        <dd className="m-0 font-heading text-3xl font-semibold leading-none text-fg-primary">
                          {t.now}
                          <span aria-hidden="true" className="ml-1 text-base font-normal text-fg-muted">{way === "up" ? "↑" : way === "down" ? "↓" : ""}</span>
                        </dd>
                        <dt className="mt-1 text-sm leading-snug text-fg-secondary">{w.trends[t.key]}</dt>
                        <p className="mb-0 text-caption text-fg-muted">{fill(w.before, { n: String(t.before) })}</p>
                      </div>
                    );
                  })}
                </dl>
              </div>
            )}

            <div className="mt-10 max-w-measure" data-manage-pitch>
              <h2 className="kicker">{w.pitch.title}</h2>
              <p className="mb-0 mt-2 text-sm text-fg-secondary">{w.pitch.lead}</p>
              <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
                {PITCH.map((item) => (
                  <li key={item.key} className="flex min-w-0 items-baseline justify-between gap-4 border-b border-border-subtle pb-2">
                    <a href={item.url} target="_blank" rel="noreferrer" className="min-w-0 font-medium text-link underline underline-offset-4">
                      {w.pitch.items[item.key]}
                    </a>
                    <span className="shrink-0 text-caption text-fg-muted">{item.shared ? w.pitch.shared : w.pitch.private}</span>
                  </li>
                ))}
                <li className="flex min-w-0 items-baseline justify-between gap-4 pb-2">
                  <Link href={`/${locale}/investors`} prefetch={false} className="min-w-0 font-medium text-link underline underline-offset-4">
                    {w.pitch.page}
                  </Link>
                </li>
              </ul>
            </div>
          </>
        );
      }}
    </Frame>
  );
}

/** Overdue and soon-due deadlines, at most five (`domain/owner/deadlines.ts`). */
async function dueNext(run: import("@/lib/db/run").Run, locale: string) {
  const { heidiDuties, sentLog } = await import("@/lib/domain/owner/deadlines");
  const { calendar, dayOf, needsAction } = await import("@/lib/kits/deadlines/deadlines");
  const { deadlineWords } = await import("@/lib/i18n/dictionaries/portal-deadlines");
  return { items: needsAction(calendar(await heidiDuties(run), await sentLog(run), dayOf(new Date()))).slice(0, 5), w: deadlineWords(locale) };
}
