import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { auth, authEnabled } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { authLabels } from "@/lib/i18n/auth-labels";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { isToken } from "@/lib/domain/orgs/store";
import { PageHeader, Section, Shell } from "../../../_components/shell/page-shell";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.org.claimTitle, noindex: true });
}

const PRIMARY = "inline-flex min-h-11 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90";

/**
 * The admin link the owner sends to an organisation's contact. Only its hash
 * is stored, so the page cannot say which organisation it is before it is
 * used: it says what the link does, and a button uses it. Spent on first use.
 */
export default async function OrgClaim({ params, searchParams }: { params: Promise<{ locale: string; token: string }>; searchParams: Promise<{ r?: string }> }) {
  const { locale: raw, token } = await params;
  const failed = (await searchParams).r === "failed";
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.org;
  const labels = authLabels(locale);
  const here = href(locale, `org/admin/${token}`);
  const usable = dbConfigured() && authEnabled && isToken(token);

  async function claim() {
    "use server";
    const { requireActor } = await import("@/lib/domain/actor");
    const who = await requireActor({ name: "Organizations", toDo: "to run an organization" });
    if (!who.ok) return;
    const { allow, groupWrite } = await import("@/lib/domain/limits");
    if (!(await allow(groupWrite, null, "org-claim", who.actorId)).allowed) return;
    const { orgs } = await import("@/lib/domain/orgs/store");
    const org = await orgs.claimAdmin(token, { actorId: who.actorId, displayName: who.displayName });
    if (!org) redirect(`${here}?r=failed`);
    const { pilotStarted } = await import("@/lib/mail/pilot-events");
    after(() => pilotStarted(orgs, org));
    redirect(href(locale, `org/${org.id}`));
  }

  const session = usable ? await auth() : null;

  return (
    <Shell>
      <PageHeader eyebrow={t.eyebrow} title={t.claimTitle} lead={usable ? t.claimLead : undefined} />
      <Section>
        <div className="max-w-measure">
          {!usable || failed ? (
            <p role="alert" className="text-base text-danger">
              {t.claimFailed}
            </p>
          ) : session?.actorId ? (
            <form action={claim}>
              <button type="submit" className={PRIMARY}>
                {t.claimDo}
              </button>
            </form>
          ) : (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href={`${href(locale, "sign-up")}?next=${encodeURIComponent(here)}`} prefetch={false} className={PRIMARY}>
                {labels.createAccount}
              </Link>
              <Link href={`${href(locale, "sign-in")}?next=${encodeURIComponent(here)}`} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
                {orgWords(locale).join.known}
              </Link>
            </div>
          )}
        </div>
      </Section>
    </Shell>
  );
}
