import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth, authEnabled, signIn } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { afterSignIn } from "@/lib/domain/preferences/language";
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
  const here = href(locale, `org/admin/${token}`);
  const usable = dbConfigured() && authEnabled && isToken(token);

  async function claim() {
    "use server";
    const { requireActor } = await import("@/lib/domain/actor");
    const who = await requireActor({ name: "Organisations", toDo: "to run an organisation" });
    if (!who.ok) return;
    const { allow, groupWrite } = await import("@/lib/domain/limits");
    if (!(await allow(groupWrite, null, "org-claim", who.actorId)).allowed) return;
    const { orgs } = await import("@/lib/domain/orgs/store");
    const org = await orgs.claimAdmin(token, { actorId: who.actorId, displayName: who.displayName });
    redirect(org ? href(locale, `org/${org.id}`) : `${here}?r=failed`);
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
            <form
              action={async () => {
                "use server";
                await signIn("orangecat", { redirectTo: afterSignIn(here) });
              }}
            >
              <button type="submit" className={PRIMARY}>
                {dict.auth.signInWith}
              </button>
            </form>
          )}
        </div>
      </Section>
    </Shell>
  );
}
