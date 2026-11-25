"use client";

import { useState } from "react";
import Link from "next/link";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { focusScope } from "@/lib/domain/practice/focus";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { plural } from "@/lib/i18n/plural";
import { EMPTY_STREAK, localDay, view } from "@/lib/domain/progress/streak";
import { focusStore } from "@/lib/browser/focus-store";
import { SessionLink } from "../session/links";
import { streakStore } from "@/lib/browser/streak-store";

/**
 * The home page for somebody who has been here before, signed out.
 *
 * Their practice lives in this browser, so the server cannot tell them from a
 * stranger and used to send the whole introduction again — ten thousand
 * pixels of "what is Heidi" to somebody on day six. This card appears only
 * when the browser holds practice (it renders NOTHING for a first visit, so
 * there is no flash either way), and puts their next step above everything:
 * carry on, or keep it on every device with an account.
 */
export function WelcomeBack({
  locale,
  t,
  streakT,
  signUpHref,
}: {
  locale: Locale;
  t: Dictionary["mySituations"];
  streakT: Dictionary["streak"];
  /** Null when this deployment has no accounts. */
  signUpHref: string | null;
}) {
  const ready = useStorageReady();
  const streak = useBrowserStore(streakStore);
  const focus = useBrowserStore(focusStore);
  const [now] = useState(Date.now);
  if (!ready || (!streak?.lastDay && !focus?.scenes.length)) return null;

  const v = view(streak ?? EMPTY_STREAK, localDay(new Date(now)));
  const week = plural(streakT.week, v.weekGoal, locale, { n: String(v.weekDays), goal: String(v.weekGoal) });

  return (
    <section
      aria-labelledby="welcome-back"
      data-welcome-back
      className="card-lift relative z-10 mt-6 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6"
    >
      <div className="min-w-0">
        {v.current > 0 && (
          <p className="mb-2 font-mono text-caption uppercase tracking-caps text-fg-muted">
            {plural(streakT.days, v.current, locale)}
          </p>
        )}
        <h2 id="welcome-back" className="font-heading text-title font-extrabold leading-[1.05] tracking-display text-fg-primary">
          {t.welcome}
        </h2>
        {/* The week, as cells — the same picture the signed-in panel draws, so
            a learner sees how far along they are before deciding to go on. */}
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
          <ul aria-hidden="true" className="flex gap-1">
            {Array.from({ length: v.weekGoal }, (_, i) => (
              <li key={i} className={`h-2 w-7 rounded-sm ${i < v.weekDays ? "bg-fg-primary" : "bg-border-subtle"}`} />
            ))}
          </ul>
          <p className="mb-0 text-sm text-fg-secondary">{v.weekReached ? streakT.weekReached : week}</p>
        </div>
      </div>
      {/* One filled button. The account is the quieter second: it is worth
          having, and it is not what somebody came back to do. */}
      <div className="mt-5 flex shrink-0 flex-col gap-2 sm:mt-0 sm:min-w-64">
        <SessionLink
          locale={locale}
          scope={focusScope(focus)}
          className="flex min-h-14 items-center justify-between rounded-control bg-action px-6 text-lg font-semibold text-on-action hover:opacity-90"
        >
          {t.cont}
          <span aria-hidden="true">→</span>
        </SessionLink>
        {signUpHref && (
          <Link
            href={signUpHref}
            prefetch={false}
            className="flex min-h-12 flex-col gap-1 rounded-control px-1 py-2 text-left text-sm leading-relaxed text-fg-secondary hover:text-fg-primary"
          >
            <span className="min-w-0">{t.welcomeLead}</span>
            <span className="font-medium text-fg-primary underline underline-offset-4">{t.keep} →</span>
          </Link>
        )}
      </div>
    </section>
  );
}
