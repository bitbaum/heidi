"use client";

import { useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { focusScope } from "@/lib/domain/practice/focus";
import { focusStore } from "@/lib/browser/focus-store";
import { todayCount } from "@/lib/domain/practice/memory";
import { plural } from "@/lib/i18n/plural";
import { fill } from "@/lib/i18n/fill";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { localDay, view } from "@/lib/domain/progress/streak";
import { SessionLink } from "../session/links";
import { openMore } from "./more-section";
import { useMemoryView, useStreakView } from "../sync/sync-stores";
import { useReview } from "../vocabulary/use-review";
import { SCENE_ACTION } from "../shared/scene";
import type { SituationKit } from "../situations/situation-kit";
import { useSituations } from "../situations/use-situations";

const BUTTON =
  `${SCENE_ACTION} mt-5 text-left`;

/** Under the one next action (L01) the day's button is outlined, not a second filled one. */
const QUIET =
  "mt-5 inline-flex min-h-11 items-center justify-between gap-3 rounded-control border border-border-strong px-5 text-left text-base font-medium text-fg-primary hover:bg-surface-page";

/**
 * The top of the personal page: what today asks of you, and ONE thing to press.
 *
 * ONE DUE LINE. It printed two — questions due, and under it words due — so
 * the first thing a learner read was a sum left for them to do. Now:
 * «Heute 35 zum Wiederholen: 6 Fragen, 29 Wörter». The questions are
 * what TODAY asks (`todayCount`, capped), not the whole pile: the pile is
 * a debt that only grew (`schedule.test.ts`).
 *
 * THE BUTTON SAYS WHAT IT STARTS. It said «Üben», the same word as the bar at
 * the foot of the screen, eight centimetres above it: two buttons, one label,
 * and no way to tell they differ. It now names the thing today is asking for
 * — «6 Fragen wiederholen» — and only falls back to a plain round when
 * nothing is due. «Frag Heidi» left this card: it is in that same bar.
 *
 * HEIDI.md §3 still holds: gain, never loss. An ended run is an invitation to
 * start, nothing counts down, and a day already practised says so.
 *
 * It WAITS FOR STORAGE, because the server cannot see this browser and the
 * first pass would otherwise tell somebody on a nine-day run to start today.
 */
export function TodayPanel({
  t,
  s,
  locale,
  dueQuestions,
  kit,
  quiet = false,
}: {
  /** Demoted under the one next action (L01): an outlined button instead of the filled one. */
  quiet?: boolean;
  t: Dictionary["streak"];
  s: Dictionary["shell"];
  locale: Locale;
  dueQuestions: Dictionary["practice"]["dueToday"];
  /** For a run left half way: finishing it is today's one thing. */
  kit: SituationKit;
}) {
  const { open } = useSituations(kit);
  const stored = useStreakView();
  const memory = useMemoryView();
  // "Practise" means this learner's own situations once they have chosen.
  const practiseScope = focusScope(useBrowserStore(focusStore));
  const review = useReview();
  const ready = useStorageReady();
  const [now] = useState(Date.now);
  const button = quiet ? QUIET : BUTTON;

  if (!ready || !review.ready) return <div className="min-h-56" aria-hidden="true" />;

  const v = view(stored, localDay(new Date(now)));
  const questions = todayCount(memory, new Date(now));
  const words = review.queue.length;
  const week = plural(t.week, v.weekGoal, locale, { n: String(v.weekDays), goal: String(v.weekGoal) });

  const due =
    questions > 0 && words > 0
      ? fill(s.dueBoth, {
          n: String(questions + words),
          questions: plural(s.questionsShort, questions, locale),
          words: plural(s.wordsShort, words, locale),
        })
      : questions > 0
        ? plural(dueQuestions, questions, locale)
        : words > 0
          ? plural(t.dueWords, words, locale)
          : t.nothingDue;

  return (
    <section aria-labelledby="today-heading">
      {/* No card: it is the first thing under the page's name, and the one
          filled button on the screen says which thing here is to be done. */}
      <p className="kicker mb-0">{t.today}</p>
      <h2 id="today-heading" className="headline mt-2 text-title">
        {v.current > 0 ? plural(t.days, v.current, locale) : t.start}
      </h2>
      <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">
        {due}
      </p>
      {v.practisedToday && <p className="mb-0 mt-1 text-sm text-fg-muted">{t.doneToday}</p>}

      {open ? (
        // Finish what was begun before anything new: the run is at its step.
        <Link href={`/${locale}/situations/${open.scene}/run`} prefetch={false} className={button}>
          {fill(kit.t.continue, { title: kit.titles[open.scene] ?? open.scene })}
          <span aria-hidden="true">→</span>
        </Link>
      ) : questions === 0 && words > 0 ? (
        // Only words are due: they are reviewed further down this page.
        <button type="button" onClick={() => openMore("words")} className={button}>
          {plural(s.reviewWords, words, locale)}
          <span aria-hidden="true">↓</span>
        </button>
      ) : (
        <SessionLink locale={locale} scope={practiseScope} className={button}>
          {questions > 0 ? plural(s.reviewQuestions, questions, locale) : s.startRound}
          <span aria-hidden="true">→</span>
        </SessionLink>
      )}

      {/* The week, as cells: filled for days practised, up to the goal. The
          goal itself is set under «Mehr» — chosen once, not read every day. */}
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <ul aria-hidden="true" className="flex gap-1">
          {Array.from({ length: v.weekGoal }, (_, i) => (
            <li key={i} className={`h-1.5 w-6 rounded-full ${i < v.weekDays ? "bg-fg-primary" : "bg-border-subtle"}`} />
          ))}
        </ul>
        <p className="mb-0 text-sm text-fg-muted">{v.weekReached ? t.weekReached : week}</p>
      </div>
    </section>
  );
}
