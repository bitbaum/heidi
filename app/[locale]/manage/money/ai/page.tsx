import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/config/seo";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import type { Money, PerHead } from "@/lib/domain/spend/cac";
import { Frame } from "../../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

const CAPTION = "m-0 font-mono text-caption uppercase tracking-caps text-fg-muted";
const LINK = "inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4";

/**
 * AI COSTS (`docs/engineering/ai-costs.md`): today's teaser spending against
 * the daily ceiling, the AI side of what a sign-up and a paying person cost
 * in a month (`spend/cac.ts`), the month's use per feature, and every
 * allowance with the setting that changes it. Reads only. Admins only.
 */
export default async function AiCosts({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ month?: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;

  return (
    <Frame locale={locale} sub current="money" lead="">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { aiCostReport, allowanceSetting, francs, monthRange, shiftMonth, AI_FEATURES } = await import("@/lib/domain/admin/ai-costs");
        const { moneyPolicy, planCeilingMicro } = await import("@/lib/domain/spend/policy");
        const { guestTurns, SCENE_TURNS } = await import("@/lib/domain/chat/guest");
        const policy = await moneyPolicy();
        const { aiCostWords } = await import("@/lib/i18n/dictionaries/portal-ai");
        const w = aiCostWords(locale);
        const tag = LOCALE_TAGS[locale];
        const now = new Date();
        const back = (
          <p className="m-0 max-md:hidden">
            <Link href={`/${locale}/manage/money`} prefetch={false} className="text-sm text-link underline underline-offset-4">
              ← {operatorWords(locale).screens.money}
            </Link>
          </p>
        );
        const r = await aiCostReport(run, query.month, now).catch(() => null);
        if (!r) {
          return (
            <div lang={tag} className="grid max-w-measure gap-6">
              {back}
              <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
              <p role="status" className="m-0 text-fg-secondary">{w.unreadable}</p>
            </div>
          );
        }
        const chf = (micro: number) => francs(micro, tag);
        const num = (v: number) => v.toLocaleString(tag);
        const { intlDate } = await import("@/lib/i18n/dates");
        const longMonth = intlDate(locale, { month: "long", year: "numeric", timeZone: "UTC" });
        const dayFmt = intlDate(locale, { day: "numeric", month: "long", timeZone: "UTC" });
        const dayName = (d: string) => dayFmt.format(new Date(`${d}T00:00:00.000Z`));
        const monthName = (m: string) => longMonth.format(new Date(`${m}-01T00:00:00.000Z`));
        const thisMonth = monthRange(undefined, now).month;
        const here = (m: string) => `/${locale}/manage/money/ai?month=${m}`;
        const { spent, ceiling, paused } = r.today;
        const counted = ceiling.basis === "list" ? spent.listMicro : spent.billedMicro;
        const share = ceiling.micro ? Math.min(1, counted / ceiling.micro) : 0;

        const { fallbackReport } = await import("@/lib/domain/owner/product-metrics");
        const { productWords } = await import("@/lib/i18n/dictionaries/portal-product");
        const p = productWords(locale);
        const fallback = await fallbackReport(run, now).catch(() => null);
        const percent = new Intl.NumberFormat(tag, { style: "percent", maximumFractionDigits: 1 });
        const pct = (rate: number | null) => (rate === null ? "–" : percent.format(rate));
        const featureName = (f: string) => (AI_FEATURES as readonly string[]).includes(f) ? w.features[f as (typeof AI_FEATURES)[number]] : f;
        const tierName = (tier: string) => (tier in w.tiers ? w.tiers[tier as keyof typeof w.tiers] : p.funnel.audiences.unknown);

        const Tile = ({ label, head, count }: { label: string; head: PerHead; count: string }) => (
          <div className="min-w-0 rounded-control bg-surface-card p-4 shadow-lift">
            <p className="m-0 text-sm leading-snug text-fg-secondary">{label}</p>
            {head.each ? (
              <>
                <p className="mb-0 mt-2 font-heading text-3xl font-semibold leading-none tabular-nums text-fg-primary">{chf(head.each.billedMicro)}</p>
                <p className="mb-0 mt-1 text-sm tabular-nums text-fg-muted">{w.atList(chf(head.each.listMicro))}</p>
              </>
            ) : (
              <p className="mb-0 mt-2 font-heading text-3xl font-semibold leading-none text-fg-muted">–</p>
            )}
            <p className="mb-0 mt-3 text-caption text-fg-muted">{head.count ? `${count} · ${chf(head.total.billedMicro)}` : w.nobody}</p>
          </div>
        );
        const money = (m: Money) => (
          <>
            <td className="py-2 pr-4 text-right tabular-nums">{chf(m.billedMicro)}</td>
            <td className="py-2 text-right tabular-nums text-fg-secondary">{chf(m.listMicro)}</td>
          </>
        );

        return (
          <div lang={tag} className="grid max-w-measure grid-cols-[minmax(0,1fr)] gap-12" data-ai-costs>
            {back}
            <header>
              <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
              <p className="mb-0 mt-2 leading-relaxed text-fg-secondary">{w.lead}</p>
            </header>

            {/* Today against the ceiling (`ai-allowances.ts`, `teaserCeiling`; `spend/teaser.ts`, `ceilingReached`). */}
            <section aria-labelledby="ai-today" data-ai-today>
              <h3 id="ai-today" className="kicker">{w.today}</h3>
              <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{w.todayLead}</p>
              <p className="mb-0 mt-4 flex items-center gap-2 font-medium text-fg-primary" role="status" data-paused={paused ? "1" : "0"}>
                <span aria-hidden="true" className={`inline-block size-2.5 rounded-full ${paused ? "bg-danger" : "bg-ok"}`} />
                {paused ? w.paused : w.running}
              </p>
              <dl className="m-0 mt-4 grid grid-cols-2 gap-x-6 gap-y-1">
                <div className="min-w-0">
                  <dd className="m-0 font-heading text-3xl font-semibold leading-none tabular-nums text-fg-primary">{chf(spent.billedMicro)}</dd>
                  <dt className="mt-1 text-sm text-fg-secondary">{w.billed}</dt>
                </div>
                <div className="min-w-0">
                  <dd className="m-0 font-heading text-3xl font-semibold leading-none tabular-nums text-fg-primary">{chf(spent.listMicro)}</dd>
                  <dt className="mt-1 text-sm text-fg-secondary">{w.list}</dt>
                </div>
              </dl>
              {ceiling.micro !== null ? (
                <div className="mt-5">
                  <div className="h-2 overflow-hidden rounded-full bg-surface-raised" role="img" aria-label={w.ofCeiling(chf(counted), chf(ceiling.micro))}>
                    <div className={`h-full rounded-full ${share >= 1 ? "bg-danger" : "bg-action"}`} style={{ width: `${Math.round(share * 100)}%` }} />
                  </div>
                  <p className="mb-0 mt-2 text-sm tabular-nums text-fg-secondary">
                    {w.ofCeiling(chf(counted), chf(ceiling.micro))} · {w.basisIs[ceiling.basis]}
                  </p>
                </div>
              ) : (
                <p className="mb-0 mt-4 text-sm text-fg-secondary">{w.noCeiling}</p>
              )}
              <p className="mb-0 mt-2 font-mono text-caption text-fg-muted">HEIDI_TEASER_DAILY_CEILING_CHF · HEIDI_TEASER_CEILING_BASIS</p>
            </section>

            {/* The month: acquisition cost and use (`spend/cac.ts`). */}
            <section aria-labelledby="ai-month" data-ai-month>
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <h3 id="ai-month" className="m-0 font-heading text-xl font-semibold text-fg-primary">{monthName(r.month)}</h3>
                <nav aria-label={w.month} className="flex gap-4">
                  <a href={here(shiftMonth(r.month, -1))} className={LINK}>← {w.prev}</a>
                  {r.month < thisMonth ? <a href={here(shiftMonth(r.month, 1))} className={LINK}>{w.next} →</a> : null}
                </nav>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <Tile label={w.perSignup} head={r.perSignup} count={w.signups(r.perSignup.count)} />
                <Tile label={w.perNewPayer} head={r.paying.teaserPerNewPayer} count={w.newPayers(r.paying.teaserPerNewPayer.count)} />
                <Tile label={w.servedPerPayer} head={r.paying.servedPerPayer} count={w.payers(r.paying.servedPerPayer.count)} />
              </div>

              <h4 className="mb-0 mt-10 text-base font-semibold text-fg-primary">{w.byFeature}</h4>
              <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{w.byFeatureLead}</p>
              {r.byFeature.length === 0 ? (
                <p className="mb-0 mt-3 text-fg-secondary">{w.noUse}</p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-sm" data-ai-features>
                    <thead className="text-fg-secondary">
                      <tr>
                        <th scope="col" className="py-1 pr-4 font-normal">{w.cols.feature}</th>
                        <th scope="col" className="py-1 pr-4 font-normal">{w.cols.tier}</th>
                        <th scope="col" className="py-1 pr-4 text-right font-normal">{w.cols.people}</th>
                        <th scope="col" className="py-1 pr-4 text-right font-normal">{w.cols.uses}</th>
                        <th scope="col" className="py-1 pr-4 text-right font-normal">{w.cols.calls}</th>
                        <th scope="col" className="py-1 pr-4 text-right font-normal">{w.cols.units}</th>
                        <th scope="col" className="py-1 pr-4 text-right font-normal">{w.cols.billed}</th>
                        <th scope="col" className="py-1 text-right font-normal">{w.cols.list}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {r.byFeature.map((f) => (
                        <tr key={`${f.feature}:${f.tier}`} className="border-t border-border-subtle text-fg-primary">
                          <th scope="row" className="py-2 pr-4 font-medium">{w.features[f.feature as keyof typeof w.features] ?? f.feature}</th>
                          <td className="py-2 pr-4 text-fg-secondary">{w.tiers[f.tier as keyof typeof w.tiers] ?? f.tier}</td>
                          <td className="py-2 pr-4 text-right tabular-nums">{num(f.actors)}</td>
                          <td className="py-2 pr-4 text-right tabular-nums">{num(f.uses)}</td>
                          <td className="py-2 pr-4 text-right tabular-nums">{num(f.calls)}</td>
                          <td className="py-2 pr-4 text-right tabular-nums">{f.units ? num(f.units) : ""}</td>
                          {money(f)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* How often the first model answered (`ai_model_days`, `owner/product-metrics.ts`): the real fallback rate. */}
            <section aria-labelledby="ai-fallback" data-ai-fallback={fallback ? "read" : "unreadable"}>
              <h3 id="ai-fallback" className="m-0 font-heading text-xl font-semibold text-fg-primary">{p.fallback.title}</h3>
              <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{p.fallback.lead}</p>
              {!fallback ? (
                <p role="status" className="mb-0 mt-3 text-sm text-fg-secondary">{p.unreadable}</p>
              ) : fallback.all.calls === 0 ? (
                <p role="status" className="mb-0 mt-3 text-sm text-fg-secondary">{p.fallback.none}</p>
              ) : (
                <>
                  <p className="mb-0 mt-4 text-lg font-medium leading-snug text-fg-primary">{p.fallback.headline(pct(fallback.all.rate), num(fallback.all.calls))}</p>
                  <p className="mb-0 mt-1 text-sm text-fg-muted">{p.window(dayName(fallback.from), dayName(fallback.to))}</p>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="text-fg-secondary">
                        <tr>
                          <th scope="col" className="py-1 pr-4 font-normal">{p.fallback.cols.feature}</th>
                          <th scope="col" className="py-1 pr-4 font-normal">{p.fallback.cols.tier}</th>
                          <th scope="col" className="py-1 pr-4 text-right font-normal">{p.fallback.cols.calls}</th>
                          <th scope="col" className="py-1 pr-4 text-right font-normal">{p.fallback.cols.fell}</th>
                          <th scope="col" className="py-1 text-right font-normal">{p.fallback.cols.rate}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fallback.lines.map((l) => (
                          <tr key={`${l.feature}:${l.tier}`} className="border-t border-border-subtle">
                            <th scope="row" className="py-2 pr-4 font-medium text-fg-primary">{featureName(l.feature)}</th>
                            <td className="py-2 pr-4 text-fg-secondary">{tierName(l.tier)}</td>
                            <td className="py-2 pr-4 text-right tabular-nums">{num(l.calls)}</td>
                            <td className="py-2 pr-4 text-right tabular-nums">{num(l.fellBack)}</td>
                            <td className="py-2 text-right tabular-nums">{pct(l.rate)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <h4 className="mb-0 mt-6 text-base font-semibold text-fg-primary">{p.fallback.models}</h4>
                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="text-fg-secondary">
                        <tr>
                          <th scope="col" className="py-1 pr-4 font-normal">{p.fallback.models}</th>
                          <th scope="col" className="py-1 pr-4 text-right font-normal">{p.fallback.cols.calls}</th>
                          <th scope="col" className="py-1 pr-4 text-right font-normal">{p.fallback.cols.first}</th>
                          <th scope="col" className="py-1 text-right font-normal">{p.fallback.cols.fell}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fallback.models.map((m) => (
                          <tr key={m.model} className="border-t border-border-subtle">
                            <th scope="row" className="py-2 pr-4 font-mono text-caption font-normal text-fg-primary wrap-anywhere">{m.model}</th>
                            <td className="py-2 pr-4 text-right tabular-nums">{num(m.calls)}</td>
                            <td className="py-2 pr-4 text-right tabular-nums">{num(m.servedFirst)}</td>
                            <td className="py-2 text-right tabular-nums">{num(m.fellBack)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mb-0 mt-3 text-caption text-fg-muted">{p.fallback.lowerBound}</p>
                </>
              )}
            </section>

            {/* Allowances, read live (`ai-allowances.ts`, `allowanceTable`), each with the setting that changes it. */}
            <section aria-labelledby="ai-allowances" data-ai-allowances>
              <h3 id="ai-allowances" className="m-0 font-heading text-xl font-semibold text-fg-primary">{w.allowances}</h3>
              <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{w.allowancesLead}</p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-fg-secondary">
                    <tr>
                      <th scope="col" className="py-1 pr-4 font-normal">{w.cols.feature}</th>
                      {(["guest", "free", "plus", "max"] as const).map((a) => (
                        <th key={a} scope="col" className="py-1 pr-4 font-normal">{w.audiences[a]}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {AI_FEATURES.map((f) => (
                      <tr key={f} className="border-t border-border-subtle align-top">
                        <th scope="row" className="py-2 pr-4 font-medium text-fg-primary">{w.features[f]}</th>
                        {(["guest", "free", "plus", "max"] as const).map((a) => {
                          const cell = r.allowances[f][a];
                          if (cell.count === null) {
                            return (
                              <td key={a} className="py-2 pr-4 text-fg-muted">
                                <span aria-hidden="true">–</span>
                                <span className="sr-only">{w.notCounted}</span>
                              </td>
                            );
                          }
                          const shown = cell.count === 0 ? w.off : `${num(cell.count)}${f === "voice" ? ` ${w.seconds}` : ""}${cell.per && a !== "guest" ? ` ${w.per[cell.per]}` : ""}`;
                          return (
                            <td key={a} className={`py-2 pr-4 tabular-nums ${cell.count ? "text-fg-primary" : "text-fg-muted"}`}>
                              {shown}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mb-0 mt-2 text-caption text-fg-muted">– {w.notCounted}</p>

              <h4 className="mb-0 mt-8 text-base font-semibold text-fg-primary">{w.where}</h4>
              <dl className="m-0 mt-3 grid gap-4 sm:grid-cols-2">
                {(["guest", "free", "plus", "max"] as const).map((a) => {
                  const bySetting = new Map<string, string[]>();
                  for (const f of AI_FEATURES) {
                    const setting = allowanceSetting(f, a);
                    if (setting) bySetting.set(setting, [...(bySetting.get(setting) ?? []), w.features[f]]);
                  }
                  return (
                    <div key={a} className="min-w-0">
                      <dt className="text-sm font-medium text-fg-primary">{w.audiences[a]}</dt>
                      <dd className="m-0 mt-1">
                        <ul className="m-0 grid list-none gap-1.5 p-0">
                          {[...bySetting].map(([setting, features]) => (
                            <li key={setting} className="min-w-0 text-sm text-fg-secondary">
                              <code className="block font-mono text-caption text-fg-primary wrap-anywhere">{setting}</code>
                              {features.join(", ")}
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  );
                })}
              </dl>

              <ul className="m-0 mt-8 grid list-none gap-1 p-0 text-sm text-fg-secondary">
                {guestTurns() > 0 && <li data-ai-guest-scene>{w.guestScene(SCENE_TURNS)}</li>}
                <li>{w.francCap(w.tiers.plus, chf(planCeilingMicro("plus", policy)))}</li>
                <li>{w.francCap(w.tiers.max, chf(planCeilingMicro("max", policy)))}</li>
                <li>
                  {w.ceilingSetting}: {ceiling.micro === null ? w.noCeiling : `${chf(ceiling.micro)} · ${w.basisIs[ceiling.basis]}`}
                </li>
              </ul>
              <p className={`${CAPTION} mt-6`}>docs/engineering/ai-costs.md</p>
            </section>
          </div>
        );
      }}
    </Frame>
  );
}
