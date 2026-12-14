import { CATALOG, DOMAINS } from "./catalog.ts";
import { lensOf, type LensId } from "./lenses.ts";
import type { Readout } from "./readout.ts";

/**
 * THE FEED: the readout as JSON for people outside the company (an
 * investor's model, a lender's covenant monitor, a funder's report, another
 * app). Versioned (`schema`), so a reader can rely on its shape.
 *
 * It carries every figure WITH its method: status, basis, the cases it rests
 * on, the formula in words and, when there is no value, why. A reader never
 * gets a bare number they cannot check. Money is in minor units of one
 * currency (`currency`), as everywhere in the kit.
 */

export const FEED_SCHEMA = "metricskit.feed/1";

const round = (v: number | null) => (v === null ? null : Math.round(v * 10_000) / 10_000);

export type FeedMetric = {
  id: string;
  label: string;
  domain: string;
  tier: number;
  unit: string;
  value: number | null;
  status: string;
  basis: string;
  n: number | null;
  formula: string;
  why: string | null;
  about: string;
  series: { month: string; value: number | null }[] | null;
};

export function toFeed(r: Readout, opts: { company: string; lens?: LensId; generatedAt?: Date }) {
  const lens = lensOf(opts.lens ?? "everything");
  const shown = new Set(lens.domains);
  const metrics: FeedMetric[] = CATALOG.filter((d) => shown.has(d.domain)).map((d) => {
    const x = r.readings[d.id]!;
    return {
      id: d.id,
      label: d.label,
      domain: d.domain,
      tier: d.tier,
      unit: d.unit,
      value: round(x.metric.value),
      status: x.status,
      basis: x.metric.basis,
      n: x.metric.n ?? null,
      formula: x.metric.formula,
      why: x.metric.why ?? null,
      about: d.about,
      series: x.metric.series?.map((p) => ({ month: p.month, value: round(p.value) })) ?? null,
    };
  });
  return {
    schema: FEED_SCHEMA,
    company: opts.company,
    currency: r.report.currency,
    moneyIn: "minor units (cents)",
    asOf: r.report.asOf,
    generatedAt: (opts.generatedAt ?? new Date()).toISOString(),
    lens: { id: lens.id, title: lens.title, reader: lens.reader, headline: lens.headline },
    domains: lens.domains.map((id) => ({ id, ...DOMAINS[id] })),
    metrics,
    statements: {
      profitAndLoss: r.report.pnl,
      mrrMovements: r.report.movements,
      cohorts: r.report.cohorts,
    },
    method: {
      statuses: {
        measured: "A value resting on enough cases.",
        few: "A value, but a rate on fewer than 20 cases: read with care.",
        refused: "The data exists but the figure cannot be computed yet; `why` says what is missing.",
        "not-connected": "The company does not supply the data this figure needs; it is never shown as zero.",
      },
      basis: { measured: "Counted from records.", derived: "Computed from measured figures by the stated formula.", assumed: "Entered by the company (bank balance, team, loans)." },
      flows: "Flows (revenue, costs, burn, churn) are for the last complete calendar month; states (MRR, cash, active people) are at `asOf`.",
      accrual: "Payments and costs count over the period they pay for: a yearly plan is a twelfth a month.",
    },
  };
}

export type Feed = ReturnType<typeof toFeed>;
