import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/i18n/dates";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { pageMetadata } from "@/lib/config/seo";
import { run } from "@/lib/db/run";
import { requireActor } from "@/lib/domain/actor";
import { checksOf, type CheckScore } from "@/lib/domain/check/store";
import type { CheckForm } from "@/lib/domain/check/forms";
import { secondCheckWaits } from "@/lib/domain/orgs/journey";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { dbConfigured } from "@/lib/db";
import { blind } from "@/lib/domain/play/questions";
import { drillPath } from "@/lib/domain/progress/links";
import { CTA } from "../../_components/shared/cta";
import { PageHeader, Shell } from "../../_components/shell/page-shell";
import { exerciseWords } from "../../_components/exercises/words-of";
import { CheckRun } from "../../_components/check/check-run";
import { ListeningRun } from "../../_components/check/listening-run";
import { listeningStatus, machineMayRead } from "@/lib/domain/check/listening-voices";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; domain: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  // Sent to a team, not a page to find.
  return pageMetadata(raw, null, { title: dict.progressCheck.eyebrow, description: dict.progressCheck.lead, noindex: true });
}

/**
 * A sector's check before and after (`lib/domain/check/forms.ts`). The first
 * visit sits the «before» form, a later one the «after» form, and once both
 * are sat the page shows the two numbers and the way on. The link a team lead
 * sends is this page: `/de/check/care`.
 */
export default async function CheckPage({ params }: Params) {
  const course = await pageCourseData();
  const { locale: raw, domain } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const forms = course.bank.checks.get(domain);
  if (!forms) notFound();
  const dict = await pageDictionary(locale);
  const t = dict.progressCheck;
  const sector = dict.situations.domains[domain as keyof typeof dict.situations.domains]?.title ?? domain;
  const w = orgWords(locale).course;
  const header = <PageHeader eyebrow={t.eyebrow} title={fill(t.title, { sector })} lead={t.lead} />;

  const who = await requireActor({ name: "The check", toDo: "to keep your result" });
  if (!who.ok) {
    return (
      <Shell>
        {header}
        <div className="max-w-2xl pb-12">
          <p className="max-w-measure text-base text-fg-secondary">{t.why}</p>
          {who.status === 401 && (
            <>
              <p className="max-w-measure text-base text-fg-primary">{t.signIn}</p>
              <Link href={`${href(locale, "sign-in")}?next=${encodeURIComponent(href(locale, `check/${domain}`))}`} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
                {t.signInDo}
              </Link>
            </>
          )}
        </div>
      </Shell>
    );
  }

  const all: CheckScore[] = (await checksOf(run, course.course.id, [who.actorId], domain).catch(() => new Map<string, CheckScore[]>())).get(who.actorId) ?? [];
  // The written check's own: a listening score is another measure (`check/store.ts`).
  const mine = all.filter((s) => s.kind === "read");
  const before = mine.find((s) => s.form === "before");
  // The listening check, when this sector has one (`check/listening.ts`): dialect is heard only once real voices exist.
  const listenForms = course.bank.listening.get(domain);
  const listening = listenForms ? await listeningStatus(run, course.course.id, listenForms, machineMayRead(course.pack)).catch(() => null) : null;
  const heard = all.filter((s) => s.kind === "listen");
  const heardNext: CheckForm | null = !heard.some((s) => s.form === "before") ? "before" : !heard.some((s) => s.form === "after") ? "after" : null;
  const after = mine.find((s) => s.form === "after");
  // Sat in an organisation's course, the way on is that course: it says what is next.
  const { orgs } = await import("@/lib/domain/orgs/store");
  const seat = dbConfigured() ? (await orgs.of(who.actorId).catch(() => [])).find((org) => org.role === "member" && org.sector === domain && org.courses.includes(course.course.id)) : undefined;
  const practiseHref = seat ? href(locale, `me/course/${seat.id}`) : drillPath(locale, { key: "module", id: domain });
  const practiseLabel = seat ? w.back : t.practise;
  // Who sees what: an organisation sees whether the check was done, a private team both results. Never the other's promise.
  const privacy = seat ? fill(dict.org.joinSees, { org: seat.name }) : t.team;
  // Not in the minute after the first: only the first sitting counts (`orgs/journey.ts`).
  const opens = before && !after ? secondCheckWaits(before.takenAt) : null;

  return (
    <Shell>
      {header}
      <div className="max-w-2xl pb-12">
        {before && after ? (
          <div className="flex flex-col gap-4" data-check-both>
            <p className="mb-0 font-heading text-3xl font-semibold tracking-display text-fg-primary">
              {fill(t.after, { before: String(before.score), after: String(after.score), total: String(after.total) })}
            </p>
            <p className="mb-0 text-base text-fg-secondary">{t.bothDone}</p>
            <Link href={practiseHref} className="inline-flex min-h-11 items-center self-start text-link underline underline-offset-4 hover:text-accent">
              {practiseLabel}
            </Link>
          </div>
        ) : before && opens ? (
          <div className="flex flex-col items-start gap-4" data-check-early>
            <p className="mb-0 max-w-measure text-base text-fg-primary">{fill(t.before, { score: String(before.score), total: String(before.total) })}.</p>
            <p className="mb-0 max-w-measure text-base text-fg-secondary">{fill(w.waiting, { date: formatDate(opens, locale) })}</p>
            <Link href={practiseHref} className={CTA}>
              {practiseLabel}
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-6 max-w-measure text-base text-fg-secondary">{t.why}</p>
            {before && (
              <p className="max-w-measure text-base text-fg-primary" data-check-before>
                {fill(t.before, { score: String(before.score), total: String(before.total) })}. {fill(t.afterWait, { date: formatDate(before.takenAt, locale) })}
              </p>
            )}
            <CheckRun
              domain={domain}
              form={before ? "after" : "before"}
              questions={(before ? forms.after : forms.before).map(blind)}
              before={before ? { score: before.score, total: before.total } : null}
              practiseHref={practiseHref}
              words={exerciseWords(dict, locale)}
              t={{ ...t, practise: practiseLabel, team: privacy }}
              play={dict.play}
            />
          </>
        )}
        {/* In an organisation's course a check that is not open yet is no step of it. */}
        {listening && (listening.ready || !seat) && (
          <section className="mt-12 border-t border-border-subtle pt-8" data-listen>
            <h2 className="font-heading text-2xl font-semibold tracking-display text-fg-primary">{t.listen.title}</h2>
            {listening.ready && heardNext ? (
              <>
                <p className="max-w-measure text-base text-fg-secondary">{fill(t.listen.lead, { size: String(listening.size) })}</p>
                <ListeningRun domain={domain} form={heardNext} t={t.listen} startLabel={heardNext === "before" ? t.start : t.startAfter} failedText={t.failed} machine={listening.machine} voiceT={dict.voice} />
              </>
            ) : listening.ready ? (
              <p className="max-w-measure text-base text-fg-primary" data-listen-both>
                {fill(t.after, { before: String(heard.find((s) => s.form === "before")!.score), after: String(heard.find((s) => s.form === "after")!.score), total: String(listening.size) })}
              </p>
            ) : (
              // Honest until real voices exist: no machine voice over dialect, no «listening check» that is read.
              <p className="max-w-measure text-base text-fg-secondary" data-listen-not-yet>
                {fill(t.listen.notYet, { recorded: String(listening.recorded), needed: String(listening.needed) })}
              </p>
            )}
          </section>
        )}
        <p className="mb-0 mt-10 max-w-measure text-sm leading-relaxed text-fg-muted">{privacy}</p>
      </div>
    </Shell>
  );
}
