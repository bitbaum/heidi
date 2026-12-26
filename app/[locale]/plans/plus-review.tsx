"use client";

import { useState } from "react";
import { PlanReview, type ReviewNote, type ReviewOverlap } from "@bitbaum/paykit/react";
import type { Locale } from "@/lib/i18n/locales";
import { BillingCountrySelect, type BillingChoice, type BillingWords } from "../pass/billing-country";

/**
 * The step between the plan (Plus or Max, monthly or yearly) and Stripe's page, drawn by paykit's
 * `PlanReview`. Heidi's part: which terms exist (one: that it renews; Heidi
 * has no terms-of-service page to link, so none is invented), which opt-in
 * (the practice reminders that already exist), and the two calls: subscribe,
 * or open the portal for a plan the person already holds.
 */
export function PlusReview({
  locale,
  plan,
  rail,
  words,
  summary,
  notes,
  account,
  reminders,
  overlap,
  backHref,
  billing,
}: {
  locale: Locale;
  /** The plan being taken out: `plus-month`, `max-year`, … */
  plan: string;
  /** Where it is paid: Stripe (renews, so the box about that is asked) or OrangeCat (paid once). */
  rail: "stripe" | "orangecat";
  words: {
    step: string;
    title: string;
    termRenew: string;
    termReminders: string;
    requiredHint: string;
    confirm: string;
    starting: string;
    back: string;
    failed: string;
    manage: string;
    opening: string;
    manageFailed: string;
  };
  summary: { name: string; price: string; per: string; detail?: string; tax: string };
  notes: { id: string; icon: string; title: string; line: string; more?: string; link?: { href: string; label: string } }[];
  account: { label: string; value: string; hint: string } | null;
  /** Offer the practice reminders by email: only where mail is sent and they are not on yet. */
  reminders: boolean;
  overlap: { title: string; body: string; manageable: boolean } | null;
  backHref: string;
  /** The billing-country question (Switzerland and Liechtenstein only), asked above the review. */
  billing: BillingWords;
}) {
  const [error, setError] = useState<string | null>(null);
  const [country, setCountry] = useState<BillingChoice>("CH");

  async function go(path: string, body: unknown, failed: string) {
    setError(null);
    try {
      const response = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const answer = (await response.json().catch(() => null)) as { redirect?: string } | null;
      if (response.ok && answer?.redirect) {
        window.location.assign(answer.redirect);
        // Stay busy while the browser leaves.
        await new Promise(() => undefined);
      }
      setError(failed);
    } catch {
      setError(failed);
    }
  }

  const reviewNotes: ReviewNote[] = notes.map((note) => ({
    id: note.id,
    icon: note.icon,
    title: note.title,
    line: note.line,
    ...(note.more || note.link
      ? {
          more: (
            <>
              {note.more && <p>{note.more}</p>}
              {note.link && (
                <p>
                  <a href={note.link.href} className="underline underline-offset-4">
                    {note.link.label}
                  </a>
                </p>
              )}
            </>
          ),
        }
      : {}),
  }));

  const overlapView: ReviewOverlap | null = overlap
    ? {
        title: overlap.title,
        body: overlap.body,
        ...(overlap.manageable
          ? { manage: { label: words.manage, busyLabel: words.opening, onSelect: () => go("/api/pay/portal", { locale }, words.manageFailed) } }
          : {}),
      }
    : null;

  return (
    <div className="flex min-w-0 flex-col gap-6">
    <div className="mx-auto w-full max-w-[34rem]">
      <BillingCountrySelect value={country} onChange={setCountry} words={billing} />
    </div>
    <PlanReview
      step={words.step}
      title={words.title}
      summary={summary}
      notes={reviewNotes}
      {...(account ? { account } : {})}
      terms={[
        ...(rail === "stripe" ? [{ id: "renew", label: words.termRenew, required: true }] : []),
        ...(reminders ? [{ id: "reminders", label: words.termReminders, required: false }] : []),
      ]}
      requiredHint={words.requiredHint}
      confirm={{
        label: words.confirm,
        busyLabel: words.starting,
        onConfirm: async (accepted) => {
          // Somebody billed elsewhere is told so, and no payment page is opened.
          if (country === "other") return setError(billing.otherLine);
          return go(
            rail === "orangecat" ? "/api/pay/orangecat" : "/api/pay/subscribe",
            {
              plan,
              locale,
              billingCountry: country,
              accepted: { renew: accepted.renew === true },
              reminders: accepted.reminders === true,
              tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
            words.failed,
          );
        },
      }}
      back={{ label: words.back, href: backHref }}
      overlap={overlapView}
      error={error}
    />
    </div>
  );
}
