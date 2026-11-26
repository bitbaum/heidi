"use client";

import { useState } from "react";
import Link from "next/link";
import { SCENE_ACTION } from "../shared/scene";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { focusScope } from "@/lib/domain/practice/focus";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { plural } from "@/lib/i18n/plural";
import { EMPTY_STREAK, localDay, view } from "@/lib/domain/progress/streak";
import { focusStore } from "@/lib/browser/focus-store";
import { fill } from "@/lib/i18n/fill";
import { SessionLink } from "../session/links";
import type { SituationKit } from "../situations/situation-kit";
import { useSituations } from "../situations/use-situations";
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
  kit,
  signUpHref,
}: {
  locale: Locale;
  t: Dictionary["mySituations"];
  streakT: Dictionary["streak"];
  /** For a run left half way: it is what «carry on» means then. */
  kit: SituationKit;
  /** Null when this deployment has no accounts. */
  signUpHref: string | null;
}) {
  const ready = useStorageReady();
  const streak = useBrowserStore(streakStore);
  const focus = useBrowserStore(focusStore);
  const [now] = useState(Date.now);
  const { open } = useSituations(kit);
  if (!ready || (!streak?.lastDay && !focus?.scenes.length)) return null;

  const v = view(streak ?? EMPTY_STREAK, localDay(new Date(now)));
  const week = plural(streakT.week, v.weekGoal, locale, { n: String(v.weekDays), goal: String(v.weekGoal) });

  return (
    <section aria-labelledby="welcome-back" data-welcome-back className="max-w-measure">
      {/* On the scene, in the place of its button: the greeting is a small
          line — the scene has the page's one headline — and the week is the
          same cells the signed-in panel draws. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 id="welcome-back" className="font-heading text-xl font-semibold tracking-display text-fg-primary">
          {t.welcome}
        </h2>
        {v.current > 0 && <p className="kicker mb-0">{plural(streakT.days, v.current, locale)}</p>}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <ul aria-hidden="true" className="flex gap-1">
          {Array.from({ length: v.weekGoal }, (_, i) => (
            <li key={i} className={`h-2 w-7 rounded-sm ${i < v.weekDays ? "bg-fg-primary" : "bg-border-subtle"}`} />
          ))}
        </ul>
        <p className="mb-0 text-sm text-fg-secondary">{v.weekReached ? streakT.weekReached : week}</p>
      </div>
      {/* One filled button. The account is the quieter second: it is worth
          having, and it is not what somebody came back to do. */}
      <div className="mt-5 flex flex-col gap-2">
        {open ? (
          <Link href={`/${locale}/situations/${open.scene}/run`} prefetch={false} className={SCENE_ACTION}>
            {fill(kit.t.continue, { title: kit.titles[open.scene] ?? open.scene })}
            <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <SessionLink locale={locale} scope={focusScope(focus)} className={SCENE_ACTION}>
            {t.cont}
            <span aria-hidden="true">→</span>
          </SessionLink>
        )}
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
