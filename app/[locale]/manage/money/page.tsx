import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import Link from "next/link";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { Frame } from "../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/** What came in, which ways to pay are on, what is missing. Admins only. */
export default async function Money({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const w = operatorWords(locale).money;
  return (
    <Frame locale={locale} current="money" lead={w.lead}>
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { numbers } = await import("@/lib/domain/owner/numbers");
        const { marginReport } = await import("@/lib/domain/owner/margin");
        const n = await numbers(run).catch(() => null);
        const m = await marginReport(run).catch(() => null);
        const { heidiPlanEconomics } = await import("@/lib/domain/owner/plan-economics");
        const economics = await heidiPlanEconomics(run).catch(() => null);
        const sold = n ? n.passes.sold.reduce((sum, week) => sum + week.count, 0) : null;
        const { deadlineWords } = await import("@/lib/i18n/dictionaries/portal-deadlines");
        const dw = deadlineWords(locale);
        const { planWords } = await import("@/lib/i18n/dictionaries/portal-plan");
        const pw = planWords(locale);
        const { identityWords } = await import("@/lib/i18n/dictionaries/portal-identity");
        const iw = identityWords(locale);
        const { updateWords } = await import("@/lib/i18n/dictionaries/portal-update");
        const uw = updateWords(locale);
        const { foundationWords } = await import("@/lib/i18n/dictionaries/portal-foundation");
        const fw = foundationWords(locale);
        const { bankWords } = await import("@/lib/i18n/dictionaries/portal-bank");
        const bw = bankWords(locale);
        const { aiCostWords } = await import("@/lib/i18n/dictionaries/portal-ai");
        const aw = aiCostWords(locale);
        const { safetyWords } = await import("@/lib/i18n/dictionaries/portal-safety");
        const sfw = safetyWords(locale);
        const { productWords } = await import("@/lib/i18n/dictionaries/portal-product");
        const pf = productWords(locale).funnel;
        const groups = [
          {
            title: w.groups.rules,
            links: [
              { href: "manage/money/payments", title: w.settings, body: w.settingsBody },
              { href: "manage/money/policy", title: sfw.policy, body: sfw.policyBody },
              { href: "owner/payments", title: w.payments, body: w.paymentsBody },
              { href: "owner/pass-codes", title: w.codes, body: w.codesBody },
            ],
          },
          {
            title: w.groups.spending,
            links: [
              { href: "manage/money/safety", title: sfw.link, body: sfw.linkBody },
              { href: "manage/money/ai", title: aw.link, body: aw.linkBody },
              { href: "manage/money/costs", title: w.costs, body: w.costsBody },
              { href: "manage/money/bank", title: bw.link, body: bw.linkBody },
            ],
          },
          {
            title: w.groups.figures,
            links: [
              { href: "manage/money/purchases", title: w.purchases.title, body: w.purchases.body },
              { href: "manage/money/metrics", title: w.metrics, body: w.metricsBody },
              { href: "manage/money/funnel", title: pf.link, body: pf.linkBody },
              { href: "manage/money/customers", title: iw.link, body: iw.linkBody },
              { href: "manage/money/plan", title: pw.link, body: pw.linkBody },
            ],
          },
          {
            title: w.groups.duties,
            links: [
              { href: "manage/money/deadlines", title: dw.link, body: dw.linkBody },
              { href: "manage/money/update", title: uw.link, body: uw.linkBody },
              { href: "manage/money/foundation", title: fw.link, body: fw.linkBody },
              { href: "manage/money/sharing", title: w.sharing, body: w.sharingBody },
            ],
          },
        ];
        return (
          <div className="max-w-measure">
            <dl className="m-0 grid grid-cols-2 gap-4" data-money={n ? "read" : "unreadable"}>
              <div>
                <dt className="text-sm text-fg-secondary">{w.active}</dt>
                <dd className="m-0 font-heading text-3xl font-semibold text-fg-primary">{n ? n.passes.activeNow : "–"}</dd>
              </div>
              <div>
                <dt className="text-sm text-fg-secondary">{w.sold(n?.weeks ?? 12)}</dt>
                <dd className="m-0 font-heading text-3xl font-semibold text-fg-primary">{sold ?? "–"}</dd>
              </div>
            </dl>
            {!n && <p role="status" className="mb-0 mt-3 text-sm text-fg-secondary">{w.unreadable}</p>}
            {groups.map((group) => (
              <section key={group.title} data-money-group className="mt-10">
                <h2 className="m-0 font-heading text-xl font-semibold text-fg-primary">{group.title}</h2>
                <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {group.links.map((l) => (
                    <li key={l.href}>
                      <Link href={`/${locale}/${l.href}`} prefetch={false} className="block py-3 hover:text-accent">
                        <span className="font-medium text-fg-primary">{l.title} →</span>
                        <span className="block text-sm text-fg-secondary">{l.body}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <MarginView w={w} m={m} locale={locale} />
            <EconomicsView w={w} plans={economics} locale={locale} />
          </div>
        );
      }}
    </Frame>
  );
}

const chf = (micro: number, locale: string) => new Intl.NumberFormat(locale, { style: "currency", currency: "CHF" }).format(micro / 1_000_000);

/** Revenue against model cost (`lib/domain/owner/margin.ts`): the owner's margin, measured, not modelled. */
function MarginView({ w, m, locale }: { w: ReturnType<typeof operatorWords>["money"]; m: import("@/lib/domain/owner/margin").MarginReport | null; locale: string }) {
  return (
    <section data-margin={m ? "read" : "unreadable"} className="mt-10">
      <h2 className="font-heading text-xl font-semibold text-fg-primary">{w.marginTitle}</h2>
      <p className="mt-1 text-sm leading-relaxed text-fg-secondary">{w.marginLead}</p>
      {!m ? (
        <p role="status" className="text-sm text-fg-secondary">{w.unreadable}</p>
      ) : (
        <>
          <dl className="m-0 mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              [w.revenue, chf(m.revenueMicro, locale)],
              [w.modelCost, chf(m.costMicro, locale)],
              [w.margin, chf(m.marginMicro, locale)],
              [w.costShare, m.costShare === null ? "–" : `${(m.costShare * 100).toFixed(1)} %`],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-fg-secondary">{label}</dt>
                <dd className="m-0 font-heading text-2xl font-semibold text-fg-primary">{value}</dd>
              </div>
            ))}
          </dl>
          <p role="status" data-overspent={m.overspent.length} className="mt-3 text-sm text-fg-primary">
            {m.overspent.length ? w.overspent(m.overspent.length) : w.overspentNone}
          </p>
          <table className="mt-4 w-full text-left text-sm">
            <thead className="text-fg-secondary">
              <tr>
                <th className="py-1 font-normal">{w.plan}</th>
                <th className="py-1 font-normal">{w.people}</th>
                <th className="py-1 font-normal">{w.revenue}</th>
                <th className="py-1 font-normal">{w.modelCost}</th>
              </tr>
            </thead>
            <tbody>
              {m.plans.map((p) => (
                <tr key={p.tier} className="border-t border-border-subtle">
                  <td className="py-1">{p.tier === "max" ? "Heidi Max" : "Heidi Plus"}</td>
                  <td className="py-1 font-mono">{p.people}</td>
                  <td className="py-1 font-mono">{chf(p.revenueMicro, locale)}</td>
                  <td className="py-1 font-mono">{chf(p.costMicro, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {m.people.length === 0 ? (
            <p className="mt-4 text-sm text-fg-secondary">{w.nobody}</p>
          ) : (
            <table className="mt-6 w-full text-left text-sm">
              <thead className="text-fg-secondary">
                <tr>
                  <th className="py-1 font-normal">{w.person}</th>
                  <th className="py-1 font-normal">{w.revenue}</th>
                  <th className="py-1 font-normal">{w.modelCost}</th>
                  <th className="py-1 font-normal">{w.calls}</th>
                  <th className="py-1 font-normal">{w.models}</th>
                </tr>
              </thead>
              <tbody>
                {m.people.map((p) => (
                  <tr key={p.actorId} data-over={p.costMicro > p.revenueMicro || undefined} className="border-t border-border-subtle">
                    <td className="py-1 font-mono">{p.actorId.slice(0, 8)}</td>
                    <td className="py-1 font-mono">{chf(p.revenueMicro, locale)}</td>
                    <td className="py-1 font-mono">{chf(p.costMicro, locale)}</td>
                    <td className="py-1 font-mono">{p.calls}</td>
                    <td className="py-1">{p.models.join(", ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="mt-4 text-sm text-fg-secondary">
            {w.ownKeys(m.ownKeys.keys, new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(m.ownKeys.spentUsd))}
          </p>
        </>
      )}
    </section>
  );
}

type PlanEconomics = import("@bitbaum/adminkit/metrics").PlanEconomics;
type PlanFigure = PlanEconomics["medianCost"];

/** AI06: model cost per person by plan, middle and heavy end, and contribution after variable costs. Never a guessed number. */
function EconomicsView({ w, plans, locale }: { w: ReturnType<typeof operatorWords>["money"]; plans: PlanEconomics[] | null; locale: string }) {
  const e = w.economics;
  const cell = (f: PlanFigure) =>
    f.status === "not-connected" ? (
      <span className="text-fg-secondary">{e.notConnected}</span>
    ) : f.value === null ? (
      <span className="text-fg-secondary" title={f.why}>
        {e.refused}
      </span>
    ) : (
      <span className="font-mono" title={f.why}>
        {chf(f.value, locale)}
        {f.status === "few" && <span className="ml-1 text-fg-secondary">({e.few})</span>}
      </span>
    );
  return (
    <section data-plan-economics={plans ? "read" : "unreadable"} className="mt-10">
      <h2 className="font-heading text-xl font-semibold text-fg-primary">{e.title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-fg-secondary">{e.lead}</p>
      {!plans ? (
        <p role="status" className="text-sm text-fg-secondary">{w.unreadable}</p>
      ) : plans.length === 0 ? (
        <p className="mt-4 text-sm text-fg-secondary">{w.nobody}</p>
      ) : (
        <>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-fg-secondary">
                <tr>
                  <th className="py-1 font-normal">{w.plan}</th>
                  <th className="py-1 font-normal">{w.people}</th>
                  <th className="py-1 font-normal">{e.median}</th>
                  <th className="py-1 font-normal">{e.p90}</th>
                  <th className="py-1 font-normal">{e.p99}</th>
                  <th className="py-1 font-normal">{e.contribution}</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((p) => (
                  <tr key={p.plan} className="border-t border-border-subtle">
                    <td className="py-1">{p.plan === "max" ? "Heidi Max" : "Heidi Plus"}</td>
                    <td className="py-1 font-mono">{p.people}</td>
                    <td className="py-1">{cell(p.medianCost)}</td>
                    <td className="py-1">{cell(p.p90Cost)}</td>
                    <td className="py-1">{cell(p.p99Cost)}</td>
                    <td className="py-1">{cell(p.contributionPerPerson)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {plans.some((p) => p.contribution.status === "not-connected") && <p className="mt-3 text-sm text-fg-secondary">{e.feesMissing}</p>}
        </>
      )}
    </section>
  );
}
