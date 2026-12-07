"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n/locales";
import { BillingCountrySelect, type BillingChoice, type BillingWords } from "../pass/billing-country";

/**
 * Buy a Heidi Pass for somebody else: which pass, the billing country, and
 * two optional fields (their address, one line for them). POSTs to
 * `/api/pay/gift`; Stripe's page follows, and the code is shown on the
 * checkout page once it is paid.
 */
export type GiftFormWords = {
  buy: string;
  starting: string;
  failed: string;
  recipientLabel: string;
  recipientHint: string;
  messageLabel: string;
};

const FIELD =
  "min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function GiftForm({
  locale,
  options,
  words,
  billing,
  messageMax,
}: {
  locale: Locale;
  /** The passes on sale, each with its label and price already formatted. */
  options: { id: "month" | "year"; rail: "bitcoin" | "card"; label: string; price: string }[];
  words: GiftFormWords;
  billing: BillingWords;
  messageMax: number;
}) {
  const router = useRouter();
  const id = useId();
  const [plan, setPlan] = useState(options[0]?.id ?? "month");
  const [country, setCountry] = useState<BillingChoice>("CH");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buy(event: React.FormEvent) {
    event.preventDefault();
    if (busy || country === "other") return;
    setBusy(true);
    setError(null);
    try {
      const rail = options.find((o) => o.id === plan)?.rail ?? "card";
      const response = await fetch("/api/pay/gift", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan, rail, locale, billingCountry: country, recipientEmail: email, message }),
      });
      const body = (await response.json().catch(() => null)) as { id?: string; redirect?: string } | null;
      if (response.ok && body?.redirect) {
        window.location.assign(body.redirect);
        return;
      }
      if (response.ok && body?.id) {
        router.push(`/${locale}/pass/checkout/${body.id}`);
        return;
      }
      setError(words.failed);
    } catch {
      setError(words.failed);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={buy} className="flex min-w-0 flex-col gap-5" data-gift="form">
      <div role="radiogroup" className="grid grid-cols-safe gap-3 sm:grid-cols-2">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={plan === option.id}
            onClick={() => setPlan(option.id)}
            data-gift-plan={option.id}
            className={`flex min-h-11 min-w-0 flex-col gap-1 rounded-control border p-4 text-left ${plan === option.id ? "border-2 border-fg-primary" : "border-border-subtle"}`}
          >
            <span className="text-sm font-medium text-fg-secondary">{option.label}</span>
            <span className="font-heading text-2xl font-semibold text-fg-primary">{option.price}</span>
          </button>
        ))}
      </div>
      <BillingCountrySelect value={country} onChange={setCountry} words={billing} />
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-email`} className="text-sm font-medium text-fg-primary">
          {words.recipientLabel}
        </label>
        <input id={`${id}-email`} type="email" autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} className={FIELD} />
        <p className="m-0 text-sm leading-relaxed text-fg-muted">{words.recipientHint}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={`${id}-message`} className="text-sm font-medium text-fg-primary">
          {words.messageLabel}
        </label>
        <input id={`${id}-message`} type="text" maxLength={messageMax} value={message} onChange={(event) => setMessage(event.target.value)} className={FIELD} />
      </div>
      {error && (
        <p role="alert" className="m-0 text-sm leading-relaxed text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy || country === "other"}
        aria-busy={busy}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-control bg-action px-5 text-center font-semibold text-on-action hover:opacity-90 disabled:opacity-60"
      >
        {busy ? words.starting : words.buy}
      </button>
    </form>
  );
}
