"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { intlDate } from "@/lib/i18n/dates";
import { fill } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/routes";
import { requestSync, useSyncStatus } from "../sync/sync-status";

const QUIET = "inline-flex min-h-11 items-center text-sm font-medium text-fg-primary underline underline-offset-4 hover:text-accent";

/**
 * Whether "stored with your account" is true right now.
 *
 * The line above says where progress is kept; this says how the last attempt
 * went. Until this existed, an expired session or a dropped connection stopped
 * syncing while the page went on saying everything was stored on every device.
 *
 *   ok          when it last got through, in the reader's own clock format
 *   failed      that it did not, that nothing is lost, and one tap to retry
 *   signed-out  that this browser is no longer signed in, and where to sign in
 *
 * Words and a mark, never colour alone.
 */
export function SyncStatusNote({ t }: { t: Dictionary["profile"]["sync"] }) {
  const status = useSyncStatus();
  const params = useParams<{ locale?: string }>();
  const locale = params.locale && isLocale(params.locale) ? params.locale : DEFAULT_LOCALE;

  if (status.state === "idle") return null;

  if (status.state === "ok") {
    const time = intlDate(locale, { hour: "2-digit", minute: "2-digit" }).format(new Date(status.at));
    return (
      <p data-sync-status="ok" className="mb-0 text-sm leading-relaxed text-fg-muted">
        <span aria-hidden="true">✓ </span>
        {fill(t.synced, { time })}
      </p>
    );
  }

  return (
    <p data-sync-status={status.state} role="status" className="mb-0 flex flex-wrap items-center gap-x-3 text-sm leading-relaxed text-fg-primary">
      <span>
        <span aria-hidden="true">! </span>
        {status.state === "failed" ? t.syncFailed : t.syncSignedOut}
      </span>
      {status.state === "failed" ? (
        <button type="button" onClick={requestSync} className={QUIET}>
          {t.tryAgain}
        </button>
      ) : (
        <Link href={href(locale, "sign-in")} prefetch={false} className={QUIET}>
          {t.signInAgain}
        </Link>
      )}
    </p>
  );
}
