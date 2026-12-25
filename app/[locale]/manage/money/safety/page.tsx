import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/config/seo";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import type { SpendVerdict } from "@/lib/domain/admin/spend-safety";
import { Frame } from "../../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

const LINK = "inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4";
/**
 * The checklist's rails that SPEND rather than take money (a paid model, the
 * server voice): they are the paths above, off by design, so they are not
 * listed as something missing before people can pay.
 */
const SPENDING_RAILS = new Set(["model", "voice"]);
const DOT: Record<SpendVerdict, string> = {
  blocked: "bg-ok",
  never: "bg-ok",
  fees: "bg-ok",
  account: "bg-fg-muted",
  capped: "bg-danger",
};

/**
 * SPENDING SAFETY: every way this deployment could cost money, its switch
 * and its verdict (`spend-safety.ts`), the daily caps on paid calls, and
 * what each way of paying still needs (`lib/pay/readiness.ts`, read as it
 * is). Reads the running settings, saved ones included (`payEnv`); shows
 * names, never values. Admins only.
 */
export default async function Safety({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;

  return (
    <Frame locale={locale} sub current="money" lead="">
      {async () => {
        const { spendSafety, fundedBudget } = await import("@/lib/domain/admin/spend-safety");
        const { safetyWords } = await import("@/lib/i18n/dictionaries/portal-safety");
        const { payEnv } = await import("@/lib/pay/settings");
        const { readiness } = await import("@/lib/pay/readiness");
        const w = safetyWords(locale);
        const tag = LOCALE_TAGS[locale];
        const env = await payEnv().catch(() => process.env);
        const s = spendSafety(env);
        const ready = readiness(env);
        const num = (v: number) => v.toLocaleString(tag);
        const { run } = await import("@/lib/db/run");
        const { marginReport } = await import("@/lib/domain/owner/margin");
        const { capFromPaid } = await import("@/lib/domain/spend/cap");
        const { francs } = await import("@/lib/domain/admin/ai-costs");
        const { moneyPolicy } = await import("@/lib/domain/spend/policy");
        const policy = await moneyPolicy();
        const margin = await marginReport(run).catch(() => null);
        const funded = margin ? fundedBudget(margin.all, (tier, paid) => capFromPaid(tier, paid, policy)) : null;

        return (
          <div lang={tag} className="grid max-w-measure grid-cols-[minmax(0,1fr)] gap-12" data-spend-safety>
            <p className="m-0 max-md:hidden">
              <Link href={`/${locale}/manage/money`} prefetch={false} className="text-sm text-link underline underline-offset-4">
                ← {operatorWords(locale).screens.money}
              </Link>
            </p>
            <header>
              <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
              <p className="mb-0 mt-2 leading-relaxed text-fg-secondary">{w.lead}</p>
              <p role="status" data-safe={s.safe ? "1" : "0"} className="mb-0 mt-5 flex items-start gap-3 rounded-control bg-surface-card p-4 font-medium text-fg-primary shadow-lift">
                <span aria-hidden="true" className={`mt-1.5 inline-block size-2.5 shrink-0 rounded-full ${s.safe ? "bg-ok" : "bg-danger"}`} />
                {s.safe ? w.safe : w.open}
              </p>
            </header>

            <section aria-label={w.title}>
              <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                {s.paths.map((p) => (
                  <li key={p.id} className="py-4" data-path={p.id} data-verdict={p.verdict}>
                    <p className="m-0 font-medium text-fg-primary">{w.paths[p.id].name}</p>
                    <p className="mb-0 mt-1 flex items-start gap-2 text-sm text-fg-primary">
                      <span aria-hidden="true" className={`mt-1.5 inline-block size-2 shrink-0 rounded-full ${DOT[p.verdict]}`} />
                      {w.verdicts[p.verdict]}
                    </p>
                    <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{w.paths[p.id].what}</p>
                    {p.switches.length ? (
                      <ul className="m-0 mt-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
                        {p.switches.map((x) => (
                          <li key={x.name} className="min-w-0 break-all font-mono text-caption text-fg-muted">
                            {x.name}: <span className={x.on ? "text-fg-primary" : undefined}>{x.on ? w.set : w.unset}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="safety-caps">
              <h3 id="safety-caps" className="kicker">{w.caps}</h3>
              <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{w.capsLead}</p>
              <dl className="m-0 mt-4 grid gap-3">
                {([["heidi", s.caps.heidi], ["fleet", s.caps.fleet]] as const).map(([k, c]) => (
                  <div key={k} className="min-w-0">
                    <dt className="text-sm text-fg-secondary">{w[k]}</dt>
                    <dd className="m-0 tabular-nums text-fg-primary">{w.capLine(num(c.calls), num(c.inputTokens), num(c.outputTokens))}</dd>
                  </div>
                ))}
              </dl>
              <p className="mb-0 mt-2 font-mono text-caption text-fg-muted">HEIDI_DAILY_PAID_CALLS · _INPUT_TOKENS · _OUTPUT_TOKENS</p>
            </section>

            <section aria-labelledby="safety-funded" data-funded={funded ? "read" : "unreadable"}>
              <h3 id="safety-funded" className="kicker">{w.funded}</h3>
              <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{w.fundedLead}</p>
              {!funded ? (
                <p role="status" className="mb-0 mt-3 text-sm text-fg-secondary">{w.fundedUnreadable}</p>
              ) : (
                <>
                  <dl className="m-0 mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-3">
                    {([["revenue", funded.revenueMicro], ["budget", funded.fundedMicro], ["spent", funded.spentMicro]] as const).map(([k, v]) => (
                      <div key={k} className="min-w-0">
                        <dd className="m-0 font-heading text-2xl font-semibold leading-none tabular-nums text-fg-primary">{francs(v, tag)}</dd>
                        <dt className="mt-1 text-sm leading-snug text-fg-secondary">{w.fundedRows[k]}</dt>
                      </div>
                    ))}
                  </dl>
                  <p className="mb-0 mt-3 text-sm text-fg-secondary">{funded.payers ? w.payers(funded.payers) : w.fundedNone}</p>
                </>
              )}
            </section>

            <section aria-labelledby="safety-zero" data-zero>
              <h3 id="safety-zero" className="kicker">{w.zero}</h3>
              <ul className="m-0 mt-3 grid gap-2 pl-5 text-sm leading-relaxed text-fg-secondary">
                {w.zeroItems.map((item) => (
                  <li key={item} className="break-words">{item}</li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="safety-pay" data-pay-ready>
              <h3 id="safety-pay" className="m-0 font-heading text-xl font-semibold text-fg-primary">{w.pay}</h3>
              <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{w.payLead}</p>
              <ul className="m-0 mt-4 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                {ready.rails.filter((rail) => !SPENDING_RAILS.has(rail.id)).map((rail) => {
                  const missing = rail.checks.filter((c) => !c.set && !c.optional).map((c) => c.name);
                  return (
                    <li key={rail.id} className="py-3" data-rail={rail.id} data-on={rail.on ? "1" : "0"}>
                      <p className="m-0 flex items-start gap-2 text-fg-primary">
                        <span aria-hidden="true" className={`mt-2 inline-block size-2 shrink-0 rounded-full ${rail.on ? "bg-ok" : "bg-fg-muted"}`} />
                        <span className="min-w-0">
                          <span className="font-medium">{rail.title}</span> · <span className="text-sm text-fg-secondary">{rail.on ? w.railOn : w.railOff}</span>
                        </span>
                      </p>
                      {missing.length ? (
                        <p className="mb-0 mt-1 break-all pl-4 font-mono text-caption text-fg-muted">
                          {w.missing}: {missing.join(" · ")}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              <h4 className="mb-0 mt-6 font-medium text-fg-primary">{w.last}</h4>
              <ol className="mb-0 mt-2 grid gap-2 pl-5 text-sm leading-relaxed text-fg-secondary">
                {w.lastSteps.map((step) => (
                  <li key={step} className="break-words">{step}</li>
                ))}
              </ol>
              <nav className="mt-4 flex flex-wrap gap-x-6">
                <Link href={`/${locale}/owner/payments`} prefetch={false} className={LINK}>{w.owner} →</Link>
                <Link href={`/${locale}/manage/money/payments`} prefetch={false} className={LINK}>{w.settings} →</Link>
              </nav>
            </section>
          </div>
        );
      }}
    </Frame>
  );
}
