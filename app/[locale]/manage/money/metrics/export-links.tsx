import { LOCALE_TAGS, type Locale } from "@/lib/i18n/locales";
import { exportWords } from "@/lib/i18n/dictionaries/portal-export";

/**
 * Where the statements leave as spreadsheets (`export/route.ts`): the whole
 * workbook, or one statement as CSV. Plain links: a download needs no script.
 */
export function ExportLinks({ locale }: { locale: Locale }) {
  const w = exportWords(locale);
  const base = `/${locale}/manage/money/metrics/export`;
  const ids = ["figures", "pnl", "mrr", "cohorts", "plan", "ties", "definitions"] as const;
  return (
    <section lang={LOCALE_TAGS[locale]} aria-labelledby="export-title" className="rounded border border-border-subtle p-4">
      <h3 id="export-title" className="m-0 text-base font-semibold text-fg-primary">{w.title}</h3>
      <p className="mb-0 mt-1 text-sm text-fg-secondary">{w.lead}</p>
      <p className="mb-0 mt-3">
        <a href={`${base}?format=xlsx`} download className="inline-flex min-h-11 items-center rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90">
          {w.xlsx} ↓
        </a>
      </p>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm text-fg-primary">{w.csv}</summary>
        <ul className="m-0 mt-2 grid list-none gap-1 p-0 text-sm">
          {ids.map((id) => (
            <li key={id} className="flex flex-wrap gap-x-3">
              <a href={`${base}?format=csv&sheet=${id}`} download className="text-link underline underline-offset-4">{w.sheets[id]} (CSV)</a>
              <a href={`${base}?format=csv&sheet=${id}&sep=semicolon`} download className="text-fg-secondary underline underline-offset-4">{w.semicolon}</a>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
