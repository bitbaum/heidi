"use client";

import { useEffect, useRef, useState } from "react";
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
  primary = true,
  autoStart = false,
  busyLabel,
}: {
  plan: string;
  rail: "bitcoin" | "card";
  locale: Locale;
  label: string;
  failed: string;
  /** The one filled button of the screen; the others are outlined. */
  primary?: boolean;
  /**
   * Start the checkout as soon as this is shown, once: for somebody who just
   * signed up from /plans for this pass and comes back to pay, so the way
   * from the plan to the invoice has no second "buy" to find.
   */
  autoStart?: boolean;
  /** What the button says while the invoice is being made. */
  busyLabel?: string;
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

  const started = useRef(false);
  useEffect(() => {
    if (!autoStart || started.current) return;
    started.current = true;
    void buy();
    // `buy` only reads props that do not change while this is mounted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  return (
    <div>
      <button
        type="button"
        data-buy={rail}
        onClick={buy}
        disabled={busy}
        aria-busy={busy}
        className={`inline-flex min-h-11 w-full items-center justify-center rounded-control px-5 font-medium disabled:opacity-60 ${
          primary
            ? "bg-action text-on-action hover:opacity-90"
            : "border border-border-strong text-fg-primary hover:bg-fg-primary hover:text-surface-page"
        }`}
      >
        {busy && busyLabel ? busyLabel : label}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm leading-relaxed text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
