"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/locales";

/**
 * «Abo verwalten»: opens Stripe's portal for this person, where they change
 * the card, switch between monthly and yearly, or cancel. Stripe brings them
 * back here. The status line above it is the server's (`plusStanding`).
 */
export function ManageSubscription({ locale, words }: { locale: Locale; words: { button: string; opening: string; failedOpen: string } }) {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");

  async function open() {
    if (state === "busy") return;
    setState("busy");
    try {
      const response = await fetch("/api/pay/portal", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ locale }) });
      const body = (await response.json().catch(() => null)) as { redirect?: string } | null;
      if (response.ok && body?.redirect) {
        window.location.assign(body.redirect);
        return;
      }
    } catch {
      // shown below
    }
    setState("failed");
  }

  return (
    <div className="mt-4 flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={open}
        disabled={state === "busy"}
        aria-busy={state === "busy"}
        data-settings="manage-subscription"
        className="inline-flex min-h-11 items-center rounded-control border border-border-strong px-5 text-sm font-medium text-fg-primary transition-colors hover:bg-fg-primary hover:text-surface-page disabled:opacity-60"
      >
        {state === "busy" ? words.opening : words.button}
      </button>
      {state === "failed" && (
        <p role="alert" className="m-0 text-sm text-danger">
          {words.failedOpen}
        </p>
      )}
    </div>
  );
}
