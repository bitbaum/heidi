"use client";

import { useId } from "react";
import type { BillingCountry } from "@/lib/pay/billing-country";

/**
 * Where the billing address is: Switzerland, Liechtenstein, or somewhere else.
 *
 * Heidi takes payments from those two countries only for now
 * (`lib/pay/billing-country.ts`), and every checkout asks the same question
 * with this one control: a subscription, a one-time pass, a gift. Somebody
 * elsewhere is told so here, calmly, before a payment page is opened; the
 * server refuses the same request with `billing-country`.
 */
export type BillingWords = { label: string; ch: string; li: string; other: string; otherLine: string };
export type BillingChoice = BillingCountry | "other";

export function BillingCountrySelect({ value, onChange, words }: { value: BillingChoice; onChange: (value: BillingChoice) => void; words: BillingWords }) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1.5" data-billing-country={value}>
      <label htmlFor={id} className="text-sm font-medium text-fg-primary">
        {words.label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as BillingChoice)}
        className="min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <option value="CH">{words.ch}</option>
        <option value="LI">{words.li}</option>
        <option value="other">{words.other}</option>
      </select>
      {value === "other" && (
        <p role="status" className="m-0 text-sm leading-relaxed text-fg-secondary" data-billing-refused>
          {words.otherLine}
        </p>
      )}
    </div>
  );
}
