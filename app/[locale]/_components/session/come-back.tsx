"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { plural } from "@/lib/i18n/plural";
import { href } from "@/lib/i18n/routes";

/**
 * What brings somebody back tomorrow, at the end of a sitting.
 *
 * The schedule already knows which questions come back tomorrow, and the
 * reminder mail already says so on the right evening (`lib/mail`). What was
 * missing is the way there: the count sat in small grey type at the foot of
 * the page, and a learner who is not signed in — nearly everybody — was never
 * told that their answers live only in this browser, or that a reminder
 * exists. So the count is said plainly, and under it the one step that is
 * missing for THIS person:
 *
 *   signed out    — keep the progress and get the reminder: make an account;
 *   signed in     — switch the reminder on (the profile, where it needs sync);
 *   reminders on  — nothing more to offer.
 *
 * Who is signed in is read from the reminder setting itself: 401 is signed
 * out. One request, after the sitting, never during it.
 */
type State = "unknown" | "signedOut" | "off" | "on";

export function ComeBack({ tomorrow, t, locale }: { tomorrow: number; t: Dictionary["practice"]; locale: Locale }) {
  const [state, setState] = useState<State>("unknown");
  useEffect(() => {
    let live = true;
    fetch("/api/mail/preferences")
      .then(async (res) => {
        if (!live) return;
        if (res.status === 401) return setState("signedOut");
        const body = res.ok ? ((await res.json()) as { reminders?: boolean }) : null;
        setState(body?.reminders === true ? "on" : body ? "off" : "unknown");
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  const profile = href(locale, "profile");
  return (
    <div className="flex max-w-measure flex-col gap-2" data-come-back={state}>
      {tomorrow > 0 && <p className="mb-0 text-base leading-relaxed text-fg-primary">{plural(t.dueTomorrow, tomorrow, locale)}</p>}
      {state === "signedOut" && (
        <>
          <p className="mb-0 text-sm leading-relaxed text-fg-secondary">{t.keptHere}</p>
          <Link
            href={`/${locale}/sign-up?next=${encodeURIComponent(profile)}`}
            prefetch={false}
            className="inline-flex min-h-11 items-center self-start rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised"
          >
            {t.keepProgress}
          </Link>
        </>
      )}
      {state === "off" && (
        <>
          <p className="mb-0 text-sm leading-relaxed text-fg-secondary">{t.remindOffer}</p>
          <Link href={profile} prefetch={false} className="inline-flex min-h-11 items-center self-start text-sm font-medium text-link underline underline-offset-4 hover:text-accent">
            {t.remindMe}
          </Link>
        </>
      )}
    </div>
  );
}
