"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { signInToKeep, signUpToKeep } from "./guest";

/**
 * After a visitor's last answer without an account (`chat/guest.ts`): one
 * friendly card, ONE button. A free account keeps this conversation (the
 * chat saves it on arrival, `keep=1`) and keeps the questions coming; the
 * quiet link is for somebody who already has one.
 *
 * Under the answer rather than over the screen: they have just been given
 * something useful, and a sheet that hid it would ask for an account by
 * taking the answer away.
 */
export function GuestPrompt({ t, locale }: { t: Dictionary["chat"]["guest"]; locale: Locale }) {
  return (
    <div data-guest-prompt className="mt-4 rounded-control border border-border-strong bg-surface-raised p-4">
      <p className="m-0 text-base font-medium text-fg-primary">{t.title}</p>
      <p className="m-0 mt-1 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.body}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link
          href={signUpToKeep(locale)}
          data-guest-sign-up
          className="inline-flex min-h-11 items-center rounded-control bg-action px-4 text-sm font-medium text-on-action no-underline"
        >
          {t.signUp}
        </Link>
        <Link href={signInToKeep(locale)} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
          {t.signIn}
        </Link>
      </div>
    </div>
  );
}
