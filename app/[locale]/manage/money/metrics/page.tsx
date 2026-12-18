import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import Link from "next/link";
import { operatorWords, wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import { ExplainMonth } from "./explain";
import { AskBoard } from "./ask";
import { askWords } from "@/lib/i18n/dictionaries/portal-ask";
import { ExportLinks } from "./export-links";
import { Frame } from "../../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, {
    title: "Manage",
    noindex: true,
  });
}

/**
 * The executive and investor numbers (`lib/kits/metrics`), from Heidi's own
 * rows (`domain/owner/metrics-source.ts`), read through a lens (`?lens=`):
 * the founder's week, a seed or Series A or growth investor, a lender, a
 * foundation, or everything. Read when the page opens; nothing is cached,
 * scheduled or sent anywhere. Admins only (`Frame`).
 */
export default async function Metrics({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ lens?: string }> }) {
  const { locale: raw } = await params;
  const { lens: lensParam } = await searchParams;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const w = operatorWords(locale).money;
  return (
    <Frame locale={locale} current="money" lead={w.metricsLead}>
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { heidiFacts, HEIDI_NOTES } = await import("@/lib/domain/owner/metrics-source");
        const { readout } = await import("@bitbaum/adminkit/metrics");
        const { Board } = await import("@bitbaum/adminkit/metrics/react");
        const { lensOf } = await import("@bitbaum/adminkit/metrics");
        const { boardWords } = await import("@/lib/i18n/dictionaries/metrics-board");
        const { formatDate } = await import("@/lib/i18n/dates");
        const { metricsWords } = await import("@/lib/i18n/dictionaries/metrics");
        const { investorUpdate } = await import("@bitbaum/adminkit/metrics");
        const { missingCosts } = await import("@bitbaum/adminkit/metrics");
        const { costWords, explainWords } = await import("@/lib/i18n/dictionaries/metrics");
        const now = new Date();
        const facts = await heidiFacts(run, now).catch(() => null);
        if (!facts)
          return (
            <p role="status" className="text-sm text-fg-secondary">
              {w.unreadable}
            </p>
          );
        const read = readout(facts, now, 12);
        const report = read.report;
        const lens = lensOf(lensParam);
        const lang = wordsLocale(locale);
        const t = metricsWords(lang, HEIDI_NOTES);
        return (
          <div className="grid gap-8">
            <Board
              readout={read}
              lens={lens}
              hrefFor={(id) => `/${locale}/manage/money/metrics?lens=${id}`}
              locale={LOCALE_TAGS[locale]}
              w={boardWords(lang)}
              words={t.words}
              asOfText={formatDate(now.toISOString(), locale)}
            />
            <AskBoard locale={locale} tag={LOCALE_TAGS[locale]} words={askWords(locale)} />
            <ExplainMonth locale={locale} words={explainWords(lang)} />
            <div className="grid gap-4 sm:grid-cols-2">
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
              <Link href={`/${locale}/manage/money/sharing`} prefetch={false} className="block rounded border border-border-subtle p-4 hover:border-fg-primary">
                <span className="block font-medium text-fg-primary">{w.sharing} →</span>
                <span className="mt-1 block text-sm text-fg-secondary">{w.sharingBody}</span>
              </Link>
              <Link href={`/${locale}/manage/money/metrics/pack?lens=${lens.id === "operate" ? "lender" : lens.id}`} prefetch={false} className="block rounded border border-border-subtle p-4 hover:border-fg-primary">
                <span className="block font-medium text-fg-primary">{w.pack} →</span>
                <span className="mt-1 block text-sm text-fg-secondary">{w.packBody}</span>
              </Link>
              <Link href={`/${locale}/manage/money/metrics/definitions`} prefetch={false} className="block rounded border border-border-subtle p-4 hover:border-fg-primary">
                <span className="block font-medium text-fg-primary">{w.definitions} →</span>
                <span className="mt-1 block text-sm text-fg-secondary">{w.definitionsBody}</span>
              </Link>
            </div>
            <ExportLinks locale={locale} />
            {t.notes.length ? (
              <ul className="m-0 grid gap-1 pl-5 text-xs text-fg-secondary">
                {t.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            ) : null}
            <details>
              <summary className="cursor-pointer text-sm font-medium text-fg-primary">{w.metricsExport}</summary>
              <p className="text-sm text-fg-secondary">{w.metricsExportBody}</p>
              {/* English on purpose: investors read the update in English. */}
              <pre className="overflow-x-auto whitespace-pre-wrap rounded border border-border-subtle p-4 text-xs">
                {investorUpdate(report, {
                  company: "Heidi",
                  locale: LOCALE_TAGS.en,
                })}
              </pre>
            </details>
          </div>
        );
      }}
    </Frame>
  );
}
