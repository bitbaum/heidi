import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { pageMetadata } from "@/lib/config/seo";
import { brand } from "@/lib/config/brand";
import { CONTACT_EMAIL } from "@/lib/config/site";
import { sectorLocale } from "@/lib/config/sectors";
import { caps } from "@/lib/config/caps";
import { HELP, HELP_CONTACT, HELP_LEAD } from "@/lib/config/help";
import { guestTurns } from "@/lib/domain/chat/guest";
import { OtherLanguage } from "../_components/shared/other-language";
import { BandHeader, Section, Shell } from "../_components/shell/page-shell";

// The two counts are the running server's, so they are read when the page is asked for.
export const dynamic = "force-dynamic";

const LINK = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  return pageMetadata(raw, "help", { title: getDictionary(locale).nav.help, description: HELP_LEAD[sectorLocale(locale)] });
}

/** Help: the questions people have (`lib/config/help.ts`), and the address for the one that is missing. */
export default async function HelpPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const lang = sectorLocale(locale);
  const words = { brand: brand.name, guest: String(guestTurns()), daily: String(caps().freeDaily) };
  const contact = HELP_CONTACT[lang];

  return (
    <Shell>
      <BandHeader title={dict.nav.help} />
      {lang !== locale && <OtherLanguage asked={locale} got={lang} reason="byDesign" t={dict.language} />}

      <div lang={lang}>
        <Section>
          <p className="m-0 max-w-measure text-lead leading-relaxed text-fg-primary">{HELP_LEAD[lang]}</p>
          <dl className="m-0 mt-8 grid grid-cols-safe gap-x-10 gap-y-8 lg:grid-cols-2">
            {HELP.map((entry) => (
              <div key={entry.id} id={entry.id} className="min-w-0 scroll-mt-anchor">
                <dt className="font-heading text-lg font-semibold leading-snug text-fg-primary">{fill(entry.q[lang], words)}</dt>
                <dd className="m-0 mt-1 text-base leading-relaxed text-fg-secondary">
                  {fill(entry.a[lang], words)}
                  {entry.link && (
                    <span className="block">
                      <Link href={href(locale, entry.link.segment)} className={LINK}>
                        {entry.link.words[lang]}
                      </Link>
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title={contact.title}>
          <p className="m-0 max-w-measure text-base leading-relaxed text-fg-secondary">{contact.body}</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>
            {CONTACT_EMAIL}
          </a>
        </Section>
      </div>
    </Shell>
  );
}
