import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth, authEnabled, signIn } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { afterSignIn } from "@/lib/domain/preferences/language";
import { isToken } from "@/lib/domain/orgs/store";
import { orgStarts } from "@/lib/domain/orgs/start";
import { courseById } from "@/lib/course/registry";
import { courseName } from "@/lib/course/choice";
import { CourseStartLink } from "../../../_components/course/course-row-link";
import { PageHeader, Section, Shell } from "../../../_components/shell/page-shell";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.org.eyebrow, noindex: true });
}

const PRIMARY = "inline-flex min-h-11 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90";
const RESULTS = ["joined", "already", "full", "unknown"] as const;

/**
 * Taking a seat in an organisation (`lib/domain/orgs/store.ts`).
 *
 * The organisation's name and what its admin will see are on the page BEFORE
 * the button: a person decides with that in front of them. Joining is a
 * button, never on arrival, so a link that is previewed or prefetched joins
 * nobody. The result comes back in the address (`?r=`), so a reload shows it
 * and does not join twice.
 */
export default async function OrgJoin({ params, searchParams }: { params: Promise<{ locale: string; token: string }>; searchParams: Promise<{ r?: string; until?: string }> }) {
  const { locale: raw, token } = await params;
  const { r, until } = await searchParams;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.org;
  const here = href(locale, `org/join/${token}`);

  const usable = dbConfigured() && authEnabled && isToken(token);
  const { orgs } = await import("@/lib/domain/orgs/store");
  const org = usable ? await orgs.byJoinToken(token).catch(() => null) : null;

  if (!org) {
    return (
      <Shell>
        <PageHeader eyebrow={t.eyebrow} title={t.unknown} />
      </Shell>
    );
  }

  async function join() {
    "use server";
    const { requireActor } = await import("@/lib/domain/actor");
    const who = await requireActor({ name: "Organisations", toDo: "to join an organisation" });
    if (!who.ok) return;
    const { allow, groupWrite } = await import("@/lib/domain/limits");
    if (!(await allow(groupWrite, null, "org-join", who.actorId)).allowed) return;
    const { orgs: store } = await import("@/lib/domain/orgs/store");
    const done = await store.join(token, { actorId: who.actorId, displayName: who.displayName });
    const until = done.outcome === "joined" && done.until ? `&until=${encodeURIComponent(done.until)}` : "";
    redirect(`${here}?r=${done.outcome}${until}`);
  }

  const session = await auth();
  const result = RESULTS.find((x) => x === r);
  const sector = dict.situations.domains[org.sector as keyof typeof dict.situations.domains]?.title;
  const left = Math.max(0, org.seats - org.taken);
  const starts = orgStarts(org).map((start) => ({ ...start, name: courseName(courseById(start.course)!, locale) }));

  return (
    <Shell>
      <PageHeader eyebrow={sector ?? t.eyebrow} title={fill(t.joinTitle, { org: org.name })} lead={fill(t.joinLead, { days: String(org.passDays) })} />
      <Section>
        <div className="max-w-measure">
          <p className="text-base leading-relaxed text-fg-secondary" data-org-sees>
            {fill(t.joinSees, { org: org.name })}
          </p>
          <p className="mt-3 text-base text-fg-primary" data-org-courses>
            {starts.map((start) => start.name).join(" · ")}
          </p>
          {result === "joined" || result === "already" ? (
            <div role="status" className="mt-6 rounded-control border border-border-strong bg-surface-raised px-4 py-5" data-org-result={result}>
              <p className="mb-0 text-base font-medium text-fg-primary">
                {result === "joined" ? t.joined : t.already}
                {result === "joined" && until && !Number.isNaN(Date.parse(until)) ? ` ${fill(t.until, { date: formatDate(until, locale) })}` : ""}
              </p>
              <div className="mt-4 flex flex-col items-start gap-3">
                {starts.map((start) => (
                  <CourseStartLink key={start.course} course={start.course} href={href(locale, start.path)} className={PRIMARY}>
                    {starts.length > 1 ? start.name : start.check ? t.startCheck : dict.languages.start}
                  </CourseStartLink>
                ))}
              </div>
            </div>
          ) : (
            <>
              {result && (
                <p role="alert" className="mt-6 text-base text-danger" data-org-result={result}>
                  {result === "full" ? t.full : t.unknown}
                </p>
              )}
              <p className="mt-6 text-sm text-fg-muted">{fill(t.seatsLeft, { n: String(left) })}</p>
              {session?.actorId ? (
                <form action={join} className="mt-3">
                  <button type="submit" className={PRIMARY} disabled={left === 0}>
                    {t.joinDo}
                  </button>
                </form>
              ) : (
                <form
                  className="mt-3"
                  action={async () => {
                    "use server";
                    await signIn("orangecat", { redirectTo: afterSignIn(here) });
                  }}
                >
                  <p className="text-base text-fg-secondary">{t.signIn}</p>
                  <button type="submit" className={PRIMARY}>
                    {dict.auth.signInWith}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </Section>
    </Shell>
  );
}
