import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { dbConfigured } from "@/lib/db";
import { currentName } from "@/lib/domain/play/who";
import { tutorsEnabled } from "@/lib/domain/exchange/tutors";
import { PageHeader, Shell } from "../../_components/shell/page-shell";
import { dialectName } from "../../_components/stammtisch/exchange/names";
import { Tutors } from "../../_components/stammtisch/exchange/tutors";
import { SignInGate } from "../gate";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.stammtisch.tutors.title, noindex: true });
}

/**
 * Unpaid tutors and «book a table with a tutor». 404 while
 * `HEIDI_TUTORS_ENABLED` is off, which is the default
 * (`lib/domain/exchange/tutors.ts`).
 */
export default async function TutorsPage({ params }: { params: Promise<{ locale: string }> }) {
  if (!tutorsEnabled() || !dbConfigured()) notFound();
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.stammtisch.tutors;
  const signedIn = await currentName();

  return (
    <Shell>
      <PageHeader eyebrow={dict.stammtisch.title} title={t.title} lead={t.lead} />
      <div className="pb-12">
        {signedIn ? <Tutors t={t} locale={locale} dialect={dialectName(dict)} /> : <SignInGate dict={dict} back={href(locale, "stammtisch/tutors")} />}
      </div>
    </Shell>
  );
}
