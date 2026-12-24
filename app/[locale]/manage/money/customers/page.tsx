import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/config/seo";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import { Frame } from "../../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/**
 * Revenue identity (`@bitbaum/adminkit/metrics, identity.ts`, `identity-report.ts`):
 * how many customers paid, counted once across payment methods, and what a
 * count per method would have shown as churn. Read when the page opens.
 * Admins only (`Frame`).
 */
export default async function Customers({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  return (
    <Frame locale={locale} sub current="money" lead="">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { heidiFacts } = await import("@/lib/domain/owner/metrics-source");
        const { identityReport } = await import("@bitbaum/adminkit/metrics");
        const { formatValue } = await import("@bitbaum/adminkit/metrics");
        const { identityWords } = await import("@/lib/i18n/dictionaries/portal-identity");
        const w = identityWords(locale);
        const tag = LOCALE_TAGS[locale];
        const now = new Date();
        const facts = await heidiFacts(run, now).catch(() => null);
        if (!facts) return <p role="status" className="text-sm text-fg-secondary">{operatorWords(locale).money.unreadable}</p>;
        const r = identityReport(facts, now, 12);
        const chf = (minor: number) => formatValue(minor, "money", facts.currency, tag);
        const fake = r.perPayer.churned - r.perCustomer.churned;
        return (
          <div lang={tag} className="grid max-w-measure gap-8">
            <p className="m-0 max-md:hidden">
              <Link href={`/${locale}/manage/money`} prefetch={false} className="text-sm text-link underline underline-offset-4">
                ← {operatorWords(locale).screens.money}
              </Link>
            </p>
            <header>
              <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
              <p className="mb-0 mt-2 leading-relaxed text-fg-secondary">{w.lead}</p>
            </header>
            {r.customers === 0 ? (
              <p className="m-0 text-fg-secondary">{w.none}</p>
            ) : (
              <>
                <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-3" data-identity>
                  {[
                    [w.customers(r.months), r.customers],
                    [w.payers, r.payers],
                    [w.multi, r.multiMethod],
                  ].map(([label, value]) => (
                    <div key={String(label)} className="min-w-0">
                      <dd className="m-0 font-heading text-3xl font-semibold text-fg-primary">{value}</dd>
                      <dt className="mt-1 text-sm text-fg-secondary">{label}</dt>
                    </div>
                  ))}
                </dl>
                <section aria-labelledby="by-method">
                  <h3 id="by-method" className="m-0 text-base font-semibold text-fg-primary">{w.byMethod}</h3>
                  <table className="mt-2 w-full text-left text-sm">
                    <thead className="text-fg-secondary">
                      <tr>
                        <th className="py-1 font-normal">{w.method}</th>
                        <th className="py-1 text-right font-normal">{w.customers(r.months)}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {r.byMethod.map((m) => (
                        <tr key={m.method} className="border-t border-border-subtle">
                          <td className="py-1 font-mono">{m.method}</td>
                          <td className="py-1 text-right font-mono">{m.customers}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
                <section aria-labelledby="effect">
                  <h3 id="effect" className="m-0 text-base font-semibold text-fg-primary">{w.effectTitle}</h3>
                  <p className="mb-0 mt-1 text-sm text-fg-secondary">{w.effectLead}</p>
                  <table className="mt-2 w-full text-left text-sm">
                    <thead className="text-fg-secondary">
                      <tr>
                        <th className="py-1 font-normal" />
                        <th className="py-1 text-right font-normal">{w.perPayer}</th>
                        <th className="py-1 text-right font-normal">{w.once}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-border-subtle">
                        <th scope="row" className="py-1 font-normal">{w.churned}</th>
                        <td className="py-1 text-right font-mono">{chf(r.perPayer.churned)}</td>
                        <td className="py-1 text-right font-mono">{chf(r.perCustomer.churned)}</td>
                      </tr>
                      <tr className="border-t border-border-subtle">
                        <th scope="row" className="py-1 font-normal">{w.gained}</th>
                        <td className="py-1 text-right font-mono">{chf(r.perPayer.newMrr)}</td>
                        <td className="py-1 text-right font-mono">{chf(r.perCustomer.newMrr)}</td>
                      </tr>
                    </tbody>
                  </table>
                  <p role="status" className="mb-0 mt-3 text-sm text-fg-primary">{fake > 0 ? w.fake(chf(fake)) : w.noFake}</p>
                </section>
              </>
            )}
          </div>
        );
      }}
    </Frame>
  );
}
