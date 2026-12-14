import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { LEARNER_TERMS, PRIVACY_SECTION_ID, TERMS_IDS, TUTOR_TERMS, legalLang } from "@/lib/config/stammtisch-legal";
import { exchangeEnabled } from "@/lib/domain/exchange/enabled";
import { tutorsEnabled } from "@/lib/domain/exchange/tutors";
import { BandHeader, Section, Shell } from "../../_components/shell/page-shell";
import { LegalText } from "../../_components/shared/legal-doc";
import { OtherLanguage } from "../../_components/shared/other-language";

// The two switches are read from the environment when the page is asked for, never when it is built.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const lang = legalLang(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: LEARNER_TERMS[lang].title, noindex: true });
}

/**
 * The terms for language exchange and unpaid tutors, as the legal adviser
 * wrote them (`lib/config/stammtisch-legal.ts`): German for German readers,
 * English for everybody else, and the German version binding.
 *
 * Behind the same two switches as what they are the terms of: 404 while
 * `HEIDI_EXCHANGE_ENABLED` is off, and the tutors' terms only while
 * `HEIDI_TUTORS_ENABLED` is on as well.
 */
export default async function StammtischTermsPage({ params }: { params: Promise<{ locale: string }> }) {
  if (!exchangeEnabled()) notFound();
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const lang = legalLang(locale);
  const learner = LEARNER_TERMS[lang];
  const tutor = tutorsEnabled() ? TUTOR_TERMS[lang] : null;

  return (
    <Shell>
      {/* The title is the text's own, so it is in the text's language. */}
      {/* `legal-headings`: a title like «Heidi-Stammtischbedingungen» is wider than a phone; it breaks at a
          syllable (the language is on the element), never runs off the edge (globals.css). */}
      <div lang={lang} className="legal-headings contents">
        <BandHeader title={learner.title} />
      </div>
      <p className="mb-0 mt-6 font-mono text-caption uppercase tracking-caps text-fg-muted">{dict.privacy.bindingNote}</p>
      <div className="pt-4">
        <OtherLanguage asked={locale} got={lang} reason="byDesign" t={dict.language} />
      </div>

      <Section border="top" id={TERMS_IDS.learner}>
        <LegalText doc={learner} lang={lang} />
      </Section>

      {tutor && (
        <div lang={lang} className="legal-headings">
          <Section border="top" id={TERMS_IDS.tutor} title={tutor.title}>
            <LegalText doc={tutor} lang={lang} />
          </Section>
        </div>
      )}

      <p className="mb-0 border-t border-border-subtle py-10">
        <Link href={`${href(locale, "privacy")}#${PRIVACY_SECTION_ID}`} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
          {dict.stammtisch.privacyLink}
        </Link>
      </p>
    </Shell>
  );
}
