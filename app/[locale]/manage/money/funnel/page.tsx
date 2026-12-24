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

const CHIP = "inline-flex min-h-11 items-center rounded-control border px-3 text-sm";

/**
 * THE FUNNEL (`funnel_counts`, `owner/product-metrics.ts`): from the first
 * warm-up to paying, each step over the last 30 days beside the 30 before,
 * per course. Counts of events, not people, and said so. Reads only.
 */
export default async function Funnel({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ course?: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;

  return (
    <Frame locale={locale} sub current="money" lead="">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { funnelReport } = await import("@/lib/domain/owner/product-metrics");
        const { productWords } = await import("@/lib/i18n/dictionaries/portal-product");
        const p = productWords(locale);
        const w = p.funnel;
        const tag = LOCALE_TAGS[locale];
        const num = (v: number) => v.toLocaleString(tag);
        const here = `/${locale}/manage/money/funnel`;
        const course = query.course && /^[a-z]{2,4}(-[a-z]{2,4})?$/.test(query.course) ? query.course : null;
        const r = await funnelReport(run, new Date(), course).catch(() => null);
        const max = Math.max(1, ...(r?.rows.map((row) => row.count) ?? []));
        const { intlDate } = await import("@/lib/i18n/dates");
        const day = intlDate(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
        const shown = (d: string) => day.format(new Date(`${d}T00:00:00.000Z`));
        const audience = (a: string) => (a in w.audiences ? w.audiences[a as keyof typeof w.audiences] : a);

        return (
          <div lang={tag} className="grid max-w-measure grid-cols-[minmax(0,1fr)] gap-10" data-funnel={r ? "read" : "unreadable"}>
            <p className="m-0 max-md:hidden">
              <Link href={`/${locale}/manage/money`} prefetch={false} className="text-sm text-link underline underline-offset-4">
                ← {operatorWords(locale).screens.money}
              </Link>
            </p>
            <header>
              <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
              <p className="mb-0 mt-2 leading-relaxed text-fg-secondary">{w.lead}</p>
              {r ? <p className="mb-0 mt-2 text-sm text-fg-muted">{p.window(shown(r.from), shown(r.to))}</p> : null}
            </header>

            {!r ? (
              <p role="status" className="m-0 text-fg-secondary">{p.unreadable}</p>
            ) : (
              <>
                {r.courses.length > 1 ? (
                  <nav aria-label={w.allCourses} className="flex flex-wrap gap-2">
                    {[null, ...r.courses].map((c) => (
                      <Link
                        key={c ?? "all"}
                        href={c ? `${here}?course=${c}` : here}
                        prefetch={false}
                        aria-current={c === course ? "page" : undefined}
                        className={`${CHIP} ${c === course ? "border-fg-primary font-medium text-fg-primary" : "border-border-subtle text-fg-secondary"}`}
                      >
                        {c ?? w.allCourses}
                      </Link>
                    ))}
                  </nav>
                ) : null}

                {r.total === 0 ? (
                  <p role="status" className="m-0 text-fg-secondary">{w.none}</p>
                ) : (
                  <>
                    <ol aria-label={w.title} className="m-0 grid list-none gap-5 p-0">
                      {r.rows.map((row) => {
                        const who = Object.entries(row.byAudience)
                          .sort((a, b) => b[1] - a[1])
                          .map(([a, n]) => `${audience(a)} ${num(n)}`)
                          .join(" · ");
                        const details = [
                          `${w.cols.before}: ${num(row.before)}`,
                          ...(row.per100 === null ? [] : [`${w.cols.per100}: ${num(row.per100)}`]),
                          ...(who ? [who] : []),
                        ];
                        return (
                          <li key={row.step} className="min-w-0" data-step={row.step}>
                            <p className="m-0 flex min-w-0 items-baseline justify-between gap-4">
                              <span className="min-w-0 font-medium text-fg-primary">{w.steps[row.step]}</span>
                              <span className="shrink-0 font-heading text-xl font-semibold tabular-nums text-fg-primary">{num(row.count)}</span>
                            </p>
                            <span aria-hidden="true" className="mt-1.5 block h-2 w-full overflow-hidden rounded-full bg-border-subtle">
                              <span className="block h-full rounded-full bg-fg-primary" style={{ width: `${Math.max(row.count > 0 ? 2 : 0, (100 * row.count) / max)}%` }} />
                            </span>
                            <p className="mb-0 mt-1.5 text-sm leading-snug text-fg-secondary">
                              {details.map((d, i) => (
                                <span key={d}>
                                  {i > 0 ? " · " : null}
                                  <span className="whitespace-nowrap">{d}</span>
                                </span>
                              ))}
                            </p>
                          </li>
                        );
                      })}
                    </ol>
                  </>
                )}
                <ul className="m-0 grid list-none gap-2 p-0 text-caption leading-relaxed text-fg-muted">
                  <li>{w.events}</li>
                  <li>{w.paidNote}</li>
                </ul>
              </>
            )}
          </div>
        );
      }}
    </Frame>
  );
}
