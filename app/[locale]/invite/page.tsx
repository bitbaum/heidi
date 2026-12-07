import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth, authEnabled } from "@/lib/auth";
import { signInPath } from "@/lib/auth/paths";
import { pageMetadata } from "@/lib/config/seo";
import { SITE_URL } from "@/lib/config/site";
import { getDictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { INVITE_CAP_30, INVITE_CAP_LIFETIME, INVITE_DAYS, invites, invitesEnabled } from "@/lib/pay/invites";
import { ShareLink } from "../_components/play/share-link";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  return { ...pageMetadata(raw, null, { title: getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE).inviteFriend.mine.title }), robots: { index: false, follow: false } };
}

/**
 * A signed-in person's own invitation link, and where it stands: how many
 * friends are on the way, how many were rewarded, how many more are possible
 * in the next thirty days. Paused (`HEIDI_INVITES_ENABLED`): it says so and
 * makes no link.
 */
export default async function MyInvitePage({ params }: Props) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.inviteFriend;
  const session = authEnabled ? await auth() : null;
  if (!session?.actorId) redirect(signInPath(`/${locale}/invite`));
  const days = String(INVITE_DAYS);
  const standing = invitesEnabled() ? await invites.standing(session.actorId).catch(() => null) : null;

  return (
    <Shell>
      <PageHeader title={t.mine.title} lead={fill(t.mine.lead, { days })} measure="24ch" />
      <Section>
        <div className="mx-auto flex max-w-[34rem] flex-col gap-5" data-invite-mine={standing ? "on" : "paused"}>
          {standing ? (
            <>
              <p className="m-0 text-sm font-medium text-fg-secondary">{t.mine.linkLabel}</p>
              <ShareLink url={`${SITE_URL}/${locale}/invite/${standing.code}`} title={t.mine.shareText} t={dict.play} />
              <p role="status" className="m-0 text-base leading-relaxed text-fg-secondary">
                {[fill(t.mine.pending, { n: String(standing.pending) }), fill(t.mine.granted, { n: String(standing.granted) }), standing.left > 0 ? fill(t.mine.left, { n: String(standing.left) }) : t.mine.max].join(" · ")}
              </p>
            </>
          ) : (
            <p role="status" className="m-0 rounded-control border border-border-strong p-4 leading-relaxed text-fg-primary">
              {t.outcomes.paused}
            </p>
          )}
          <p className="m-0 text-sm leading-relaxed text-fg-muted">{fill(t.terms, { in30: String(INVITE_CAP_30), lifetime: String(INVITE_CAP_LIFETIME) })}</p>
        </div>
      </Section>
    </Shell>
  );
}
