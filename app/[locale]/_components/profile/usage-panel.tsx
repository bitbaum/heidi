"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { plural } from "@/lib/i18n/plural";
import { href } from "@/lib/i18n/routes";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { courseOfStored } from "@/lib/course/registry";
import { currentCourse } from "@/lib/course/current";
import { focusScope } from "@/lib/domain/practice/focus";
import { todayCount } from "@/lib/domain/practice/memory";
import { answersIn } from "@/lib/domain/profile/course-map";
import { observe, type Action, type Observation } from "@/lib/domain/profile/usage";
import { daysBetween, localDay, rhythm, view } from "@/lib/domain/progress/streak";
import type { Skill } from "@/lib/variety/pack";
import { focusStore } from "@/lib/browser/focus-store";
import { openMore } from "../dashboard/more-section";
import { SessionLink } from "../session/links";
import { setWeekGoal } from "@/lib/browser/streak-store";
import { useMemoryView, useModelView, useStreakView } from "../sync/sync-stores";
import { useReview } from "../vocabulary/use-review";
import { useTakes } from "../speaking/use-takes";
import { videoStore } from "@/lib/browser/video-store";
import { ListeningSuggestion, type ListeningOffer } from "./listening-suggestion";

const ACTION =
  "mt-4 inline-flex min-h-12 items-center justify-center rounded-control border border-border-strong px-5 text-center font-medium text-fg-primary transition-colors hover:bg-surface-raised";

/**
 * «Nutze ich Heidi gut?» — the learner's rhythm against THEIR OWN goal, and
 * one observation with one thing to do.
 *
 * The rule set is `lib/domain/profile/usage.ts`; this gathers the facts and
 * says the result. They are gathered HERE, in the browser, because two of
 * them (speaking takes, listening lessons) are kept nowhere else.
 *
 * THE WEEKS ARE MARKS, NOT A CHART: five small cells, days practised over the
 * goal that week had, a check where it was reached. The week still running is
 * never shown as missed.
 *
 * ONE BUTTON, OUTLINED. The filled button on this page is today's sitting.
 */
export function UsagePanel({
  t,
  locale,
  scenes,
  firstSkill,
  listening,
}: {
  t: Dictionary["profile"]["usage"];
  locale: Locale;
  /** Every scene a sitting can be opened on, in course order. */
  scenes: readonly { id: string; title: string }[];
  /** The skill this course's pack puts first (`learner.priority`). */
  firstSkill: Skill;
  /** The listening sources that can be named when the thing to do is listen. */
  listening: ListeningOffer;
}) {
  const stored = useStreakView();
  const memory = useMemoryView();
  const model = useModelView();
  const focus = useBrowserStore(focusStore);
  const videos = useBrowserStore(videoStore);
  const { takes } = useTakes();
  const review = useReview();
  const ready = useStorageReady();
  const [now] = useState(Date.now);
  /** A goal just changed from here, so the sentence that offered it gives way to what happened. */
  const [changedTo, setChangedTo] = useState<number | null>(null);

  const facts = useMemo(() => {
    const today = localDay(new Date(now));
    const questions = todayCount(memory, new Date(now));
    const mine = focus?.scenes ?? [];
    const unstarted = scenes.filter((scene) => !model.scenes[scene.id]?.asked);
    return {
      today,
      questions,
      weeks: rhythm(stored, today),
      observation: observe({
        daysSinceLast: stored.lastDay ? daysBetween(stored.lastDay, today) : null,
        due: questions + review.queue.length,
        weeks: rhythm(stored, today),
        weekGoal: stored.weekGoal,
        answers: answersIn(model),
        listened: Object.values(videos ?? {}).filter((v) => courseOfStored(v.variety) === currentCourse().id).length,
        spoken: takes.length,
        firstSkill,
        // A situation they chose and have not started, else the next one in the course.
        nextScene: (unstarted.find((scene) => mine.includes(scene.id)) ?? unstarted[0])?.id ?? null,
      }),
    };
  }, [now, memory, model, focus, videos, takes, review.queue.length, stored, scenes, firstSkill]);

  if (!ready || !review.ready) return <div className="min-h-48" aria-hidden="true" />;

  const { weeks, observation, questions } = facts;
  // Before the first answer: five empty weeks and «nothing to say yet». The
  // week line under the day's block already says 0 of the goal; this panel
  // waits until it has something of its own.
  if (observation.id === "new") return null;
  const v = view(stored, facts.today);
  const sceneTitle = (id: string) => scenes.find((scene) => scene.id === id)?.title ?? id;

  return (
    <section aria-labelledby="usage-heading">
      <h2 id="usage-heading" className="kicker mb-3 font-normal">
        {t.title}
      </h2>
      <div className="border-t border-border-subtle pt-5">
        <ul aria-label={t.weeks} className="grid grid-cols-5 gap-2">
          {weeks.map((week) => (
            <li
              key={week.week}
              aria-label={`${week.current ? `${t.thisWeek}: ` : ""}${fill(t.week, { days: String(week.days), goal: String(week.goal) })}`}
              className={`flex min-h-12 min-w-0 flex-col items-center justify-center rounded-control border ${
                week.reached ? "border-fg-primary bg-surface-sunk" : week.current ? "border-border-strong" : "border-border-subtle"
              }`}
            >
              <span aria-hidden="true" className={`font-heading text-base font-semibold tabular-nums tracking-display ${week.days > 0 ? "text-fg-primary" : "text-fg-muted"}`}>
                {week.days}
                <span className="text-sm font-normal text-fg-muted">/{week.goal}</span>
                {week.reached && <span className="text-sm"> ✓</span>}
              </span>
            </li>
          ))}
        </ul>
        <p className="mb-0 mt-2 text-sm leading-snug text-fg-muted">
          {t.weeks}
          {v.best > v.current && v.best > 1 ? ` · ${plural(t.best, v.best, locale)}` : ""}
        </p>

        <div className="mt-4 border-t border-border-subtle pt-4">
          {changedTo !== null ? (
            <p role="status" className="mb-0 max-w-measure text-base leading-relaxed text-fg-primary">
              {plural(t.goalChanged, changedTo, locale)}
            </p>
          ) : (
            <>
              <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-primary">{sentence(observation, t, locale)}</p>
              {"action" in observation && (
                <ActionButton
                  action={observation.action}
                  raise={observation.id === "goalLow"}
                  t={t.actions}
                  locale={locale}
                  questionsDue={questions}
                  sceneTitle={sceneTitle}
                  listening={listening}
                  onGoal={(to) => {
                    setWeekGoal(to);
                    setChangedTo(to);
                  }}
                />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

/** The observation as one or two plain sentences. Never a grade: each says what happened and what would help. */
function sentence(o: Observation, t: Dictionary["profile"]["usage"], locale: Locale): string {
  switch (o.id) {
    case "pause":
      return `${plural(t.pauseDays, o.days, locale)} ${plural(t.waiting, o.due, locale)} ${t.observations.pause}`;
    case "piling":
      return `${plural(t.waiting, o.due, locale)} ${t.observations.piling}`;
    default:
      return t.observations[o.id];
  }
}

function ActionButton({
  action,
  raise,
  t,
  locale,
  questionsDue,
  sceneTitle,
  listening,
  onGoal,
}: {
  action: Action;
  raise: boolean;
  t: Dictionary["profile"]["usage"]["actions"];
  locale: Locale;
  questionsDue: number;
  sceneTitle: (id: string) => string;
  listening: ListeningOffer;
  onGoal: (to: number) => void;
}) {
  const focus = useBrowserStore(focusStore);
  switch (action.kind) {
    case "review":
      // Only saved words are due: they are reviewed further down this page.
      return questionsDue === 0 ? (
        <button type="button" onClick={() => openMore("words")} className={ACTION}>
          {t.review} ↓
        </button>
      ) : (
        <SessionLink locale={locale} scope={focusScope(focus)} className={ACTION}>
          {t.review} →
        </SessionLink>
      );
    case "round":
      return (
        <SessionLink locale={locale} scope={focusScope(focus)} className={ACTION}>
          {t.round} →
        </SessionLink>
      );
    case "scene":
      return (
        <SessionLink locale={locale} scope={{ kind: "scene", id: action.id }} className={ACTION}>
          {fill(t.scene, { scene: sceneTitle(action.id) })} →
        </SessionLink>
      );
    case "situations":
      return (
        <Link href={href(locale, "situations")} className={ACTION}>
          {t.situations} →
        </Link>
      );
    case "listen":
      return <ListeningSuggestion offer={listening} locale={locale} fallbackLabel={t.listen} className={ACTION} />;
    case "speak":
      return (
        <Link href={href(locale, "speaking")} className={ACTION}>
          {t.speak} →
        </Link>
      );
    case "goal":
      return (
        <button type="button" onClick={() => onGoal(action.to)} className={ACTION}>
          {plural(raise ? t.raise : t.lower, action.to, locale)}
        </button>
      );
  }
}
