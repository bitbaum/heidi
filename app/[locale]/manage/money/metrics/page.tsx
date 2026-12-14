import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import Link from "next/link";
import { operatorWords, wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import { ExplainMonth } from "./explain";
import { Frame } from "../../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/**
 * The executive and investor numbers (`lib/kits/metrics`), from Heidi's own
 * rows (`domain/owner/metrics-source.ts`). Read when the page opens; nothing
 * is cached, scheduled or sent anywhere. Admins only (`Frame`).
 */
export default async function Metrics({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const w = operatorWords(locale).money;
  return (
    <Frame locale={locale} current="money" lead={w.metricsLead}>
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { heidiFacts, HEIDI_NOTES } = await import("@/lib/domain/owner/metrics-source");
        const { computeReport } = await import("@/lib/kits/metrics/compute");
        const { MetricsBoard } = await import("@/lib/kits/metrics/view");
        const { metricsWords } = await import("@/lib/i18n/dictionaries/metrics");
        const { investorUpdate } = await import("@/lib/kits/metrics/export");
        const { missingCosts } = await import("@/lib/kits/metrics/costs");
        const { costWords, explainWords } = await import("@/lib/i18n/dictionaries/metrics");
        const now = new Date();
        const facts = await heidiFacts(run, now).catch(() => null);
        if (!facts) return <p role="status" className="text-sm text-fg-secondary">{w.unreadable}</p>;
        const report = computeReport(facts, now, 12);
        const lang = wordsLocale(locale);
        const t = metricsWords(lang, HEIDI_NOTES);
        return (
          <div className="grid gap-8">
            {(() => {
              // What to enter next, each line saying which figure it makes true: the way from "not computable" to a number.
              const missing = missingCosts(facts, now);
              const cw = costWords(lang);
              return (
                <Link href={`/${locale}/manage/money/costs`} prefetch={false} className="block rounded border border-border-subtle p-4 hover:border-fg-primary">
                  <span className="block font-medium text-fg-primary">{w.costs} →</span>
                  <span className="mt-1 block text-sm text-fg-secondary">{missing.length ? missing.map((m) => cw.missing[m.need](m.daysOld)).join(" ") : w.costsBody}</span>
                </Link>
              );
            })()}
            <ExplainMonth locale={locale} words={explainWords(lang)} />
            <MetricsBoard report={report} locale={LOCALE_TAGS[locale]} words={t.words} labels={t.labels} groupTitles={t.groupTitles} notes={t.notes} />
            <details>
              <summary className="cursor-pointer text-sm font-medium text-fg-primary">{w.metricsExport}</summary>
              <p className="text-sm text-fg-secondary">{w.metricsExportBody}</p>
              {/* English on purpose: investors read the update in English. */}
              <pre className="overflow-x-auto whitespace-pre-wrap rounded border border-border-subtle p-4 text-xs">{investorUpdate(report, { company: "Heidi", locale: LOCALE_TAGS.en })}</pre>
            </details>
          </div>
        );
      }}
    </Frame>
  );
}
