"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n/locales";

/**
 * The pay button, one per rail.
 *
 * Asks the server for something to pay. For Bitcoin that is an invoice, and
 * the next page draws it. For francs it is a payment page at Stripe, and the
 * buyer is sent straight there: Stripe brings them back to the checkout page
 * afterwards.
 *
 * When the server cannot make one, it says why only where the reason was
 * written for a payer (OrangeCat's own sentence). Otherwise this shows the
 * page's own words and nothing technical.
 */
export function BuyPass({
  plan,
  rail,
  locale,
  label,
  failed,
}: {
  plan: string;
  rail: "bitcoin" | "card";
  locale: Locale;
  label: string;
  failed: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buy() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/pay/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan, rail, locale }),
      });
      const body = (await response.json().catch(() => null)) as { id?: string; redirect?: string; message?: string } | null;
      if (response.ok && body?.redirect) {
        window.location.assign(body.redirect);
        return;
      }
      if (response.ok && body?.id) {
        router.push(`/${locale}/pass/checkout/${body.id}`);
        return;
      }
      setError(body?.message ? `${failed} ${body.message}` : failed);
    } catch {
      setError(failed);
    }
    setBusy(false);
  }

  return (
    <div>
      <button
        type="button"
        data-buy={rail}
        onClick={buy}
        disabled={busy}
        aria-busy={busy}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-control bg-action px-5 font-medium text-on-action hover:opacity-90 disabled:opacity-60"
      >
        {label}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm leading-relaxed text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
