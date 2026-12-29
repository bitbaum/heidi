import Link from "next/link";
import { DATA_BOUNDARY, DECISION_FAQ, SECTOR_PAGE, type OrgLocale } from "@/lib/config/sectors";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { PhoneFold } from "../shell/phone-fold";

/**
 * What a home's director asks before saying yes — price, time, what a manager
 * sees, where the data is, who is behind it, what if it does not help — in
 * one shape, on the hub and on every sector page. The answers are
 * `DECISION_FAQ`, each a fact held elsewhere in the code.
 *
 * On a phone each question is a row that opens; from 48rem all are answered.
 */
export function DecisionFaq({ locale, lang, impressum }: { locale: Locale; lang: OrgLocale; impressum: string }) {
  return (
    <div lang={lang}>
      <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{SECTOR_PAGE.decisionTitle[lang]}</h2>
      <div className="mt-6 grid grid-cols-safe gap-x-10 max-md:divide-y max-md:divide-border-subtle max-md:border-y max-md:border-border-subtle md:gap-y-6 lg:grid-cols-2" data-decision-faq>
        {DECISION_FAQ.map((entry) => (
          <PhoneFold
            key={entry.q[lang]}
            level="h3"
            title={entry.q[lang]}
            className="min-w-0"
            heading={<h3 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{entry.q[lang]}</h3>}
          >
            <p className="m-0 text-base leading-relaxed text-fg-secondary md:mt-1">{entry.a[lang]}</p>
          </PhoneFold>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-x-6">
        <Link href={href(locale, "privacy")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
          {DATA_BOUNDARY.link[lang]}
        </Link>
        <Link href={href(locale, "impressum")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
          {impressum}
        </Link>
      </div>
    </div>
  );
}
