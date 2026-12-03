"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { PlanPicker, type PickerPeriod, type PickerTier } from "@bitbaum/paykit/react";
import type { Locale } from "@/lib/i18n/locales";

/**
 * What /plans shows, drawn by `@bitbaum/paykit/react`'s `PlanPicker`: a
 * switch Free | Plus | Max | Own key | Organisations, Plus chosen first and
 * marked as recommended, the chosen tier's benefits, the period cards and one
 * button. The layout and the behaviour are the package's; everything here is
 * words, links and where the button goes. Every number was decided on the
 * server (`subscriptionOffer`, `plan-cards.ts`, `caps.ts`).
 */

export type SubscriptionView =
  | { on: true; periods: PickerPeriod[]; defaultPeriod: string; fine: string[] }
  | { on: false; soonPrice: string };

export type TierWords = { name: string; tagline: string; badge?: string; periodsLabel: string; benefitsLabel: string; continue: string; benefits: string[] };

export type SimpleTier = { name: string; tagline: string; price: string; per?: string; benefits: string[]; href: string; label: string };

export type NotifyWords = {
  soonButton: string;
  soonLead: string;
  emailLabel: string;
  notifyButton: string;
  notifyDone: string;
  notifyFailed: string;
  soonFine: string;
};

const FILLED =
  "inline-flex min-h-12 w-full items-center justify-center rounded-control bg-action px-5 text-center font-semibold text-on-action hover:opacity-90 disabled:opacity-60";

/** «Coming soon, get notified»: a button that opens one field, and sends it to our own server. */
function Notify({ locale, words }: { locale: Locale; words: NotifyWords }) {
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

export function PlansView({
  locale,
  label,
  plus,
  plusWords,
  max,
  maxWords,
  notifyWords,
  free,
  ownKey,
  organisations,
  paths,
}: {
  locale: Locale;
  /** What the switch chooses, for screen readers. */
  label: string;
  plus: SubscriptionView;
  plusWords: TierWords;
  max: SubscriptionView;
  maxWords: TierWords;
  notifyWords: NotifyWords;
  free: SimpleTier;
  ownKey: SimpleTier;
  organisations: SimpleTier;
  /** Where «continue» goes for a period of each tier: the review step, or sign-up first. */
  paths: { plus: Record<string, string>; max: Record<string, string> };
}) {
  const router = useRouter();
  const simple = (id: string, tier: SimpleTier): PickerTier => ({
    id,
    name: tier.name,
    tagline: tier.tagline,
    price: tier.price,
    ...(tier.per ? { per: tier.per } : {}),
    benefits: tier.benefits,
    benefitsLabel: plusWords.benefitsLabel,
    action: { kind: "link", href: tier.href, label: tier.label },
  });

  const subscription = (id: "plus" | "max", view: SubscriptionView, w: TierWords, next: Record<string, string>): PickerTier => ({
    id,
    name: w.name,
    tagline: w.tagline,
    ...(w.badge ? { badge: w.badge } : {}),
    benefits: w.benefits,
    benefitsLabel: w.benefitsLabel,
    ...(view.on
      ? {
          periods: view.periods,
          defaultPeriod: view.defaultPeriod,
          periodsLabel: w.periodsLabel,
          action: {
            kind: "button" as const,
            label: w.continue,
            onSelect: (period: string | null) => router.push(next[period ?? view.defaultPeriod] ?? next.month ?? next.year ?? ""),
          },
          fine: (
            <>
              {view.fine.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </>
          ),
        }
      : { price: view.soonPrice, action: { kind: "custom" as const, node: <Notify locale={locale} words={notifyWords} /> } }),
  });

  return (
    <PlanPicker
      label={label}
      defaultTier="plus"
      tiers={[
        simple("free", free),
        subscription("plus", plus, plusWords, paths.plus),
        subscription("max", max, maxWords, paths.max),
        simple("key", ownKey),
        simple("organisations", organisations),
      ]}
    />
  );
}
