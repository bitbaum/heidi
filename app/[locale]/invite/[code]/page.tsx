import type { Metadata } from "next";
import Link from "next/link";
import { auth, authEnabled } from "@/lib/auth";
import { signInPath } from "@/lib/auth/paths";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { INVITE_CAP_30, INVITE_CAP_LIFETIME, INVITE_DAYS, invitesEnabled } from "@/lib/pay/invites";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { AcceptInvite } from "../accept-invite";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  // Somebody's own link: its address is written nowhere in the head, and it is not indexed.
  return { ...pageMetadata(raw, null, { title: getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE).inviteFriend.title }), robots: { index: false, follow: false } };
}

/**
 * Where an invitation link lands (`lib/pay/invites.ts`).
 *
 * Signed out: what Heidi is, what the invitation gives, and one button to
 * make a free account, which comes back here. Signed in: one button that
 * accepts it. While the programme is paused (`HEIDI_INVITES_ENABLED`), the
 * page says so and still leads into Heidi, which is free either way.
 */
export default async function InvitePage({ params }: Props) {
  const { locale: raw, code } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const t = getDictionary(locale).inviteFriend;
  const days = String(INVITE_DAYS);
  const session = authEnabled ? await auth() : null;
  const on = invitesEnabled();
  const here = `/${locale}/invite/${encodeURIComponent(code)}`;
  const start = href(locale, "practice");
  const filled = Object.fromEntries(Object.entries(t.outcomes).map(([key, text]) => [key, fill(text, { days })]));

  return (
    <Shell>
      <PageHeader title={t.headline} lead={fill(t.lead, { days })} measure="24ch" />
      <Section>
        <div className="mx-auto flex max-w-[34rem] flex-col gap-5" data-invite={on ? "on" : "paused"}>
          {!on ? (
            <>
              <p role="status" className="m-0 rounded-control border border-border-strong p-4 leading-relaxed text-fg-primary">
                {t.outcomes.paused}
              </p>
              <Link href={start} className="inline-flex min-h-12 w-full items-center justify-center rounded-control bg-action px-5 text-center font-semibold text-on-action hover:opacity-90">
                {t.start}
              </Link>
            </>
          ) : session?.actorId ? (
            <AcceptInvite code={code.slice(0, 40)} words={{ accept: t.accept, busy: t.busy, failed: t.failed, start: t.start, outcomes: filled }} startHref={start} />
          ) : (
            <Link href={signInPath(here)} className="inline-flex min-h-12 w-full items-center justify-center rounded-control bg-action px-5 text-center font-semibold text-on-action hover:opacity-90" data-invite="sign-up">
              {t.signUp}
            </Link>
          )}
          <p className="m-0 text-sm leading-relaxed text-fg-muted">{fill(t.terms, { in30: String(INVITE_CAP_30), lifetime: String(INVITE_CAP_LIFETIME) })}</p>
        </div>
      </Section>
    </Shell>
  );
}
