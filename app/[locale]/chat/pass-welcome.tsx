"use client";

import { useEffect, useState } from "react";

/**
 * «Your Heidi Pass is active until …», once, over the chat a buyer lands in
 * after paying (`/chat?pass=active`).
 *
 * A fixed card rather than a row in the chat's layout: the chat fills the
 * screen and a banner above it would push its composer off a phone. It
 * removes `?pass=active` from the address so a reload does not say it again,
 * and goes by itself after a few seconds, or by its button.
 */
export function PassWelcome({ message, dismiss }: { message: string; dismiss: string }) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has("pass")) {
      url.searchParams.delete("pass");
      window.history.replaceState(window.history.state, "", url);
    }
    const timer = setTimeout(() => setOpen(false), 12_000);
    return () => clearTimeout(timer);
  }, []);
  if (!open) return null;
  return (
    <div
      role="status"
      data-pass="welcome"
      className="fixed inset-x-4 top-20 z-50 mx-auto flex max-w-md items-start gap-3 rounded-control border border-border-strong bg-surface-page p-4 shadow-lg"
    >
      <p className="m-0 min-w-0 flex-1 text-base font-medium leading-snug text-fg-primary">{message}</p>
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
