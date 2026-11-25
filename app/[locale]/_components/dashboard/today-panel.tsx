"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { focusScope } from "@/lib/domain/practice/focus";
import { focusStore } from "@/lib/browser/focus-store";
import { dueCount } from "@/lib/domain/practice/memory";
import { plural } from "@/lib/i18n/plural";
import { fill } from "@/lib/i18n/fill";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { localDay, view } from "@/lib/domain/progress/streak";
import { SessionLink } from "../session/links";
import { openMore } from "./more-section";
import { useMemoryView, useStreakView } from "../sync/sync-stores";
import { useReview } from "../vocabulary/use-review";

const BUTTON =
  "mt-5 flex min-h-14 w-full items-center justify-between gap-3 rounded-control bg-action px-6 text-left text-lg font-semibold text-on-action hover:opacity-90 sm:inline-flex sm:w-auto sm:min-w-80";

/**
 * The top of the personal page: what today asks of you, and ONE thing to press.
 *
 * ONE DUE LINE. It printed two — questions due, and under it words due — so
 * the first thing a learner read was a sum left for them to do. Now:
 * «35 fällig: 6 Fragen, 29 Wörter».
 *
 * THE BUTTON SAYS WHAT IT STARTS. It said «Üben», the same word as the bar at
 * the foot of the screen, eight centimetres above it: two buttons, one label,
 * and no way to tell they differ. It now names the thing today is asking for
 * — «6 Fragen wiederholen» — and only falls back to a plain round when
 * nothing is due. «Heidi fragen» left this card: it is in that same bar.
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
}: {
  t: Dictionary["streak"];
  s: Dictionary["shell"];
  locale: Locale;
  dueQuestions: Dictionary["practice"]["dueToday"];
}) {
  const stored = useStreakView();
  const memory = useMemoryView();
  // "Practise" means this learner's own situations once they have chosen.
  const practiseScope = focusScope(useBrowserStore(focusStore));
  const review = useReview();
  const ready = useStorageReady();
  const [now] = useState(Date.now);

  if (!ready || !review.ready) return <div className="min-h-56" aria-hidden="true" />;

  const v = view(stored, localDay(new Date(now)));
  const questions = dueCount(memory, new Date(now));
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
    <section aria-labelledby="today-heading" className="card-lift p-5 sm:p-7">
      <p className="mb-0 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.today}</p>
      <h2 id="today-heading" className="mt-2 font-heading text-title font-extrabold leading-[1.05] tracking-display text-fg-primary">
        {v.current > 0 ? plural(t.days, v.current, locale) : t.start}
      </h2>
      <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">
        {due}
      </p>
      {v.practisedToday && <p className="mb-0 mt-1 text-sm text-fg-muted">{t.doneToday}</p>}

      {questions === 0 && words > 0 ? (
        // Only words are due: they are reviewed further down this page.
        <button type="button" onClick={() => openMore("words")} className={BUTTON}>
          {plural(s.reviewWords, words, locale)}
          <span aria-hidden="true">↓</span>
        </button>
      ) : (
        <SessionLink locale={locale} scope={practiseScope} className={BUTTON}>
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
