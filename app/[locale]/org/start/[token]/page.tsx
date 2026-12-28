import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authEnabled } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { PILOT_WORDS } from "@/lib/config/pilot-words";
import { sectorLocale } from "@/lib/config/sectors";
import { pageMetadata } from "@/lib/config/seo";
import { CONTACT_EMAIL } from "@/lib/config/site";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { CTA } from "../../../_components/shared/cta";
import { PageHeader, Section, Shell } from "../../../_components/shell/page-shell";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; token: string }>; searchParams: Promise<{ r?: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: PILOT_WORDS[sectorLocale(locale)].start.go, noindex: true });
}

/**
 * The link from the confirmation mail (`orgs.startPilot`). Opening the page
 * opens nothing: a hospital's mail filter visits every link before the
 * person does. The button opens the pilot and leads on to claiming it.
 */
export default async function StartPilot({ params, searchParams }: Params) {
  const { locale: raw, token } = await params;
  const { r } = await searchParams;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const lang = sectorLocale(locale);
  const w = PILOT_WORDS[lang].start;
  const { orgs } = await import("@/lib/domain/orgs/store");
  const asked = dbConfigured() && authEnabled ? await orgs.askedWith(token).catch(() => null) : null;

  async function start() {
    "use server";
    const { orgs: store } = await import("@/lib/domain/orgs/store");
    const { SITUATIONS } = await import("@/lib/situations/active");
    const done = await store.startPilot(token, SITUATIONS.map((pack) => pack.id));
    if (done.outcome === "running") redirect(href(locale, `org/${done.orgId}`));
    if (done.outcome !== "open") redirect(`${href(locale, `org/start/${token}`)}?r=${done.outcome}`);
    if (done.first) {
      const { tellOwner } = await import("@/lib/mail/pilot-mail");
      await tellOwner(done.org.name, done.org.id);
    }
    redirect(href(locale, `org/admin/${done.adminToken}`));
  }

  const refused = r === "ask" ? { title: w.ask, body: w.askBody } : !asked || r === "unknown" ? { title: w.unknown, body: w.unknownBody } : null;
  return (
    <Shell>
      <div lang={lang}>
        <PageHeader title={refused ? refused.title : w.title(asked!)} lead={refused ? refused.body : w.lead} />
        <Section>
          {refused ? (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3" data-pilot-start="refused">
              <Link href={`${href(locale, "organisations")}#pilot`} className={CTA}>{w.again}</Link>
              <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">{CONTACT_EMAIL}</a>
            </div>
          ) : (
            <form action={start} data-pilot-start="open">
              <ul className="m-0 mb-6 flex max-w-measure list-disc flex-col gap-2 pl-5 text-base text-fg-secondary">
                {w.facts.map((fact) => <li key={fact}>{fact}</li>)}
              </ul>
              <button type="submit" className={CTA}>{w.go}</button>
            </form>
          )}
        </Section>
      </div>
    </Shell>
  );
}
