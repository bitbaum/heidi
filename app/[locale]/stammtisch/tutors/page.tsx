import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { LEARNER_TERMS, PRIVACY_SECTION_ID, SAFETY_PART, TERMS_IDS, TERMS_SEGMENT, TUTOR_TERMS, legalLang, partAt, said } from "@/lib/config/stammtisch-legal";
import { dbConfigured } from "@/lib/db";
import { currentName } from "@/lib/domain/play/who";
import { tutorsEnabled } from "@/lib/domain/exchange/tutors";
import { PageHeader, Shell } from "../../_components/shell/page-shell";
import { DIALECT_LOCALE, dialectName } from "../../_components/stammtisch/exchange/names";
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
  const lang = legalLang(locale);
  const safety = partAt(TUTOR_TERMS[lang], SAFETY_PART.tutor);

  return (
    <Shell>
      <PageHeader eyebrow={dict.stammtisch.title} title={t.title} lead={t.lead} />
      <div className="pb-12">
        {signedIn ? <Tutors t={t} xt={dict.stammtisch.exchange} micT={dict.chat} locale={locale} dialect={dialectName(dict)} dialectOwn={dialectName(getDictionary(DIALECT_LOCALE))} /> : <SignInGate dict={dict} back={href(locale, "stammtisch/tutors")} />}
        {/* Where a tutor and a learner may meet, in the legal adviser's own
            words (`lib/config/stammtisch-legal.ts`): in the app, or in person
            in a public place only. Then the terms both agree to. */}
        <div className="mt-10 flex max-w-measure flex-col gap-2 text-sm leading-relaxed text-fg-muted" data-tutors-legal>
          <p lang={lang} className="mb-0">
            <strong className="font-medium text-fg-secondary">{safety.heading}</strong> {said(safety.body[0] ?? "")}
          </p>
          <p className="mb-0 flex flex-wrap gap-x-6">
            <Link href={`${href(locale, TERMS_SEGMENT)}#${TERMS_IDS.tutor}`} lang={lang} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
              {TUTOR_TERMS[lang].title}
            </Link>
            <Link href={`${href(locale, TERMS_SEGMENT)}#${TERMS_IDS.learner}`} lang={lang} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
              {LEARNER_TERMS[lang].title}
            </Link>
            <Link href={`${href(locale, "privacy")}#${PRIVACY_SECTION_ID}`} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
              {dict.stammtisch.privacyLink}
            </Link>
          </p>
        </div>
      </div>
    </Shell>
  );
}
