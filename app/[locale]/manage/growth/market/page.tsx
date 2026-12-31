import type { Metadata } from "next";
import type { AdminLang } from "@/lib/i18n/admin-lang";
import Link from "next/link";
import type { ReactNode } from "react";
import { manageMetadata } from "@/lib/config/seo-manage";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import { crmWords, unitAfter, type CrmWords } from "@/lib/i18n/dictionaries/crm";
import { wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { salesWords, type SalesWords } from "@/lib/i18n/dictionaries/sales";
import { percent, type Analysis } from "@/lib/kits/crm/analysis";
import type { MarketUnit } from "@/lib/kits/crm/market";
import { headline, type Profile } from "@/lib/kits/crm/segments";
import { BUTTON, Frame, PRIMARY } from "../../frame";
import { Bars } from "./bars";
import { ImportForm } from "./import-form";
import { QuickAdd } from "./quick-add";
import { saveTypeAction } from "./type-action";
import { TypeForm } from "./type-form";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return manageMetadata((await params).locale);
}

const SHOWN = 40;
/** Where Heidi's market is counted first: a type leads with its Zurich figure. */
const HOME_AREA = "ZH";
const FIELD = "mt-1 block min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";
const AREA = "mt-1 block w-full min-w-0 resize-y rounded-control border border-border-strong bg-surface-page px-3 py-2 text-base leading-relaxed text-fg-primary";
const BACK = "inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4";
const CAPTION = "m-0 text-caption text-fg-muted";
const STAT = "m-0 font-heading text-3xl font-semibold leading-none tabular-nums text-fg-primary";
const CHEVRON = (
  <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 shrink-0 text-fg-muted transition-transform group-open:rotate-90">
    <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * THE MARKET, two questions on two screens.
 *
 *   Who can our customers be?  (`/manage/growth/market`) every customer type
 *     with its sourced size and how much of it is in the owner's lists.
 *   What is this type like?    (`?segment=`) its sourced figures with their
 *     sources, the owner's list in numbers (reach, how concentrated, where,
 *     how big: `kits/crm/analysis.ts`), its organisations, where its lists
 *     come from, and the words the AI writes to them in.
 *
 * One organisation is the third screen (`/manage/growth/org/[key]`). Nothing
 * here asks a model except "new customer type", on a button. Admins only.
 */
export default async function Market({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ all?: string; segment?: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  const lang = wordsLocale(locale);
  const s = salesWords(lang);
  const crm = crmWords(lang);

  return (
    <Frame locale={locale} sub current="growth" lead="">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { accountsIn, contactsByAccount } = await import("@/lib/domain/growth/accounts");
        const { heidiProfiles } = await import("@/lib/domain/operator/sales");
        const { crmFocus } = await import("@/lib/config/growth");
        const { market } = await import("@/lib/kits/crm/market");
        const { analyse } = await import("@/lib/kits/crm/analysis");
        const [profiles, accounts, people] = await Promise.all([heidiProfiles(run, lang), accountsIn(run).catch(() => []), contactsByAccount(run).catch(() => new Map())]);
        const visible = profiles.filter((p) => !p.hidden || p.id === query.segment);
        const unitsOf = (id: string) => market(accounts.filter((a) => a.segment === id), crmFocus);
        const ctx: Ctx = { locale, lang, s, crm, base: `/${locale}/manage/growth` };
        const profile = visible.find((p) => p.id === query.segment);
        if (!profile) {
          const rows = visible.map((p) => {
            const units = unitsOf(p.id);
            return { profile: p, analysis: units.length ? analyse(units, people) : null };
          });
          return <Overview ctx={ctx} rows={rows} />;
        }
        const units = unitsOf(profile.id);
        const segments = [profile, ...visible.filter((p) => p.id !== profile.id)].map((p) => ({ id: p.id, label: p.name }));
        return <TypeView ctx={ctx} profile={profile} units={units} analysis={analyse(units, people)} segments={segments} all={!!query.all} />;
      }}
    </Frame>
  );
}

type Ctx = { locale: string; lang: AdminLang; s: SalesWords; crm: CrmWords; base: string };

const fmt = (lang: AdminLang, v: number) => new Intl.NumberFormat(LOCALE_TAGS[lang], { maximumFractionDigits: 1 }).format(v);
const areaOf = (ctx: Ctx, area: string) => ctx.s.market.areas[area] ?? area;
const unitWord = (ctx: Ctx, n: number, unit: string) => unitAfter(n, ctx.crm.units[unit] ?? unit);
const orgHref = (ctx: Ctx, key: string) => `${ctx.base}/org/${encodeURIComponent(key)}`;

// ---------------------------------------------------------------- all customer types

function Overview({ ctx, rows }: { ctx: Ctx; rows: { profile: Profile; analysis: Analysis | null }[] }) {
  const { s, lang } = ctx;
  return (
    <div className="max-w-measure" data-market="overview">
      <p className="m-0 max-md:hidden">
        <Link href={ctx.base} prefetch={false} className={BACK}>
          ← {s.market.back}
        </Link>
      </p>
      <h2 className="mb-2 mt-2 font-heading text-2xl font-semibold text-fg-primary">{s.market.title}</h2>
      <p className="m-0 leading-relaxed text-fg-secondary">{s.market.lead}</p>

      <section className="mt-8" aria-labelledby="market-types">
        <h2 id="market-types" className="kicker">
          {s.market.types} · {rows.length}
        </h2>
        <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
          {rows.map(({ profile, analysis: a }) => {
            const f = headline(profile, HOME_AREA);
            const list = a
              ? [`${s.market.inList}: ${fmt(lang, a.units)} ${unitAfter(a.units, ctx.crm.stats.units)}`, a.status.working ? s.market.working.replace("{n}", fmt(lang, a.status.working)) : "", s.market.reach.replace("{p}", percent(a.reach.phone, a.units))].filter(Boolean).join(" · ")
              : s.market.noList;
            return (
              <li key={profile.id} className="min-w-0" data-type={profile.id}>
                <Link href={`?segment=${encodeURIComponent(profile.id)}`} prefetch={false} className="group flex min-h-11 items-center gap-4 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-fg-primary group-hover:underline">{profile.name}</span>
                    <span className="block text-sm text-fg-secondary">
                      {f ? (
                        <>
                          <span className="font-semibold tabular-nums text-fg-primary">{fmt(lang, f.value)}</span> {f.label} · {areaOf(ctx, f.area)}, {f.year}
                        </>
                      ) : (
                        <span className="text-fg-muted">{s.market.noFigure}</span>
                      )}
                    </span>
                    <span className={`block text-sm ${a ? "text-fg-secondary" : "text-fg-muted"}`}>{list}</span>
                  </span>
                  <span aria-hidden="true" className="shrink-0 text-fg-muted">
                    →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-10">
        <TypeForm words={s.add} type={s.type} locale={ctx.locale} primary={PRIMARY} button={BUTTON} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- one customer type

function Section({ id, title, children, lead }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section className="mt-10" aria-labelledby={`type-${id}`} data-type-section={id}>
      <h2 id={`type-${id}`} className="kicker scroll-mt-anchor">
        {title}
      </h2>
      {lead ? <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{lead}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function TypeView({ ctx, profile, units, analysis: a, segments, all }: { ctx: Ctx; profile: Profile; units: MarketUnit[]; analysis: Analysis; segments: { id: string; label: string }[]; all: boolean }) {
  const { s, crm, lang } = ctx;
  const t = s.type;
  const n = (v: number) => fmt(lang, v);
  const share = (part: number, whole: number) => (whole > 0 ? (100 * part) / whole : 0);
  const figures = profile.figures ?? [];
  const areas = [...new Set(figures.map((f) => f.area))].sort((x, y) => Number(y === HOME_AREA) - Number(x === HOME_AREA));
  const shown = all ? units : units.slice(0, SHOWN);
  const main = a.concentration;
  const sources = profile.sources ?? [];
  const words: [keyof SalesWords["type"]["fields"], string | undefined][] = [
    ["audience", profile.audience],
    ["roles", profile.roles?.join(" · ")],
    ["pain", profile.pain],
    ["promise", profile.promise],
    ["offer", profile.offer],
    ["avoid", profile.avoid?.join(" · ")],
    ["proof", profile.proof],
  ];

  return (
    <div className="max-w-measure" data-market="type" data-segment={profile.id}>
      <p className="m-0 max-md:hidden">
        <Link href="?" prefetch={false} className={BACK}>
          ← {t.back}
        </Link>
      </p>
      <h2 className="mb-2 mt-2 font-heading text-2xl font-semibold text-fg-primary">{profile.name}</h2>
      {profile.audience ? <p className="m-0 leading-relaxed text-fg-secondary">{profile.audience}</p> : null}

      <Section id="figures" title={t.figures} lead={figures.length ? t.figuresLead : undefined}>
        {figures.length === 0 ? <p className="m-0 text-sm text-fg-secondary">{t.noFigures}</p> : null}
        {areas.map((area) => (
          <div key={area} className="mt-6 first:mt-0">
            <h3 className="m-0 text-sm font-semibold text-fg-primary">{areaOf(ctx, area)}</h3>
            <dl className="m-0 mt-3 grid gap-x-6 gap-y-5 sm:grid-cols-2" data-figures={area}>
              {figures
                .filter((f) => f.area === area)
                .map((f) => (
                  <div key={`${f.label}-${f.value}`} className="min-w-0">
                    <dd className="m-0 font-heading text-2xl font-semibold leading-none tabular-nums text-fg-primary">
                      {n(f.value)}
                      {f.unit === "%" ? " %" : <span className="ml-1.5 font-sans text-sm font-normal text-fg-muted">{f.unit}</span>}
                    </dd>
                    <dt className="mt-1 text-sm leading-snug text-fg-secondary">{f.label}</dt>
                    <p className={CAPTION}>
                      {f.year} ·{" "}
                      <a href={f.url} rel="noreferrer" target="_blank" className="underline" title={f.quote}>
                        {f.source}
                      </a>
                      {f.note ? ` · ${f.note}` : ""}
                    </p>
                  </div>
                ))}
            </dl>
          </div>
        ))}
      </Section>

      <Section id="list" title={t.yourList}>
        {units.length === 0 ? (
          <p className="m-0 text-sm text-fg-secondary">{t.emptyList}</p>
        ) : (
          <div className="grid gap-8">
            <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3" data-list-totals>
              <div className="min-w-0">
                <dd className={STAT}>{n(a.units)}</dd>
                <dt className="mt-1 text-sm leading-snug text-fg-secondary">{t.organisations}</dt>
                {a.status.working ? <p className={CAPTION}>{s.market.working.replace("{n}", n(a.status.working))}</p> : null}
              </div>
              <div className="min-w-0">
                <dd className={STAT}>{n(a.sites)}</dd>
                <dt className="mt-1 text-sm leading-snug text-fg-secondary">{unitAfter(a.sites, t.sites)}</dt>
              </div>
              {a.sizes.map((z) => (
                <div key={z.unit} className="min-w-0">
                  <dd className={STAT}>{n(z.value)}</dd>
                  <dt className="mt-1 text-sm leading-snug text-fg-secondary">{unitWord(ctx, z.value, z.unit)}</dt>
                </div>
              ))}
            </dl>

            <div>
              <h3 className="m-0 mb-3 text-sm font-semibold text-fg-primary">{t.reach}</h3>
              <Bars label={t.reach} rows={(["phone", "website", "email", "person"] as const).map((k) => ({ key: k, label: t.reachOf[k], value: share(a.reach[k], a.units), shown: `${percent(a.reach[k], a.units)} · ${n(a.reach[k])}` }))} />
            </div>

            {main && main.top.length > 1 ? (
              <div>
                <p className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary" data-concentration>
                  {t.half.replace("{n}", n(main.half)).replace("{of}", n(a.units)).replace("{total}", n(main.total)).replace("{unit}", unitWord(ctx, main.total, main.unit))}
                </p>
                <p className="mb-4 mt-1 text-sm text-fg-secondary">{t.halfLead}</p>
                <h3 className="m-0 mb-3 text-sm font-semibold text-fg-primary">{t.largest}</h3>
                <Bars
                  label={t.largest}
                  rows={main.top.map((u) => ({ key: u.key, label: u.sites > 1 ? `${u.name} (${s.org.sites.replace("{n}", n(u.sites))})` : u.name, value: u.value, shown: `${n(u.value)} · ${percent(u.value, main.total)}`, href: orgHref(ctx, u.key) }))}
                />
              </div>
            ) : null}

            {a.regions && a.regions.rows.length > 1 ? (
              <div>
                <h3 className="m-0 mb-3 text-sm font-semibold text-fg-primary">{t.regions[a.regions.by]}</h3>
                <Bars
                  label={t.regions[a.regions.by]}
                  rows={a.regions.rows.slice(0, 10).map((r) => ({ key: r.name, label: r.name, value: main ? r.size : r.sites, shown: main && r.size ? `${n(r.size)} ${unitWord(ctx, r.size, main.unit)} · ${n(r.sites)} ${unitAfter(r.sites, t.sites)}` : `${n(r.sites)} ${unitAfter(r.sites, t.sites)}` }))}
                />
              </div>
            ) : null}

            <div>
              <h3 className="m-0 mb-3 text-sm font-semibold text-fg-primary">
                {t.sizes}
                {main ? <span className="font-normal text-fg-muted"> · {unitWord(ctx, 0, main.unit)}</span> : null}
              </h3>
              {a.bands ? <Bars label={t.sizes} rows={a.bands.map((b) => ({ key: b.label, label: b.label, value: b.sites, shown: `${n(b.sites)} ${unitAfter(b.sites, t.sites)}` }))} /> : <p className="m-0 text-sm text-fg-secondary">{t.noSize}</p>}
            </div>
          </div>
        )}
      </Section>

      {units.length > 0 ? (
        <Section id="organisations" title={`${t.list} · ${n(units.length)}`}>
          <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
            {shown.map((u) => {
              const where = u.sites.length === 1 ? u.sites[0]!.place.town : u.sites.length > 1 ? s.org.sites.replace("{n}", n(u.sites.length)) : "";
              const meta = [where, u.size ? `${n(u.size.value)} ${unitWord(ctx, u.size.value, u.size.unit)}` : ""].filter(Boolean);
              return (
                <li key={u.key} className="min-w-0" data-unit={u.key}>
                  <Link href={orgHref(ctx, u.key)} prefetch={false} className="group flex min-h-11 items-start gap-3 py-3">
                    <span className="min-w-0 flex-1">
                      <span className="block wrap-anywhere font-medium text-fg-primary group-hover:underline">{u.name}</span>
                      {meta.length ? <span className="block text-sm text-fg-secondary">{meta.join(" · ")}</span> : null}
                    </span>
                    {u.status !== "listed" ? (
                      <span className={`mt-0.5 shrink-0 rounded-control px-2 py-0.5 text-caption font-medium ring-1 ${u.status === "working" ? "text-link ring-link" : "text-fg-muted ring-border-subtle"}`}>{t.status[u.status]}</span>
                    ) : null}
                    <span aria-hidden="true" className="mt-0.5 shrink-0 text-fg-muted">
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {!all && units.length > SHOWN ? (
            <p className="mb-0 mt-4">
              <Link href={`?segment=${encodeURIComponent(profile.id)}&all=1`} prefetch={false} className={BUTTON}>
                {crm.more.replace("{n}", n(units.length))}
              </Link>
            </p>
          ) : null}
        </Section>
      ) : null}

      <Section id="add" title={t.lists} lead={t.listsLead}>
        {sources.length > 0 ? (
          <ul className="m-0 mb-5 grid list-none gap-4 p-0 text-sm">
            {sources.map((src) => (
              <li key={src.label} className="min-w-0 wrap-anywhere">
                <a href={src.url} rel="noreferrer" target="_blank" className="font-medium text-link underline underline-offset-4">
                  {src.label} ↗
                </a>
                {src.covers ? <span className="block text-fg-secondary">{src.covers}</span> : null}
                {src.terms ? (
                  <span className="block text-caption text-fg-muted">
                    {t.terms}: {src.terms}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="grid gap-5">
          <QuickAdd words={crm} segments={segments} locale={ctx.locale} primary={PRIMARY} button={BUTTON} lifted={units.length === 0} />
          <details className="group border-y border-border-subtle" open={units.length === 0} data-import>
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 py-2 text-sm font-medium text-fg-primary [&::-webkit-details-marker]:hidden">
              {CHEVRON}
              {crm.importMore}
            </summary>
            <div className="pb-6 pt-1">
              <p className="mb-4 mt-0 text-sm leading-relaxed text-fg-secondary">{crm.importLead}</p>
              <ImportForm words={crm} segments={segments} primary={PRIMARY} button={BUTTON} />
            </div>
          </details>
        </div>
      </Section>

      <Section id="words" title={t.words} lead={t.wordsLead}>
        <dl className="m-0 grid gap-3 text-sm">
          {words
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} className="min-w-0 wrap-anywhere">
                <dt className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.fields[k].replace(/\s*\(.*\)$/, "")}</dt>
                <dd className="m-0 text-fg-primary">{v}</dd>
              </div>
            ))}
        </dl>
        <details className="group mt-4 border-y border-border-subtle">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 py-2 text-sm font-medium text-fg-primary [&::-webkit-details-marker]:hidden">
            {CHEVRON}
            {t.edit}
          </summary>
          <form action={saveTypeAction} className="grid gap-3 pb-6 pt-1">
            <input type="hidden" name="id" value={profile.id} />
            <input type="hidden" name="locale" value={ctx.locale} />
            <label className="block min-w-0 text-sm text-fg-secondary">
              {t.fields.audience}
              <input name="audience" defaultValue={profile.audience ?? ""} className={FIELD} />
            </label>
            <label className="block min-w-0 text-sm text-fg-secondary">
              {t.fields.roles}
              <textarea name="roles" rows={3} defaultValue={profile.roles?.join("\n") ?? ""} className={AREA} />
            </label>
            {(["pain", "promise", "offer"] as const).map((f) => (
              <label key={f} className="block min-w-0 text-sm text-fg-secondary">
                {t.fields[f]}
                <textarea name={f} rows={3} defaultValue={profile[f] ?? ""} className={AREA} />
              </label>
            ))}
            <label className="block min-w-0 text-sm text-fg-secondary">
              {t.fields.avoid}
              <textarea name="avoid" rows={3} defaultValue={profile.avoid?.join("\n") ?? ""} className={AREA} />
            </label>
            <label className="block min-w-0 text-sm text-fg-secondary">
              {t.fields.proof}
              <input name="proof" type="url" inputMode="url" defaultValue={profile.proof ?? ""} className={FIELD} />
            </label>
            <button className={`${PRIMARY} justify-self-start`}>{t.save}</button>
          </form>
        </details>
      </Section>
    </div>
  );
}
