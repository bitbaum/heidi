import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, authEnabled } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { isToken } from "@/lib/domain/orgs/store";
import { orgStarts } from "@/lib/domain/orgs/start";
import { courseById } from "@/lib/course/registry";
import { courseName } from "@/lib/course/choice";
import { PageHeader, Section, Shell } from "../../../_components/shell/page-shell";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.org.eyebrow, noindex: true });
}

const PRIMARY = "inline-flex min-h-11 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90";
const RESULTS = ["full", "unknown"] as const;

/**
 * Taking a seat in an organisation (`lib/domain/orgs/store.ts`).
 *
 * The organisation's name and what its admin will see are on the page BEFORE
 * the button: a person decides with that in front of them. Joining is a
 * button, never on arrival, so a link that is previewed or prefetched joins
 * nobody. Whoever has a seat, now or already, goes to their course
 * (`me/course/[id]`); only «full» and «unknown» come back here (`?r=`).
 *
 * SIGNING UP, NOT ONE BUTTON TO ANOTHER PRODUCT. The only way in was
 * «Continue with OrangeCat», which nobody on a care team has. It is the
 * sign-up page now, with every way it offers, and back here afterwards.
 */
export default async function OrgJoin({ params, searchParams }: { params: Promise<{ locale: string; token: string }>; searchParams: Promise<{ r?: string }> }) {
  const { locale: raw, token } = await params;
  const { r } = await searchParams;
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
    const who = await requireActor({ name: "Organizations", toDo: "to join an organization" });
    if (!who.ok) return;
    const { allow, groupWrite } = await import("@/lib/domain/limits");
    if (!(await allow(groupWrite, null, "org-join", who.actorId)).allowed) return;
    const { orgs: store } = await import("@/lib/domain/orgs/store");
    const done = await store.join(token, { actorId: who.actorId, displayName: who.displayName });
    // The frame around the page asks which language to learn, unless it knows of the seat.
    revalidatePath("/", "layout");
    redirect(done.outcome === "joined" || done.outcome === "already" ? href(locale, `me/course/${done.org.id}`) : `${here}?r=${done.outcome}`);
  }

  const session = await auth();
  if (session?.actorId && (await orgs.asMember(org.id, session.actorId))) redirect(href(locale, `me/course/${org.id}`));
  const j = orgWords(locale).join;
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
          <p className="mt-1 text-base text-fg-secondary">{j.howLong}</p>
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
            <div className="mt-3" data-org-sign-up>
              <p className="mb-3 text-base text-fg-secondary">{t.signIn}</p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <Link href={`${href(locale, "sign-up")}?next=${encodeURIComponent(here)}`} prefetch={false} className={PRIMARY}>
                  {j.newHere}
                </Link>
                <Link href={`${href(locale, "sign-in")}?next=${encodeURIComponent(here)}`} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
                  {j.known}
                </Link>
              </div>
            </div>
          )}
        </div>
      </Section>
    </Shell>
  );
}
