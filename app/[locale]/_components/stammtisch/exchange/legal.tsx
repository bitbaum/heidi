import Link from "next/link";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { LEARNER_TERMS, PRIVACY_ADDITIONS, PRIVACY_SECTION_ID, SENSITIVE_PART, TERMS_IDS, TERMS_SEGMENT, legalLang, partAt, said } from "@/lib/config/stammtisch-legal";

/**
 * The legal adviser's text, not the exchange's own: the warning about what
 * not to put in a profile, and the way to the terms and to the privacy
 * section (`lib/config/stammtisch-legal.ts`). Under the opt-in form, and in
 * the profile sheet of the messenger.
 */
export function ExchangeLegal({ locale, privacyLink }: { locale: Locale; privacyLink: string }) {
  const lang = legalLang(locale);
  return (
    <div className="mt-10 flex max-w-measure flex-col gap-2 text-sm leading-relaxed text-fg-muted" data-exchange-legal>
      <p lang={lang} className="mb-0 font-medium text-fg-secondary">
        {said(partAt(PRIVACY_ADDITIONS[lang], SENSITIVE_PART).body[0] ?? "")}
      </p>
      <p className="mb-0 flex flex-wrap gap-x-6">
        <Link href={`${href(locale, TERMS_SEGMENT)}#${TERMS_IDS.learner}`} lang={lang} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
          {LEARNER_TERMS[lang].title}
        </Link>
        <Link href={`${href(locale, "privacy")}#${PRIVACY_SECTION_ID}`} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
          {privacyLink}
        </Link>
      </p>
    </div>
  );
}
