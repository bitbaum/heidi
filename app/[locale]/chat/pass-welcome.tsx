"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** The notice that a plan ends was shown since this page was loaded: moving about does not bring it back. */
let endingShown = false;

/**
 * «Your Heidi Pass is active until …», once, over the chat a buyer lands in
 * after paying (`/chat?pass=active`).
 *
 * A fixed card rather than a row in the chat's layout: the chat fills the
 * screen and a banner above it would push its composer off a phone. It
 * removes `?pass=active` from the address so a reload does not say it again,
 * and goes by itself after a few seconds, or by its button.
 *
 * With `extend` it says the opposite: the plan ends in the next days, and
 * where to add time. Nothing renews, so nobody else would tell them.
 */
export function PassWelcome({ message, dismiss, extend }: { message: string; dismiss: string; extend?: { href: string; label: string } }) {
  const [open, setOpen] = useState(() => !extend || !endingShown);
  const ending = Boolean(extend);
  useEffect(() => {
    if (ending) endingShown = true;
    const url = new URL(window.location.href);
    if (url.searchParams.has("pass")) {
      url.searchParams.delete("pass");
      window.history.replaceState(window.history.state, "", url);
    }
    const timer = setTimeout(() => setOpen(false), 12_000);
    return () => clearTimeout(timer);
  }, [ending]);
  if (!open) return null;
  return (
    <div
      role="status"
      data-pass={extend ? "ending" : "welcome"}
      className="fixed inset-x-4 top-20 z-50 mx-auto flex max-w-md items-start gap-3 rounded-control border border-border-strong bg-surface-page p-4 shadow-lg"
    >
      <div className="min-w-0 flex-1">
        <p className="m-0 text-base font-medium leading-snug text-fg-primary">{message}</p>
        {extend && (
          <Link href={extend.href} prefetch={false} className="mt-3 inline-flex min-h-11 items-center rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90">
            {extend.label}
          </Link>
        )}
      </div>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="inline-flex min-h-11 shrink-0 items-center px-2 text-sm text-link underline underline-offset-4 hover:text-accent"
      >
        {dismiss}
      </button>
    </div>
  );
}
