"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { plural } from "@/lib/i18n/plural";
import { href } from "@/lib/i18n/routes";
import { setWeekGoal } from "@/lib/browser/streak-store";
import { sittingAsk, withAsked, type SittingAsk } from "@/lib/domain/profile/profile";
import { profileStore } from "../profile/profile-store";
import { WeekGoalChoice } from "../profile/week-goal-choice";
import { useStreakView } from "../sync/sync-stores";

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
 *   signed in     — switch the reminder on (the profile, where it needs sync),
 *                   offered once (see `ComeBack`);
 *   reminders on  — nothing more to offer.
 *
 * Who is signed in is read from the reminder setting itself: 401 is signed
 * out. One request, after the sitting, never during it.
 */
type State = "unknown" | "signedOut" | "off" | "on";

/**
 * AND THE TWO QUESTIONS THE SETUP NO LONGER ASKS, where they matter
 * (`sittingAsk` in `lib/domain/profile/profile.ts`): how many days a week,
 * and whether to be reminded. One quiet line per finished sitting, each shown
 * ONCE and closable unanswered; afterwards they are rows of the profile.
 * Which line, if any, is a rule over the stored record: nothing is analysed
 * and no model is asked.
 *
 * The reminder line was shown after every sitting for as long as reminders
 * were off. Declining it once is an answer.
 */
export function ComeBack({ tomorrow, t, streakT, locale }: { tomorrow: number; t: Dictionary["practice"]; streakT: Dictionary["streak"]; locale: Locale }) {
  const [state, setState] = useState<State>("unknown");
  // Which of the two lines this summary shows. Decided once, when the reminder
  // setting is known, and held: marking it shown must not take it off the screen.
  const [ask, setAsk] = useState<SittingAsk | "closed" | null>(null);
  const [answered, setAnswered] = useState(false);
  const goal = useStreakView().weekGoal;
  useEffect(() => {
    let live = true;
    const settle = (next: State) => {
      if (!live) return;
      setState(next);
      const due = sittingAsk(profileStore.read(), { reminders: next === "off" });
      if (!due) return;
      setAsk(due);
      profileStore.write(withAsked(profileStore.read(), due));
    };
    fetch("/api/mail/preferences")
      .then(async (res) => {
        if (res.status === 401) return settle("signedOut");
        const body = res.ok ? ((await res.json()) as { reminders?: boolean }) : null;
        settle(body?.reminders === true ? "on" : body ? "off" : "unknown");
      })
      // Offline: the weekly goal can still be asked; the reminder cannot.
      .catch(() => settle("unknown"));
    return () => {
      live = false;
    };
  }, []);

  const profile = href(locale, "profile");
  const close = (
    <button type="button" onClick={() => setAsk("closed")} className="inline-flex min-h-11 items-center text-sm text-fg-muted underline underline-offset-4 hover:text-fg-primary">
      {t.notNow}
    </button>
  );
  return (
    <div className="flex max-w-measure flex-col gap-2" data-come-back={state} data-sitting-ask={ask ?? undefined}>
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
      {ask === "rhythm" && (
        <div className="mt-2 flex flex-col gap-2">
          <p className="mb-0 text-sm leading-relaxed text-fg-secondary">{t.goalOffer}</p>
          <WeekGoalChoice
            label={t.goalOffer}
            chosen={answered ? goal : null}
            dayLabel={(n) => plural(streakT.goalDays, n, locale)}
            onChoose={(n) => {
              setWeekGoal(n);
              setAnswered(true);
            }}
          />
          {answered ? (
            <p aria-live="polite" className="mb-0 text-sm text-fg-secondary">
              {plural(streakT.goalDays, goal, locale)}
            </p>
          ) : (
            <div>{close}</div>
          )}
        </div>
      )}
      {ask === "reminders" && state === "off" && (
        <>
          <p className="mb-0 text-sm leading-relaxed text-fg-secondary">{t.remindOffer}</p>
          <div className="flex flex-wrap items-center gap-x-5">
            <Link href={profile} prefetch={false} className="inline-flex min-h-11 items-center self-start text-sm font-medium text-link underline underline-offset-4 hover:text-accent">
              {t.remindMe}
            </Link>
            {close}
          </div>
        </>
      )}
    </div>
  );
}
