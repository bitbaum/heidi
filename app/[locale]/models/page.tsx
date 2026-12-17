import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/config/seo";
import { pickable } from "@/lib/domain/model/chain";
import { modelStats, type ModelStat } from "@/lib/domain/model/stats";
import { storedModelStats, type StoredStat } from "@/lib/domain/model/stored-stats";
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
import { describeModel, isModelStamp, modelName } from "@/lib/domain/model/describe";

// The chain is the running server's, and the numbers move with every answer.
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
 * Every number is measured by this product, never a vendor's benchmark:
 * whether the dialect passed the gate on the first try is the one thing a
 * learner cannot check for themselves, so it is the one that ranks. Two
 * sources, labelled as such: every surface since the last restart, and the
 * stored answers of signed-in chats over 30 days.
 */
export default async function ModelsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.model.page;

  const chain = pickable();
  const live = modelStats();
  const stored = await storedModelStats();
  // The nightly benchmark (`lib/domain/bench`), newest first; none on a deployment without a database.
  const bench: Summary[] = dbConfigured() ? await recentRuns(run, 7).then((runs) => runs.map(summarise)).catch(() => []) : [];
  // The understanding test (`lib/domain/bench/understand.ts`): the latest run, line by line.
  const understood: UnderstandRun | undefined = dbConfigured() ? await recentUnderstand(run, 1).then((runs) => runs[0]).catch(() => undefined) : undefined;
  const tally = understood ? summariseUnderstand(understood) : undefined;
  const liveBy = new Map(live.models.map((m) => [m.model, m]));
  const storedBy = new Map(stored.map((m) => [m.model, m]));

  // The chain first, in its order; then any model that answered and has since
  // left it (a pass model, a swapped one), so no measured answer disappears.
  // Only models: an answer made without one is stamped with what made it (`clarification`, `course`), never a row here.
  const names = [...chain, ...[...liveBy.keys(), ...storedBy.keys()].filter((m) => !chain.includes(m) && isModelStamp(m, chain))];
  const unique = [...new Set(names)];
  const percent = new Intl.NumberFormat(LOCALE_TAGS[locale], { style: "percent", maximumFractionDigits: 0 });
  const seconds = new Intl.NumberFormat(LOCALE_TAGS[locale], { style: "unit", unit: "second", maximumFractionDigits: 1 });

  return (
    <Shell>
      <PageHeader title={t.title} lead={t.lead} />
      <Section>
        <p className="mb-4 text-sm text-fg-secondary">{t.cleanHow}</p>
        {unique.length === 0 ? (
          <p className="text-fg-secondary">{t.none}</p>
        ) : (
          <ol className="flex flex-col gap-3">
            {unique.map((model) => (
              <li key={model} data-model-row={model} className="rounded-control border border-border-subtle p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    {/* By maker and size, as /technology names them: an identifier is a vendor's product code. */}
                    <p className="mb-0 text-base font-semibold text-fg-primary">{modelName(describeModel(model), dict.technology.rating, locale)}</p>
                    {chain.includes(model) && (
                      <p className="mb-0 font-mono text-caption text-fg-muted">
                        {t.order}: {chain.indexOf(model) + 1}
                      </p>
                    )}
                  </div>
                  {chain.includes(model) && <PickModel model={model} use={t.use} inUse={t.inUse} />}
                </div>
                <Numbers
                  t={t}
                  live={liveBy.get(model)}
                  stored={storedBy.get(model)}
                  percent={percent}
                  seconds={seconds}
                />
              </li>
            ))}
          </ol>
        )}
        {/* Two windows, said once and plainly: the live numbers since the server's last start, the stored ones over 30 days. */}
        <p className="mt-4 max-w-measure text-sm leading-relaxed text-fg-muted">{fill(t.windows, { date: formatDate(new Date(live.since).toISOString(), locale) })}</p>
      </Section>
      <Section>
        <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{t.bench.title}</h2>
        <p className="mt-3 max-w-measure text-sm leading-relaxed text-fg-secondary">{fill(t.bench.lead, { n: String(VARIETY_CASES) })}</p>
        {bench.length === 0 ? (
          <p className="mt-4 text-fg-muted" data-bench="none">{t.bench.none}</p>
        ) : (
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
        )}
      </Section>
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

type PageT = ReturnType<typeof getDictionary>["model"]["page"];

/** A share as a length: the measured rate itself, drawn above the sentence that states it. */
function Meter({ value }: { value: number }) {
  return (
    <span aria-hidden="true" className="mb-1.5 mt-1 block h-1.5 overflow-hidden rounded-full bg-surface-sunk" data-model-meter>
      <span className="block h-full rounded-full bg-action" style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }} />
    </span>
  );
}

function Numbers({
  t,
  live,
  stored,
  percent,
  seconds,
}: {
  t: PageT;
  live?: ModelStat;
  stored?: StoredStat;
  percent: Intl.NumberFormat;
  seconds: Intl.NumberFormat;
}) {
  if (!live && !stored) return <p className="mb-0 mt-2 text-sm text-fg-muted">{t.none}</p>;
  return (
    <div className="mt-3 grid grid-cols-safe gap-3 sm:grid-cols-2">
      {live && (
        <dl className="m-0 text-sm">
          <dt className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.live}</dt>
          <dd className="m-0 text-fg-primary">
            <Meter value={live.cleanRate} />
            {t.answers} {live.answers} · {t.clean} {percent.format(live.cleanRate)} · {t.retried} {live.retried}
            {live.medianMs !== null && ` · ${t.speed} ${seconds.format(live.medianMs / 1000)}`}
            {live.reliability !== null && ` · ${t.reliable} ${percent.format(live.reliability)}`}
            {live.lastFailure && ` · ${t.lastFailure}: ${t.kinds[live.lastFailure]}`}
          </dd>
        </dl>
      )}
      {stored && (
        <dl className="m-0 text-sm">
          <dt className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.stored}</dt>
          <dd className="m-0 text-fg-primary">
            <Meter value={stored.cleanRate} />
            {t.answers} {stored.answers} · {t.clean} {percent.format(stored.cleanRate)}
          </dd>
        </dl>
      )}
    </div>
  );
}
