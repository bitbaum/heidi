import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/config/seo";
import { pickable } from "@/lib/domain/model/chain";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { DEFAULT_LOCALE, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";
import { PickModel } from "./pick-model";
import { recentRuns, summarise, type Summary } from "@/lib/domain/bench/bench";
import { dbConfigured } from "@/lib/db";
import { run } from "@/lib/db/run";
import { VARIETY_CASES } from "./bench-cases";
import { fill } from "@/lib/i18n/fill";
import { recentUnderstand, summariseUnderstand, type UnderstandRun } from "@/lib/domain/bench/understand";
import { DISPLAY } from "@/lib/variety/display";
import { describeModel, modelName } from "@/lib/domain/model/describe";

// Availability and published evaluations are read from the running server.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "models", { title: dict.model.page.title, description: dict.model.page.lead, noindex: true });
}

/**
 * Which models answer, and how well they do HERE.
 *
 * Asked for from a phone: "I don't know what model is being used, so I can't
 * pick a better one, or go to a page and see which models are good." The
 * chat's chip now names the model and its sheet picks one; this is the page
 * behind «Which models are good?».
 *
 * The public evidence is from completed evaluations with a stated test set.
 */
export default async function ModelsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.model.page;

  const chain = pickable();
  // The nightly benchmark (`lib/domain/bench`), newest first; none on a deployment without a database.
  const bench: Summary[] = dbConfigured() ? await recentRuns(run, 7).then((runs) => runs.map(summarise)).catch(() => []) : [];
  // The understanding test (`lib/domain/bench/understand.ts`): the latest run, line by line.
  const understood: UnderstandRun | undefined = dbConfigured() ? await recentUnderstand(run, 1).then((runs) => runs[0]).catch(() => undefined) : undefined;
  const tally = understood ? summariseUnderstand(understood) : undefined;
  const seconds = new Intl.NumberFormat(LOCALE_TAGS[locale], { style: "unit", unit: "second", maximumFractionDigits: 1 });

  return (
    <Shell>
      <PageHeader title={t.title} lead={t.lead} />
      {chain.length > 0 && (
        <Section>
          <ol className="flex flex-col gap-3">
            {chain.map((model, index) => (
              <li key={model} data-model-row={model} className="rounded-control border border-border-subtle p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="mb-0 text-base font-semibold text-fg-primary">{modelName(describeModel(model), dict.technology.rating, locale)}</p>
                    <p className="mb-0 font-mono text-caption text-fg-muted">
                      {t.order}: {index + 1}
                    </p>
                  </div>
                  <PickModel model={model} use={t.use} inUse={t.inUse} />
                </div>
              </li>
            ))}
          </ol>
        </Section>
      )}
      {bench.length > 0 && (
        <Section>
          <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{t.bench.title}</h2>
          <p className="mt-3 max-w-measure text-sm leading-relaxed text-fg-secondary">{fill(t.bench.lead, { n: String(VARIETY_CASES) })}</p>
          <ol className="mt-4 flex flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" data-bench="runs">
            {bench.map((day) => (
              <li key={day.ranAt} className="list-none py-3 text-sm">
                <p className="mb-0 font-mono text-caption text-fg-muted">{formatDate(day.ranAt, locale)}</p>
                <p className="mb-0 mt-1 text-fg-primary">
                  {fill(t.bench.answered, { x: String(day.answered), y: String(day.total) })}
                  {day.medianSeconds !== null && ` · ${fill(t.bench.speed, { s: seconds.format(day.medianSeconds) })}`}
                </p>
                {/* With Heidi's check and without it, as two lengths over the same total. */}
                {day.compared > 0 && (
                  <div aria-hidden="true" className="mt-2 flex max-w-measure flex-col gap-1" data-bench-bars>
                    <Meter value={day.heidiClean / day.compared} />
                    <span className="block h-1.5 overflow-hidden rounded-full bg-surface-sunk">
                      <span className="block h-full rounded-full bg-fg-muted" style={{ width: `${Math.round((day.rawClean / day.compared) * 100)}%` }} />
                    </span>
                  </div>
                )}
                {day.compared > 0 && (
                  <p className="mb-0 mt-1 text-fg-secondary">
                    {fill(t.bench.heidi, { x: String(day.heidiClean), y: String(day.compared) })} · {fill(t.bench.raw, { x: String(day.rawClean), y: String(day.compared) })}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </Section>
      )}
      {/* Only once a run exists: «Does it understand? — No run yet.» was an empty state on a public page. */}
      {understood && tally && (
      <Section>
        <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{t.understand.title}</h2>
        <p className="mt-3 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.understand.lead}</p>
          <div className="mt-4" data-understand="run">
            <p className="mb-0 font-mono text-caption text-fg-muted">{formatDate(understood.ranAt, locale)}</p>
            <p className="mb-0 mt-1 text-fg-primary">
              {fill(t.understand.heidi, { x: String(tally.heidi.same), p: String(tally.heidi.partly), y: String(tally.total) })}
            </p>
            <p className="mb-0 mt-1 text-fg-secondary">
              {fill(t.understand.raw, { x: String(tally.raw.same), p: String(tally.raw.partly), y: String(tally.total) })}
            </p>
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-medium text-fg-primary underline underline-offset-4">{t.understand.lines}</summary>
              <ol className="mt-2 flex flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                {understood.results.map((r) => (
                  <li key={r.line} className="list-none py-3 text-sm">
                    <p lang={DISPLAY.tag} dir={DISPLAY.dir} className="mb-0 font-medium text-dialect">«{r.line}»</p>
                    <p lang="de" className="mb-0 mt-0.5 text-fg-secondary">{r.meaning}</p>
                    <p className="mb-0 mt-1 text-fg-primary">
                      {t.understand.withHeidi}: {t.understand.verdict[r.heidi]} · {t.understand.without}: {t.understand.verdict[r.raw]}
                    </p>
                    {r.heidiSaid && <p className="mb-0 mt-1 wrap-anywhere text-fg-muted">{t.understand.withHeidi}: {r.heidiSaid}</p>}
                    {r.rawSaid && <p className="mb-0 mt-0.5 wrap-anywhere text-fg-muted">{t.understand.without}: {r.rawSaid}</p>}
                  </li>
                ))}
              </ol>
            </details>
          </div>
      </Section>
      )}
      <Section>
        {/* What «Automatic» decides across text, picture and speech (AI03): here, where models are compared, not in the sheet. */}
        <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{dict.model.auto}</h2>
        <p className="mt-3 max-w-measure text-sm leading-relaxed text-fg-secondary">{dict.model.served.auto}</p>
      </Section>
      <Section>
        <p className="mb-2 text-fg-secondary">{t.own}</p>
        <Link
          href={href(locale, "settings")}
          className="inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-fg-primary hover:text-surface-page"
        >
          {t.ownLink}
        </Link>
      </Section>
    </Shell>
  );
}

/** A share as a length: the measured rate itself, drawn above the sentence that states it. */
function Meter({ value }: { value: number }) {
  return (
    <span aria-hidden="true" className="mb-1.5 mt-1 block h-1.5 overflow-hidden rounded-full bg-surface-sunk" data-model-meter>
      <span className="block h-full rounded-full bg-action" style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }} />
    </span>
  );
}
