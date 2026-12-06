import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { dbConfigured } from "@/lib/db";
import { currentName } from "@/lib/domain/play/who";
import { exchangeEnabled } from "@/lib/domain/exchange/enabled";
import { tutorsEnabled } from "@/lib/domain/exchange/tutors";
import { PageHeader, Shell } from "../../_components/shell/page-shell";
import { Exchange } from "../../_components/stammtisch/exchange/exchange";
import { dialectName } from "../../_components/stammtisch/exchange/names";
import { SignInGate } from "../gate";

export const dynamic = "force-dynamic";

/** Profiles are people: out of every index, no canonical address to copy. */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.stammtisch.exchange.title, description: dict.stammtisch.exchange.lead, noindex: true });
}

/**
 * Language exchange (`lib/domain/exchange`): adults who opted in find
 * partners by language and write to each other in the app. Next to the
 * Stammtisch, under its gate and its moderation. 404 while
 * `HEIDI_EXCHANGE_ENABLED` is off, which is the default
 * (`lib/domain/exchange/enabled.ts`).
 */
export default async function ExchangePage({ params }: { params: Promise<{ locale: string }> }) {
  if (!exchangeEnabled()) notFound();
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.stammtisch.exchange;
  const signedIn = dbConfigured() ? await currentName() : null;

  return (
    <Shell>
      <PageHeader eyebrow={dict.stammtisch.title} title={t.title} lead={t.lead} />
      <div className="pb-12">
        {!dbConfigured() ? (
          <p className="text-base text-fg-secondary">{dict.stammtisch.unavailable}</p>
        ) : signedIn ? (
          <Exchange t={t} locale={locale} dialect={dialectName(dict)} tutors={tutorsEnabled()} />
        ) : (
          <SignInGate dict={dict} back={href(locale, "stammtisch/exchange")} />
        )}
        <p className="mb-0 mt-10 max-w-measure text-sm leading-relaxed text-fg-muted" data-privacy-pending>
          {t.privacyPending}{" "}
          <Link href={href(locale, "privacy")} className="text-link underline underline-offset-4 hover:text-accent">
            {dict.stammtisch.privacyLink}
          </Link>
        </p>
      </div>
    </Shell>
  );
}
