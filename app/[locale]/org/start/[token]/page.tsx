import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { auth, authEnabled, hasAccount, signInProven } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { PILOT_WORDS } from "@/lib/config/pilot-words";
import { orgLocale } from "@/lib/config/sectors";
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
  return pageMetadata(locale, null, { title: PILOT_WORDS[orgLocale(isLocale(locale) ? locale : DEFAULT_LOCALE)].start.go, noindex: true });
}

/**
 * The link from the confirmation mail (`orgs.startPilot`). Opening the page
 * opens nothing: a hospital's mail filter visits every link before the
 * person does. One button opens the pilot and the team's page.
 *
 * AND MAKES THE ACCOUNT. The link came to their address, so the address is
 * proven: it used to send them to the learners' sign-up page to type it
 * again, choose a password and come back. Whoever already has an account
 * signs in to it (`auth.signInProven` never opens one that exists).
 */
export default async function StartPilot({ params, searchParams }: Params) {
  const { locale: raw, token } = await params;
  const { r } = await searchParams;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const lang = orgLocale(locale);
  const w = PILOT_WORDS[lang].start;
  const { orgs } = await import("@/lib/domain/orgs/store");
  const here = href(locale, `org/start/${token}`);
  const asked = dbConfigured() && authEnabled ? await orgs.askedWith(token).catch(() => null) : null;

  async function start() {
    "use server";
    const { orgs: store } = await import("@/lib/domain/orgs/store");
    const { requireActor } = await import("@/lib/domain/actor");
    const signedIn = await requireActor({ name: "Organisations", toDo: "to open the pilot" });
    const proven = signedIn.ok ? null : await store.provenBy(token);
    const who = signedIn.ok ? signedIn : proven && (await signInProven(proven));
    if (!who) redirect(`${href(locale, "sign-in")}?next=${encodeURIComponent(here)}`);
    const { SITUATIONS } = await import("@/lib/situations/active");
    const done = await store.startPilot(token, SITUATIONS.map((pack) => pack.id));
    if (done.outcome === "running") redirect(href(locale, `org/${done.orgId}`));
    if (done.outcome !== "open") redirect(`${here}?r=${done.outcome}`);
    // Whoever pressed runs it: straight to their team's page.
    const org = await store.claimAdmin(done.adminToken, { actorId: who.actorId, displayName: who.displayName });
    if (!org) redirect(`${here}?r=unknown`);
    const { pilotStarted } = await import("@/lib/mail/pilot-events");
    after(() => pilotStarted(store, org));
    redirect(href(locale, `org/${org.id}`));
  }

  const session = asked ? await auth() : null;
  const proven = asked && !session?.actorId ? await orgs.provenBy(token).catch(() => null) : null;
  // One button for whoever is signed in, and for a proven address nobody has an account with yet.
  const newcomer = proven && !(await hasAccount(proven.email).catch(() => true)) ? proven : null;
  const oneButton = Boolean(session?.actorId || newcomer);

  const refused = r === "ask" ? { title: w.ask, body: w.askBody } : !asked || r === "unknown" ? { title: w.unknown, body: w.unknownBody } : null;
  return (
    <Shell>
      <div lang={lang}>
        <PageHeader title={refused ? refused.title : w.title(asked!)} lead={refused ? refused.body : oneButton ? w.lead : undefined} />
        <Section>
          {refused ? (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3" data-pilot-start="refused">
              <Link href={`${href(locale, "organisations")}#pilot`} className={CTA}>{w.again}</Link>
              <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">{CONTACT_EMAIL}</a>
            </div>
          ) : (
            <div data-pilot-start={newcomer ? "new" : session?.actorId ? "open" : "account"}>
              <ul className="m-0 mb-6 flex max-w-measure list-disc flex-col gap-2 pl-5 text-base text-fg-secondary">
                {w.facts.map((fact) => <li key={fact}>{fact}</li>)}
              </ul>
              {oneButton ? (
                <form action={start}>
                  <button type="submit" className={CTA}>{w.go}</button>
                  {newcomer && <p className="mb-0 mt-3 max-w-measure text-sm text-fg-secondary">{w.oneButton(newcomer.email)}</p>}
                </form>
              ) : (
                <>
                  <p className="mb-4 mt-0 max-w-measure text-base text-fg-primary">{w.account}</p>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                    <Link href={`${href(locale, "sign-in")}?next=${encodeURIComponent(here)}`} prefetch={false} className={CTA}>{w.known}</Link>
                  </div>
                </>
              )}
            </div>
          )}
        </Section>
      </div>
    </Shell>
  );
}
