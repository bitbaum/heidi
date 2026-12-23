import type { Metadata } from "next";
import Link from "next/link";
import { CARD_FEE, leftOf, MODEL_PERCENT, PLUS_PRICE, START, subscribersNeeded, USE_COSTS } from "@/lib/config/investor-model";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { PageHeader, Shell } from "../../../_components/shell/page-shell";
import { ClosedLink } from "../../closed";
import { investorReader } from "../../reader";
import { Calculator } from "./calculator";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  return pageMetadata(raw, "investors", { title: getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE).nav.investors, noindex: true });
}

const H2 = "headline m-0 text-section";
const TEXT = "mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary";
const LIST = "m-0 mt-6 max-w-measure border-b border-border-subtle";
const ROW = "flex items-baseline justify-between gap-6 border-t border-border-subtle py-3";
const chf = (n: number) => `CHF ${n.toFixed(2)}`;

/** What it costs, what is left, and 24 months to play through: the presentation's second page. */
export default async function InvestorNumbersPage({ params }: { params: Promise<{ locale: string; token: string }> }) {
  const { token } = await params;
  if (!(await investorReader(token, false))) return <ClosedLink />;
  const payment = [
    { what: "One month of Plus", value: chf(PLUS_PRICE) },
    { what: `Models, at most ${MODEL_PERCENT}%`, value: `− ${chf((PLUS_PRICE * MODEL_PERCENT) / 100)}` },
    { what: "Card fee, estimated", value: `− ${chf(CARD_FEE)}` },
    { what: "Left, before fixed costs and tax", value: chf(leftOf(PLUS_PRICE)) },
  ];
  return (
    <Shell>
      <div lang="en" data-investor-numbers>
        <PageHeader title="The numbers" lead="Nobody has paid yet. The price and the share that may go to models are decided. Everything else here is an estimate, and says so.">
          <Link href={`/en/investors/${token}`} prefetch={false} className="mt-4 inline-flex min-h-11 items-center text-link underline underline-offset-4">
            ← The presentation
          </Link>
        </PageHeader>
        <div className="grid grid-cols-safe gap-16 pb-20 pt-12">
          <section>
            <h2 className={H2}>What is left of one subscription</h2>
            <dl className={LIST}>
              {payment.map((line) => (
                <div key={line.what} className={`${ROW} last:font-semibold`}>
                  <dt className="min-w-0">{line.what}</dt>
                  <dd className="m-0 shrink-0 tabular-nums">{line.value}</dd>
                </div>
              ))}
            </dl>
            <p className={TEXT}>
              Fixed costs are estimated at CHF {START.fixed} a month. {subscribersNeeded(START)} subscribers cover them, before any salary.
            </p>
          </section>

          <section>
            <h2 className={H2}>What one person’s use costs</h2>
            <p className={TEXT}>A month on paid models, at list prices of 15 September 2026. People who do not pay get free models, which cost nothing.</p>
            <dl className={LIST}>
              {USE_COSTS.map((cost) => (
                <div key={cost.what} className={ROW}>
                  <dt className="min-w-0">
                    {cost.what} <span className="block text-sm text-fg-secondary">{cost.how}</span>
                  </dt>
                  <dd className="m-0 shrink-0 tabular-nums">{chf(cost.chf)}</dd>
                </div>
              ))}
            </dl>
            <p className={TEXT}>
              When a subscriber has used up their {MODEL_PERCENT}%, free models answer until the next payment. So nobody’s use can cost more than they paid.
            </p>
          </section>

          <section>
            <h2 className={H2}>24 months to play through</h2>
            <p className={TEXT}>The starting numbers are guesses, not a forecast. Change any of them and the result follows.</p>
            <Calculator />
          </section>

          <section>
            <h2 className={H2}>What this leaves out</h2>
            <ul className="mb-0 mt-4 grid max-w-measure list-disc gap-2 pl-5 text-base leading-relaxed text-fg-secondary">
              <li>Tax, VAT and the cost of founding a company.</li>
              <li>Max, and paying by the year. Everybody here pays for Plus by the month.</li>
              <li>Organisations that leave. Here each one stays for the whole period.</li>
              <li>Paying native speakers to check the lines and record them.</li>
            </ul>
          </section>
        </div>
      </div>
    </Shell>
  );
}
