"use client";

import { useSetupDoor } from "../profile/use-setup-door";
import { useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { plural } from "@/lib/i18n/plural";
import { DISPLAY } from "@/lib/variety/display";
import { recapOf } from "@/lib/domain/practice/answer";
import { comingBack } from "@/lib/domain/practice/memory";
import type { Difficulty } from "@/lib/domain/practice/difficulty";
import type { SavedSession, SittingPlan } from "@/lib/domain/practice/resume";
import { NEW_SHOWN, newlyMet, takeaway, type Catalog } from "@/lib/domain/practice/round";
import { summarise } from "@/lib/domain/practice/session";
import { shownText } from "@/lib/domain/meaning/meaning";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { Actions, PRIMARY, SECONDARY } from "../exercises/actions";
import { Trace } from "../exercises/chrome";
import { Meaning } from "../shared/meaning";
import { useMeaning } from "../shared/use-meaning";
import { SittingCelebration } from "../practice/sitting-celebration";
import { useMemoryView } from "../sync/sync-stores";
import { CourseProgress } from "./course-progress";
import { DifficultyControl } from "./difficulty";
import { CloseLink } from "./links";

/**
 * The end of a sitting: what happened, what was new, what comes back, one
 * thing to take away, how far through the course — and ONE next step.
 *
 * It was three counts and "again". The counts stay (they are true), and the
 * rest is read from the same sitting: the questions that were new to this
 * learner, named; one of them as a sentence; tomorrow's reviews as the
 * schedule already has them. Nothing here is a score or a reward.
 *
 * ONE PRIMARY BUTTON. The next round — or, when the scope has almost nothing
 * new left, the wider sitting, said in a line above it instead of looping the
 * learner through the same questions.
 */
export function Summary({
  t,
  sessionT,
  streakT,
  levels,
  outcomes,
  session,
  plan,
  size,
  catalog,
  scopeLabel,
  widenHref,
  locale,
  closeHref,
  onRestart,
  onDifficulty,
}: {
  t: Dictionary["practice"];
  sessionT: Dictionary["session"];
  streakT: Dictionary["streak"];
  levels: Dictionary["progressBy"]["levels"];
  outcomes: SavedSession["outcomes"];
  /** The items just asked, so the misses can be named rather than counted. */
  session: readonly PracticeItem[];
  plan: SittingPlan;
  /** A full sitting's length: fewer new questions left than this is "almost all seen". */
  size: number;
  catalog: Catalog;
  /** The scope's name, when the sitting has one; and where "everything" is. */
  scopeLabel?: string;
  widenHref?: string;
  locale: Locale;
  closeHref: string;
  onRestart: () => void;
  onDifficulty: (next: Difficulty) => void;
}) {
  const f = t.fresh;
  // A newcomer's first «Fertig» opens the profile setup, once (`useSetupDoor`).
  const door = useSetupDoor(locale, closeHref);
  const summary = summarise(outcomes);
  const memory = useMemoryView();
  const [now] = useState(() => new Date());
  /** What comes back tomorrow: the schedule said out loud, as a fact about their own questions. */
  const tomorrow = comingBack(memory, now, 1);

  const isNew = [...plan.fresh, ...plan.beyond];
  const met = newlyMet(session, outcomes, isNew);
  const learned = takeaway(session, outcomes, isNew);
  /** The takeaway is one sentence, so its meaning goes through the same rule as a string. */
  const { show } = useMeaning();
  const learnedGerman = learned ? shownText(show(learned.german)) : "";
  const nearlyDone = Boolean(widenHref && scopeLabel) && plan.left < size;

  /**
   * WHICH ones to come back to, not just how many — once each: a question
   * missed on both attempts left two `wrong` outcomes.
   */
  const missed = [...new Set(outcomes.filter((o) => o.outcome === "wrong").map((o) => o.id))]
    .map((id) => session.find((item) => item.id === id))
    .filter((item): item is PracticeItem => Boolean(item));

  return (
    <div className="mt-3 rounded-control border border-border-strong bg-surface-raised p-5 sm:p-6">
      <p className="font-heading text-2xl font-semibold leading-snug tracking-display text-fg-primary">{t.doneTitle}</p>
      <div className="mt-4">
        <SittingCelebration t={streakT} locale={locale} />
      </div>

      <ul className="mt-4 flex flex-col gap-1 text-base text-fg-secondary">
        <li>
          <span className="font-heading text-lg font-semibold text-fg-primary">{summary.asked}</span> {plural(t.doneAsked, summary.asked, locale)}
        </li>
        <li>
          <span className="font-heading text-lg font-semibold text-fg-primary">{summary.right}</span> {t.doneRight}
        </li>
        {summary.again > 0 && (
          <li>
            <span className="font-heading text-lg font-semibold text-fg-primary">{summary.again}</span> {plural(t.doneAgain, summary.again, locale)}
          </li>
        )}
      </ul>

      {learned && (
        <Section title={f.learnedTitle}>
          <p className="mb-0 max-w-measure wrap-anywhere font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
            {fill(f.learned, { ...learned, german: learnedGerman })}
          </p>
        </Section>
      )}

      {met.length > 0 && (
        <Section title={`${f.newTitle} · ${met.length}`}>
          <ul className="flex flex-col gap-1.5">
            {met.slice(0, NEW_SHOWN).map((entry) => (
              <li key={entry.id} className="flex min-w-0 flex-wrap items-baseline gap-x-3">
                <span lang={DISPLAY.tag} className="wrap-anywhere font-heading text-base font-semibold text-dialect">
                  {entry.dialect}
                </span>
                {entry.german && (
                  <span lang={DISPLAY.bridgeTag} className="wrap-anywhere text-base text-fg-secondary">
                    <Meaning text={entry.german} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {missed.length > 0 && (
        <Section title={t.againTitle}>
          <ul className="flex flex-col gap-2">
            {missed.map((item) => (
              <li key={item.id} className="flex min-w-0 flex-wrap items-baseline gap-x-3">
                <span lang={DISPLAY.tag} className="wrap-anywhere font-heading text-base font-semibold text-dialect">
                  {recapOf(item).dialect}
                </span>
                {recapOf(item).german && (
                  <span lang={DISPLAY.bridgeTag} className="wrap-anywhere text-base text-fg-secondary">
                    <Meaning text={recapOf(item).german!} />
                  </span>
                )}
                <Trace item={item} compact />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {tomorrow > 0 && (
        <p className="mb-0 mt-5 max-w-measure text-sm leading-relaxed text-fg-secondary">{plural(t.dueTomorrow, tomorrow, locale)}</p>
      )}

      <CourseProgress t={f} catalog={catalog} className="mt-5 border-t border-border-subtle pt-4" />
      <DifficultyControl t={f} levels={levels} onChange={onDifficulty} className="mt-5 border-t border-border-subtle pt-4" />

      {nearlyDone && (
        <p className="mb-0 mt-5 max-w-measure text-base leading-relaxed text-fg-primary">
          {fill(f.nearlyDone, { what: scopeLabel! })}
        </p>
      )}
      <p className="mb-0 mt-5 max-w-measure text-sm leading-relaxed text-fg-muted">{t.savedHint}</p>

      <Actions>
        {nearlyDone ? (
          <Link href={widenHref!} replace className={`${PRIMARY} inline-flex items-center justify-center`}>
            {f.widen}
          </Link>
        ) : (
          <button type="button" onClick={onRestart} className={PRIMARY}>
            {f.nextRound}
          </button>
        )}
        <CloseLink href={door} className={`${SECONDARY} inline-flex items-center justify-center`}>
          {sessionT.finish}
        </CloseLink>
      </Actions>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5 border-t border-border-subtle pt-4">
      <p className="mb-2 font-mono text-caption uppercase tracking-caps text-fg-muted">{title}</p>
      {children}
    </div>
  );
}
