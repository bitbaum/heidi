import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/config/seo";
import { operatorWords, wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import { LENSES } from "@bitbaum/adminkit/metrics";
import { Frame } from "../../../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/**
 * One reader's pack (`Pack` in `@bitbaum/adminkit/metrics/react`), ready to print or save as
 * PDF: whether it ties, the reader's figures, covenants with the working for
 * a lender, the statements, the definitions. `?lens=` picks the reader
 * (lender by default: the pack lenders asked for). Read when the page
 * opens; nothing is sent anywhere. Admins only (`Frame`).
 */
export default async function PackPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ lens?: string }> }) {
  const { locale: raw } = await params;
  const { lens: lensParam } = await searchParams;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const w = operatorWords(locale).money;
  return (
    <Frame locale={locale} current="money" lead={w.packBody}>
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { heidiFacts } = await import("@/lib/domain/owner/metrics-source");
        const { covenantTestsFor, readout } = await import("@bitbaum/adminkit/metrics");
        const { ties } = await import("@bitbaum/adminkit/metrics");
        const { Pack } = await import("@bitbaum/adminkit/metrics/react");
        const { lensOf } = await import("@bitbaum/adminkit/metrics");
        const { boardWords, packWords } = await import("@/lib/i18n/dictionaries/metrics-board");
        const { metricsWords } = await import("@/lib/i18n/dictionaries/metrics");
        const { HEIDI_NOTES } = await import("@/lib/domain/owner/metrics-source");
        const { formatDate } = await import("@/lib/i18n/dates");
        const now = new Date();
        const facts = await heidiFacts(run, now).catch(() => null);
        const { planLines } = await import("@/lib/domain/owner/plan");
        const { planAgainstActual } = await import("@bitbaum/adminkit/metrics");
        const { planWords } = await import("@/lib/i18n/dictionaries/portal-plan");
        const lines = await planLines(run).catch(() => []);
        if (!facts)
          return (
            <p role="status" className="text-sm text-fg-secondary">
              {w.unreadable}
            </p>
          );
        const read = readout(facts, now, 12);
        const lens = lensOf(lensParam ?? "lender");
        const lang = wordsLocale(locale);
        const bw = boardWords(lang);
        const pw = packWords(lang);
        return (
          <div className="grid grid-cols-safe gap-6">
            <nav aria-label={bw.readers} className="mk-noprint flex flex-wrap items-center gap-2 text-sm print:hidden">
              {LENSES.filter((l) => l.id !== "operate").map((l) => (
                <Link
                  key={l.id}
                  href={`/${locale}/manage/money/metrics/pack?lens=${l.id}`}
                  prefetch={false}
                  aria-current={l.id === lens.id ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-full border px-4 ${l.id === lens.id ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-subtle text-fg-primary hover:border-fg-primary"}`}
                >
                  {bw.lenses[l.id]?.title ?? l.title}
                </Link>
              ))}
              <span className="ml-auto text-xs text-fg-secondary max-md:hidden">{pw.print}: Ctrl/⌘ P</span>
            </nav>
            <Pack
              readout={read}
              lens={lens}
              company="Heidi"
              tieList={ties(read)}
              tests={covenantTestsFor(facts, read.report, now)}
              asOfText={formatDate(now.toISOString(), locale)}
              locale={LOCALE_TAGS[locale]}
              p={pw}
              w={bw}
              words={metricsWords(lang, HEIDI_NOTES).words}
              plan={planAgainstActual(read.report, lines)}
              planWords={planWords(lang).kit}
            />
          </div>
        );
      }}
    </Frame>
  );
}
