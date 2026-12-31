"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n/locales";
import { PlanArt, type PlanArtId } from "./plan-art";

/**
 * What /plans shows: THREE PLANS SIDE BY SIDE (Free, Plus, Max), the table
 * that compares them row by row, and under it the other ways to use Heidi
 * (a key of one's own, an organisation, a one-time pass).
 *
 * G, 2026-12-06: "it looks like there are five different plans, even though
 * that's not the case. There are three plans … the other ones are not really
 * plans … comparing three paid plans on the same screen is probably better
 * than switching between them, at least on the computer." It was paykit's
 * `PlanPicker`: one switch of five tabs, one tier visible at a time. Its
 * shape is one tier per screen, so the columns are drawn here; the review
 * step before Stripe is still paykit's (`plus-review.tsx`).
 *
 * ONE SWITCH FOR THE PERIOD, above the columns: yearly first, monthly beside
 * it, and both paid columns follow it, so two prices are always compared for
 * the same period.
 *
 * THE YEARLY PRICE IS SAID PER MONTH, large, with the year's total under it
 * and what it saves beside it; «Cancel anytime» stands under each paid
 * button, and what all three plans share is ONE list under the columns
 * (owner, 2026-12-06).
 *
 * A PRICE IS NOT A SALE. A paid column shows its price whenever it has one;
 * its button opens the review step only while a checkout can be opened
 * (`buyable`). Otherwise the button is «Coming soon» with the notify form.
 *
 * Every number was decided on the server (`subscriptionOffer`,
 * `plan-compare.ts`, `caps.ts`); this file holds no price and no count.
 *
 * THE THREE BUTTONS SIT ON ONE LINE (G, 2026-12-06: the Free button stood
 * higher than the two paid ones, because Free has no «Cancel anytime» and no
 * second price line). From `lg` the three cards share SIX ROWS: the columns'
 * grid names them and every card is a `subgrid` over all six, so a row is as
 * tall as its tallest card and the same part of each card starts on the same
 * line: picture, name, price, button, the line under the button, the list.
 * Free fills the line under its button with «Always free», so no row is
 * empty in one card and full in the next. `plans-layout.test.ts` pins this.
 *
 * THE ONE-TIME PASS IS A LINK, NOT A CARD: «Pay once instead», under the
 * three plans, to the section that sells it. A fourth card read as a fourth
 * plan.
 *
 * WIDTHS. One column on a phone, three from `lg`, on `grid-cols-safe` so a
 * long word cannot widen a track (AGENTS.md, layout rule 1). The table is a
 * real table from `md`; below it each row is its own small block with the
 * three plans named, because four columns do not fit 390 px.
 */

export type ViewPeriod = { id: string; label: string; price: string; per: string; highlight?: string; detail?: string; badge?: string };

export type SubscriptionView =
  | { on: true; periods: ViewPeriod[]; defaultPeriod: string; fine: string[]; buyable: boolean; /** Paid once: the holder can buy more time, with this on the button. */ extend?: string }
  | { on: false; soonPrice: string };

export type TierWords = { name: string; tagline: string; badge?: string; periodsLabel: string; benefitsLabel: string; continue: string; benefits: string[] };

export type SimpleTier = { name: string; tagline: string; price: string; per?: string; benefits: string[]; href: string; label: string };

export type CompareCell = { text: string; tone: "yes" | "no" | "value" };
export type CompareView = {
  title: string;
  lead: string;
  feature: string;
  note: string;
  plans: [string, string, string];
  rows: { id: string; label: string; cells: [CompareCell, CompareCell, CompareCell] }[];
};

export type PlanId = "free" | "plus" | "max";

export type NotifyWords = {
  soonButton: string;
  soonLead: string;
  /** Where "coming soon" stands: its item on the roadmap. A promise without that link is only a promise. */
  roadmap?: { href: string; label: string };
  emailLabel: string;
  notifyButton: string;
  notifyDone: string;
  notifyFailed: string;
  soonFine: string;
};

const FILLED =
  "inline-flex min-h-12 w-full items-center justify-center rounded-control bg-action px-5 text-center font-semibold text-on-action hover:opacity-90 disabled:opacity-60";

/** «Coming soon, get notified»: a button that opens one field, and sends it to our own server. */
export function Notify({ locale, words }: { locale: Locale; words: NotifyWords }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "failed">("idle");

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (state === "busy" || !email.trim()) return;
    setState("busy");
    try {
      const response = await fetch("/api/plans/notify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, locale }),
      });
      setState(response.ok ? "done" : "failed");
    } catch {
      setState("failed");
    }
  }

  if (!open) {
    return (
      <>
        <button type="button" data-plan="notify" onClick={() => setOpen(true)} className={FILLED}>
          {words.soonButton}
        </button>
        {words.roadmap && (
          <Link
            href={words.roadmap.href}
            data-plan="soon-roadmap"
            className="inline-flex min-h-11 items-center justify-center text-sm text-link underline underline-offset-4 hover:text-accent"
          >
            {words.roadmap.label}
          </Link>
        )}
      </>
    );
  }
  if (state === "done") {
    return (
      <p role="status" className="m-0 rounded-control border border-border-strong p-3 text-sm leading-relaxed text-fg-primary">
        {words.notifyDone}
      </p>
    );
  }
  return (
    <form onSubmit={send} className="flex min-w-0 flex-col gap-3" data-plan="notify-form">
      <p className="m-0 text-sm leading-relaxed text-fg-secondary">{words.soonLead}</p>
      <label htmlFor={id} className="text-sm font-medium text-fg-primary">
        {words.emailLabel}
      </label>
      <input
        id={id}
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      {state === "failed" && (
        <p role="alert" className="m-0 text-sm text-danger">
          {words.notifyFailed}
        </p>
      )}
      <button type="submit" disabled={state === "busy"} aria-busy={state === "busy"} className={FILLED}>
        {words.notifyButton}
      </button>
      <p className="m-0 text-sm leading-relaxed text-fg-muted">{words.soonFine}</p>
    </form>
  );
}

const OUTLINED =
  "inline-flex min-h-12 w-full items-center justify-center rounded-control border border-border-strong px-5 text-center font-semibold text-fg-primary hover:bg-fg-primary hover:text-surface-page";

const CHECK = (
  <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" className="mt-1 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3.5 8.5l3 3 6-7" />
  </svg>
);

export function PlansView({
  locale,
  label,
  plus,
  plusWords,
  max,
  maxWords,
  notifyWords,
  free,
  paths,
  current,
  yourPlan,
  vibes,
  cancelAnytime,
  alwaysFree,
  once,
  every,
  compare,
  otherTitle,
  otherLead,
  other,
  children,
}: {
  locale: Locale;
  /** What the period switch chooses, for screen readers. */
  label: string;
  plus: SubscriptionView;
  plusWords: TierWords;
  max: SubscriptionView;
  maxWords: TierWords;
  notifyWords: NotifyWords;
  free: SimpleTier;
  /** Where «continue» goes for a period of each tier: the review step, or sign-up first. */
  paths: { plus: Record<string, string>; max: Record<string, string> };
  /** The plan this person holds, when they are signed in and it is one of the three. */
  current: PlanId | null;
  yourPlan: string;
  /** One short line over each plan's name: who it is for. */
  vibes: Record<PlanId, string>;
  /** Under a paid plan's button. */
  cancelAnytime: string;
  /** Under Free's button, where the paid plans say «Cancel anytime». */
  alwaysFree: string;
  /** The one-time pass, as one line and a link to its section; null where the plans themselves are paid once. */
  once: { line: string; label: string; href: string } | null;
  /** What Free already has, said ONCE for all three plans. */
  every: { title: string; items: readonly string[] };
  compare: CompareView;
  otherTitle: string;
  otherLead: string;
  /** Not plans: a key of one's own, an organisation. */
  other: { id: PlanArtId; tier: SimpleTier }[];
  /** Under the other ways: the one-time pass's own section, the gift link. */
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const id = useId();
  // The periods both paid plans can be compared on, the first one's default first: yearly.
  const views = [plus, max].filter((v): v is Extract<SubscriptionView, { on: true }> => v.on);
  const periodIds = [...new Set(views.flatMap((v) => [v.defaultPeriod, ...v.periods.map((p) => p.id)]))];
  const [period, setPeriod] = useState(periodIds[0] ?? "year");
  const periodLabel = (pid: string) => views.flatMap((v) => v.periods).find((p) => p.id === pid)?.label ?? pid;

  const paid = (tier: "plus" | "max", view: SubscriptionView, w: TierWords, next: Record<string, string>) => {
    const shown = view.on ? (view.periods.find((p) => p.id === period) ?? view.periods[0]) : undefined;
    return (
      <Column
        key={tier}
        id={tier}
        name={w.name}
        tagline={w.tagline}
        vibe={vibes[tier]}
        badge={w.badge}
        current={current === tier}
        yourPlan={yourPlan}
        benefits={w.benefits}
        benefitsLabel={w.benefitsLabel}
        price={
        shown ? (
          <div data-plan-price={shown.id}>
            <p className="m-0 flex flex-wrap items-baseline gap-x-2">
              <span className="font-heading text-4xl font-bold tracking-display text-fg-primary">{shown.price}</span>
              <span className="text-base text-fg-secondary">{shown.per}</span>
            </p>
            {/* The saving stands beside the year's price it is about: beside the big figure it fell onto a line of its own on a phone. */}
            <p className="m-0 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm leading-snug text-fg-secondary">
              {shown.highlight && <span className="w-full font-medium text-fg-primary">{shown.highlight}</span>}
              {shown.detail}
              {shown.badge && <span className="rounded-full bg-action px-2.5 py-0.5 font-semibold text-on-action">{shown.badge}</span>}
            </p>
          </div>
        ) : (
          <p className="m-0 font-heading text-2xl font-semibold text-fg-primary">{view.on ? "" : view.soonPrice}</p>
        )
        }
        action={
          current === tier && !(view.on && view.buyable && view.extend) ? null : view.on && view.buyable && shown ? (
            <button type="button" data-plan-action={tier} className={FILLED} onClick={() => router.push(next[shown.id] ?? next.year ?? next.month ?? "")}>
              {(current === tier && view.extend) || w.continue}
            </button>
          ) : (
            <Notify locale={locale} words={notifyWords} />
          )
        }
        under={
          <>
            <p className="m-0 text-center text-sm text-fg-muted" data-plan-cancel>
              {cancelAnytime}
            </p>
            {view.on && view.buyable && (
              <div className="mt-3 flex flex-col gap-1 text-sm leading-relaxed text-fg-muted">
                {view.fine.map((line) => (
                  <p key={line} className="m-0">
                    {line}
                  </p>
                ))}
              </div>
            )}
          </>
        }
      />
    );
  };

  return (
    <div data-plans="view" className="min-w-0">
      {periodIds.length > 1 && (
        <div role="radiogroup" aria-label={label} className="mx-auto mb-8 flex w-fit max-w-full gap-1 rounded-full border border-border-subtle p-1" data-plans="period">
          {periodIds.map((pid) => (
            <button
              key={pid}
              type="button"
              role="radio"
              aria-checked={period === pid}
              onClick={() => setPeriod(pid)}
              className={`min-h-11 rounded-full px-5 text-base font-medium transition-colors ${period === pid ? "bg-action text-on-action" : "text-fg-secondary hover:text-fg-primary"}`}
            >
              {periodLabel(pid)}
            </button>
          ))}
        </div>
      )}

      <div className={COLUMNS} data-plans="columns">
        <Column
          id="free"
          name={free.name}
          tagline={free.tagline}
          vibe={vibes.free}
          current={current === "free"}
          yourPlan={yourPlan}
          benefits={free.benefits}
          benefitsLabel={plusWords.benefitsLabel}
          price={
            <div>
              <p className="m-0 font-heading text-4xl font-bold tracking-display text-fg-primary">{free.price}</p>
              {free.per && <p className="m-0 mt-1 text-sm leading-snug text-fg-secondary">{free.per}</p>}
            </div>
          }
          action={
            current === "free" ? null : (
              <Link href={free.href} className={OUTLINED} data-plan-action="free">
                {free.label}
              </Link>
            )
          }
          under={
            <p className="m-0 text-center text-sm text-fg-muted" data-plan-always-free>
              {alwaysFree}
            </p>
          }
        />
        {paid("plus", plus, plusWords, paths.plus)}
        {paid("max", max, maxWords, paths.max)}
      </div>

      {/* The one-time pass: a link under the plans, never a fourth card. */}
      {once && (
        <p className="mx-auto mb-0 mt-6 max-w-measure text-center text-base leading-relaxed text-fg-secondary" data-plans="once-link">
          {once.line}{" "}
          <a href={once.href} className="font-medium text-link underline underline-offset-4 hover:text-accent">
            {once.label}
          </a>
        </p>
      )}

      {/* ONE list of what every plan has, so the three columns need not repeat it. */}
      <section aria-labelledby={`${id}-every`} className="mt-10 rounded-card border border-border-subtle p-5 sm:p-6" data-plans="every">
        <h2 id={`${id}-every`} className="m-0 font-heading text-xl font-semibold leading-snug text-fg-primary">
          {every.title}
        </h2>
        <ul className="m-0 mt-4 grid list-none grid-cols-safe gap-x-8 gap-y-2 p-0 text-base leading-snug text-fg-primary md:grid-cols-2 lg:grid-cols-3">
          {every.items.map((item) => (
            <li key={item} className="flex min-w-0 gap-2">
              {CHECK}
              <span className="min-w-0">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby={`${id}-compare`} className="mt-16" data-plans="compare">
        <h2 id={`${id}-compare`} className="subhead">
          {compare.title}
        </h2>
        <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{compare.lead}</p>

        {/* From `md`: one table, the three plans as columns. */}
        <table className="mt-6 hidden w-full table-fixed border-collapse text-left md:table">
          <thead>
            <tr className="border-b border-border-strong">
              <th scope="col" className="w-[34%] py-3 pr-4 font-mono text-caption font-normal uppercase tracking-caps text-fg-muted">
                {compare.feature}
              </th>
              {compare.plans.map((name, i) => (
                <th key={name} scope="col" className={`py-3 pr-4 font-heading text-lg font-semibold ${current === PLAN_IDS[i] ? "text-fg-primary underline decoration-2 underline-offset-8" : "text-fg-primary"}`}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compare.rows.map((row) => (
              <tr key={row.id} className="border-b border-border-subtle align-top" data-compare-row={row.id}>
                <th scope="row" className="py-3 pr-4 text-base font-medium leading-snug text-fg-primary">
                  {row.label}
                </th>
                {row.cells.map((cell, i) => (
                  <td key={PLAN_IDS[i]} className="py-3 pr-4 text-base leading-snug">
                    <CellText cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {/* Below `md`: a row is a small block, each plan named beside its value. */}
        <ul className="m-0 mt-6 flex list-none flex-col p-0 md:hidden">
          {compare.rows.map((row) => (
            <li key={row.id} className="border-b border-border-subtle py-4">
              <p className="m-0 text-base font-medium leading-snug text-fg-primary">{row.label}</p>
              <dl className="m-0 mt-2 grid grid-cols-[minmax(0,5.5rem)_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm leading-snug">
                {row.cells.map((cell, i) => (
                  <div key={PLAN_IDS[i]} className="contents">
                    <dt className="text-fg-muted">{compare.plans[i]}</dt>
                    <dd className="m-0">
                      <CellText cell={cell} />
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
        <p className="mb-0 mt-4 max-w-measure text-sm leading-relaxed text-fg-muted">{compare.note}</p>
      </section>

      <section aria-labelledby={`${id}-other`} className="mt-16" data-plans="other">
        <h2 id={`${id}-other`} className="subhead">
          {otherTitle}
        </h2>
        <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{otherLead}</p>
        <ul className="m-0 mt-6 grid list-none grid-cols-safe gap-5 p-0 md:grid-cols-2">
          {other.map(({ id: art, tier }) => (
            <li key={art} className="flex min-w-0 flex-col gap-3 rounded-card border border-border-subtle p-5" data-other={art}>
              {/* At 320px an 80px drawing left the title 142px and «Organisationen»
                  needs 149 (layout audit, 2026-12-14): the drawing gives way on a phone. */}
              <div className="flex items-center gap-4">
                <span className="w-14 shrink-0 text-fg-primary sm:w-20">
                  <PlanArt id={art} />
                </span>
                <div className="min-w-0">
                  <h3 className="m-0 font-heading text-xl font-semibold leading-snug text-fg-primary">{tier.name}</h3>
                  <p className="m-0 mt-0.5 text-sm font-medium text-fg-secondary">
                    {tier.price}
                    {tier.per ? ` ${tier.per}` : ""}
                  </p>
                </div>
              </div>
              <p className="m-0 text-base leading-relaxed text-fg-secondary">{tier.tagline}</p>
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm leading-snug text-fg-primary">
                {tier.benefits.map((benefit) => (
                  <li key={benefit} className="flex min-w-0 gap-2">
                    {CHECK}
                    <span className="min-w-0">{benefit}</span>
                  </li>
                ))}
              </ul>
              <Link href={tier.href} className="mt-auto inline-flex min-h-11 items-center text-base font-medium text-link underline underline-offset-4 hover:text-accent">
                {tier.label} →
              </Link>
            </li>
          ))}
        </ul>
        {children}
      </section>
    </div>
  );
}

const PLAN_IDS = ["free", "plus", "max"] as const satisfies readonly PlanId[];

/**
 * The three cards' shared rows, from `lg`: picture, name, price, button, the
 * line under the button, then the list, which takes what is left. Below `lg`
 * the cards stack and each is its own column of parts.
 */
export const PLAN_ROWS = 6;
const COLUMNS = "grid grid-cols-safe items-stretch gap-5 lg:grid-cols-3 lg:grid-rows-[repeat(5,auto)_1fr]";
/** A card spans all six rows and lays its six parts on them (`subgrid`), in one track that a long word cannot widen. */
const CARD_ROWS = "lg:row-span-6 lg:grid lg:grid-cols-[minmax(0,1fr)] lg:grid-rows-subgrid";

/** One plan, as SIX PARTS in a fixed order (`PLAN_ROWS`): picture, name, price, button, the line under it, what is in it. */
function Column({
  id,
  name,
  tagline,
  vibe,
  badge,
  current,
  yourPlan,
  benefits,
  benefitsLabel,
  price,
  action,
  under,
}: {
  id: PlanId;
  name: string;
  tagline: string;
  vibe: string;
  badge?: string | undefined;
  current: boolean;
  yourPlan: string;
  benefits: string[];
  benefitsLabel: string;
  price: React.ReactNode;
  /** The button; nothing for the plan this person holds (the row stays, empty). */
  action: React.ReactNode;
  /** One line under the button: «Cancel anytime», or «Always free». */
  under: React.ReactNode;
}) {
  return (
    <article
      data-plan={id}
      data-current={current || undefined}
      className={`relative flex min-w-0 flex-col gap-5 rounded-card border p-5 sm:p-6 ${CARD_ROWS} ${current ? "border-2 border-fg-primary" : badge ? "border-border-strong" : "border-border-subtle"}`}
    >
      <div className="flex items-start justify-between gap-3" data-plan-row="art">
        <span className="w-24 shrink-0 text-fg-primary sm:w-28">
          <PlanArt id={id} />
        </span>
        {current ? (
          <p role="status" className="m-0 rounded-full bg-action px-3 py-1 text-sm font-semibold text-on-action" data-plan-current>
            {yourPlan}
          </p>
        ) : (
          badge && <p className="m-0 rounded-full border border-border-strong px-3 py-1 text-sm font-medium text-fg-primary">{badge}</p>
        )}
      </div>
      <div className="min-w-0" data-plan-row="name">
        <p className="kicker m-0">{vibe}</p>
        <h2 className="m-0 mt-1 font-heading text-3xl font-bold tracking-display text-fg-primary">{name}</h2>
        <p className="m-0 mt-2 text-base leading-relaxed text-fg-secondary">{tagline}</p>
      </div>
      <div className="min-w-0" data-plan-row="price">
        {price}
      </div>
      <div className="min-w-0" data-plan-row="action">
        {action}
      </div>
      <div className="-mt-2 min-w-0" data-plan-row="under">
        {under}
      </div>
      <div className="min-w-0" data-plan-row="list">
        <h3 className="m-0 font-mono text-caption font-normal uppercase tracking-caps text-fg-muted">{benefitsLabel}</h3>
        <ul className="m-0 mt-2 flex list-none flex-col gap-2 p-0 text-base leading-snug text-fg-primary">
          {benefits.map((benefit) => (
            <li key={benefit} className="flex min-w-0 gap-2">
              {CHECK}
              <span className="min-w-0">{benefit}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function CellText({ cell }: { cell: CompareCell }) {
  if (cell.tone === "no") return <span className="text-fg-muted">{cell.text}</span>;
  return <span className={cell.tone === "yes" ? "font-medium text-fg-primary" : "text-fg-primary"}>{cell.text}</span>;
}
