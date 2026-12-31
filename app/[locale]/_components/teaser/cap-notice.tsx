"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { afterSignIn } from "@/lib/domain/preferences/language";
import type { CapKind } from "@/lib/domain/spend/cap-kind";

/**
 * What a visitor sees when a free AI feature has had its share
 * (`lib/domain/spend/cap-kind.ts`), wherever it happens: one card, one main
 * button, and never the work they already have taken away.
 *
 *   guest   «Like it? Keep going for free.»: a free account, and back to
 *           this very page after signing up
 *   daily   today's share is used: tomorrow, and the way to Plus
 *   plan    a paid plan's own day is used: tomorrow, and no offer of what they hold
 *   paused  the free side rests until tomorrow; nothing to buy is pushed,
 *           because the person did nothing wrong
 */
export function CapNotice({ kind, t, locale, body }: { kind: CapKind; t: Dictionary["teaser"]; locale: Locale; /** What is used up, where it is not a day's share. */ body?: string }) {
  const here = usePathname() || href(locale, "home");
  const back = encodeURIComponent(afterSignIn(here));
  const main = "inline-flex min-h-11 items-center rounded-control bg-action px-4 text-sm font-medium text-on-action no-underline";
  const quiet = "inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent";
  return (
    <div data-cap-notice={kind} role="status" className="mt-4 rounded-control border border-border-strong bg-surface-raised p-4">
      {kind === "guest" && <p className="m-0 text-base font-medium text-fg-primary">{t.guestTitle}</p>}
      <p className={`m-0 max-w-measure text-sm leading-relaxed text-fg-secondary${kind === "guest" ? " mt-1" : ""}`}>
        {body ?? (kind === "guest" ? t.guestBody : kind === "daily" ? t.daily : kind === "plan" ? t.plan : t.paused)}
      </p>
      {kind !== "paused" && kind !== "plan" && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          {kind === "guest" ? (
            <>
              <Link href={`${href(locale, "sign-up")}?next=${back}`} data-cap-sign-up className={main}>
                {t.signUp}
              </Link>
              <Link href={`${href(locale, "sign-in")}?next=${back}`} className={quiet}>
                {t.signIn}
              </Link>
            </>
          ) : (
            <Link href={href(locale, "plans")} data-cap-plus className={main}>
              {t.plus}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
