import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/config/seo";
import { chainFor } from "@/lib/domain/model/chain";
import { modelStats, type ModelStat } from "@/lib/domain/model/stats";
import { storedModelStats, type StoredStat } from "@/lib/domain/model/stored-stats";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { DEFAULT_LOCALE, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";
import { PickModel } from "./pick-model";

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

  const chain = [...new Set(chainFor(false).map((link) => link.model))];
  const live = modelStats();
  const stored = await storedModelStats();
  const liveBy = new Map(live.models.map((m) => [m.model, m]));
  const storedBy = new Map(stored.map((m) => [m.model, m]));

  // The chain first, in its order; then any model that answered and has since
  // left it (a pass model, a swapped one), so no measured answer disappears.
  const names = [...chain, ...[...liveBy.keys(), ...storedBy.keys()].filter((m) => !chain.includes(m))];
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
                    <p className="mb-0 font-mono text-sm font-semibold text-fg-primary wrap-anywhere">{model}</p>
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
        <p className="mt-4 font-mono text-caption text-fg-muted">
          {t.live}: {formatDate(new Date(live.since).toISOString(), locale)}
        </p>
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

type PageT = ReturnType<typeof getDictionary>["model"]["page"];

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
            {t.answers} {stored.answers} · {t.clean} {percent.format(stored.cleanRate)}
          </dd>
        </dl>
      )}
    </div>
  );
}
