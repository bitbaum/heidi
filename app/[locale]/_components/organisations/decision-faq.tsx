import Link from "next/link";
import { DATA_BOUNDARY, DECISION_FAQ, SECTOR_PAGE } from "@/lib/config/sectors";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";

/**
 * What a home's director asks before saying yes — price, time, what a manager
 * sees, where the data is, who is behind it, what if it does not help — in
 * one shape, on the hub and on every sector page. The answers are
 * `DECISION_FAQ`, each a fact held elsewhere in the code.
 */
export function DecisionFaq({ locale, lang, impressum }: { locale: Locale; lang: "de" | "en"; impressum: string }) {
  return (
    <div lang={lang}>
      <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{SECTOR_PAGE.decisionTitle[lang]}</h2>
      <dl className="m-0 mt-6 grid grid-cols-safe gap-x-10 gap-y-6 lg:grid-cols-2" data-decision-faq>
        {DECISION_FAQ.map((entry) => (
          <div key={entry.q[lang]} className="min-w-0">
            <dt className="font-heading text-lg font-semibold leading-snug text-fg-primary">{entry.q[lang]}</dt>
            <dd className="m-0 mt-1 text-base leading-relaxed text-fg-secondary">{entry.a[lang]}</dd>
          </div>
        ))}
      </dl>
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
