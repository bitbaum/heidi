"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { BuyPass } from "../pass/buy-pass";

export type PeriodView = {
  id: "month" | "year";
  rail: "bitcoin" | "card";
  /** The price as the page writes it, already formatted. */
  priceText: string;
  /** Under the price: «per year», «per 30 days». */
  perText: string;
  /** What is said about how it is paid, for the rail that takes it. */
  payText: string;
  label: string;
};

export type PlansWords = {
  periodLabel: string;
  save: string;
  freeName: string;
  freeTagline: string;
  freePrice: string;
  freeCtaOut: string;
  freeCtaIn: string;
  passName: string;
  passBadge: string;
  passTagline: string;
  passBuy: string;
  passFailed: string;
  starting: string;
  soonButton: string;
  soonTitle: string;
  soonLead: string;
  emailLabel: string;
  notifyButton: string;
  notifyDone: string;
  notifyFailed: string;
  soonFine: string;
  orgName: string;
  orgTagline: string;
  orgPrice: string;
  orgCta: string;
};

const FILLED =
  "inline-flex min-h-12 w-full items-center justify-center rounded-control bg-action px-5 text-center font-semibold text-on-action hover:opacity-90 disabled:opacity-60";
const OUTLINED =
  "inline-flex min-h-12 w-full items-center justify-center rounded-control border border-border-strong px-5 text-center font-medium text-fg-primary hover:bg-fg-primary hover:text-surface-page disabled:opacity-60";

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-base leading-snug text-fg-primary">
          <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-fg-muted" />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** «Coming soon, get notified»: a button that opens one field, and sends it to our own server. */
function Notify({ locale, words }: { locale: Locale; words: PlansWords }) {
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
      <button type="button" data-plan="notify" onClick={() => setOpen(true)} className={FILLED}>
        {words.soonButton}
      </button>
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

/**
 * The three cards, and the one control that changes them: how long a pass
 * lasts. Everything it draws was decided on the server (`plansOffer`,
 * `plan-cards.ts`): this holds the choice of period and the buttons.
 *
 * ON A PHONE the Pass card comes first (`order-first`), then Free, then
 * Organisations; from `lg` up they are in a row, Free · Pass · Organisations.
 * Nothing here has a fixed width, and the grid is `grid-cols-safe` so a long
 * word cannot widen the column.
 */
export function PlansView({
  locale,
  words,
  signedIn,
  on,
  periods,
  defaultPeriod,
  savePercent,
  autoBuy,
  freeBullets,
  passBullets,
  orgBullets,
  paths,
}: {
  locale: Locale;
  words: PlansWords;
  signedIn: boolean;
  on: boolean;
  periods: PeriodView[];
  defaultPeriod: "month" | "year";
  savePercent: number | null;
  /** The period to start paying for as soon as the page is shown (back from sign-up). */
  autoBuy: "month" | "year" | null;
  freeBullets: string[];
  passBullets: string[];
  orgBullets: string[];
  paths: { plans: string; chat: string; organisations: string };
}) {
  const [period, setPeriod] = useState<"month" | "year">(defaultPeriod);
  const current = periods.find((p) => p.id === period) ?? periods[0];
  const joinPass = (id: string) => `${paths.plans}?join=${id}#join`;

  return (
    <div>
      {on && periods.length > 1 && (
        <div
          role="group"
          aria-label={words.periodLabel}
          data-plans="toggle"
          className="mx-auto mb-8 flex w-full max-w-sm rounded-control border border-border-strong p-1"
        >
          {periods.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === period}
              data-period={p.id}
              onClick={() => setPeriod(p.id)}
              className={`flex min-h-11 min-w-0 flex-1 flex-wrap items-center justify-center gap-x-2 rounded-control px-3 text-center text-sm font-medium ${
                p.id === period ? "bg-action text-on-action" : "text-fg-primary hover:bg-surface-sunk"
              }`}
            >
              <span>{p.label}</span>
              {p.id === "year" && savePercent !== null && (
                <span data-plans="save" className="text-xs font-semibold opacity-90">
                  {fill(words.save, { percent: String(savePercent) })}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <ul className="m-0 grid list-none grid-cols-safe gap-5 p-0 lg:grid-cols-3" data-plans="cards">
        <li className="flex min-w-0 flex-col gap-5 rounded-control border border-border-subtle p-6" data-plan="free">
          <div>
            <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{words.freeName}</h2>
            <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{words.freeTagline}</p>
          </div>
          <p className="m-0 font-heading text-3xl font-semibold text-fg-primary">{words.freePrice}</p>
          <Bullets items={freeBullets} />
          <div className="mt-auto">
            {signedIn ? (
              <Link href={paths.chat} className={OUTLINED} data-plan-cta="free">
                {words.freeCtaIn}
              </Link>
            ) : (
              <Link href={`${paths.plans}?join=free#join`} prefetch={false} className={OUTLINED} data-plan-cta="free">
                {words.freeCtaOut}
              </Link>
            )}
          </div>
        </li>

        <li
          className="order-first flex min-w-0 flex-col gap-5 rounded-control border-2 border-fg-primary p-6 lg:order-none"
          data-plan="pass"
        >
          <div>
            <p className="m-0 mb-2 inline-flex rounded-full bg-fg-primary px-3 py-1 text-xs font-semibold uppercase tracking-caps text-surface-page" data-plans="badge">
              {words.passBadge}
            </p>
            <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{words.passName}</h2>
            <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{words.passTagline}</p>
          </div>
          {on && current && (
            <div>
              <p className="m-0 font-heading text-3xl font-semibold text-fg-primary" data-plans="price">
                {current.priceText}
              </p>
              <p className="mb-0 mt-1 text-sm text-fg-secondary">{current.perText}</p>
              <p className="mb-0 mt-3 text-sm leading-relaxed text-fg-secondary">{current.payText}</p>
            </div>
          )}
          <Bullets items={passBullets} />
          <div className="mt-auto">
            {on && current ? (
              signedIn ? (
                <BuyPass
                  key={current.id}
                  plan={current.id}
                  rail={current.rail}
                  locale={locale}
                  label={words.passBuy}
                  busyLabel={words.starting}
                  failed={words.passFailed}
                  primary
                  autoStart={autoBuy === current.id}
                />
              ) : (
                <Link href={joinPass(current.id)} prefetch={false} className={FILLED} data-plan-cta="pass">
                  {words.passBuy}
                </Link>
              )
            ) : (
              <Notify locale={locale} words={words} />
            )}
          </div>
        </li>

        <li className="flex min-w-0 flex-col gap-5 rounded-control border border-border-subtle p-6" data-plan="organisations">
          <div>
            <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{words.orgName}</h2>
            <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{words.orgTagline}</p>
          </div>
          <p className="m-0 font-heading text-3xl font-semibold text-fg-primary">{words.orgPrice}</p>
          <Bullets items={orgBullets} />
          <div className="mt-auto">
            <Link href={paths.organisations} className={OUTLINED} data-plan-cta="organisations">
              {words.orgCta}
            </Link>
          </div>
        </li>
      </ul>
    </div>
  );
}
