"use client";

import { useSetupDoor } from "../profile/use-setup-door";
import { useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { plural } from "@/lib/i18n/plural";
import { useDisplay } from "../course/use-display";
import { recapOf } from "@/lib/domain/practice/answer";
import { comingBack } from "@/lib/domain/practice/memory";
import type { Difficulty } from "@/lib/domain/practice/difficulty";
import type { SavedSession, SittingPlan } from "@/lib/domain/practice/resume";
import { NEW_SHOWN, newlyMet, takeaway, type Catalog } from "@/lib/domain/practice/round";
import type { Scope } from "@/lib/domain/practice/scope";
import { summarise } from "@/lib/domain/practice/session";
import { shownText } from "@/lib/domain/meaning/meaning";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { Trace } from "../exercises/chrome";
import { Ending, EndingPart, ENDING_PRIMARY, ENDING_QUIET } from "../shared/ending";
import { Meaning } from "../shared/meaning";
import { useMeaning } from "../shared/use-meaning";
import { SittingCelebration } from "../practice/sitting-celebration";
import { useMemoryView } from "../sync/sync-stores";
import { CourseProgress } from "./course-progress";
import { TopicProgress } from "./topic-progress";
import { ComeBack } from "./come-back";
import { DifficultyControl } from "./difficulty";
import { CloseLink } from "./links";
import { NextSituationMark } from "../situations/next-situation";
import type { SituationKit } from "../situations/situation-kit";
import { RolePlayLink, SceneFlow } from "../situations/scene-flow";
import { useNextSituation } from "../situations/use-situations";
import { ChallengeLink } from "../play/challenge-link";

/** Everything that is not the next step: a quiet link under the fold. */
const ONWARD = "inline-flex min-h-11 items-center text-base text-link underline underline-offset-4 hover:text-accent";

/**
 * The end of a sitting: what happened, what was new, what comes back, one
 * thing to take away, how far through the course — and ONE next step.
 *
 * It was three counts and "again". The counts stay (they are true), and the
 * rest is read from the same sitting: the questions that were new to this
 * learner, named; one of them as a sentence; tomorrow's reviews as the
 * schedule already has them. Nothing here is a score or a reward.
 *
 * ONE PRIMARY BUTTON. When there is a situation that is this learner's next
 * step — one they began, one that is due, one they chose or the warm-up
 * pointed at (`useNextSituation`) — the sitting hands over to it, named with
 * its reason, and another round is the quiet line under the fold. Otherwise
 * the next round — or, when the scope has almost nothing new left, the wider
 * sitting, said in a line above it instead of looping the learner through
 * the same questions.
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
  groupNames,
  scope,
  scopeLabel,
  widenHref,
  locale,
  closeHref,
  onRestart,
  onDifficulty,
  kit,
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
  /** The vocabulary groups' names, for «how much of this topic is left». */
  groupNames: Readonly<Record<string, string>>;
  /** What the sitting was opened on: its topic leads «This topic». */
  scope?: Scope;
  /** The scope's name, when the sitting has one; and where "everything" is. */
  scopeLabel?: string;
  widenHref?: string;
  locale: Locale;
  closeHref: string;
  onRestart: () => void;
  onDifficulty: (next: Difficulty) => void;
  /** What the hand-over to a situation is read from. */
  kit: SituationKit;
}) {
  const display = useDisplay();
  const f = t.fresh;
  const onward = useNextSituation(kit, { own: true });
  // A newcomer's first «Fertig» opens the profile setup, once (`useSetupDoor`).
  const door = useSetupDoor(locale, closeHref);
  /** The situation this round was about, when it was about one. */
  const scene = scope?.kind === "scene" && scope.id in kit.titles ? scope.id : null;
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

  const count = [
    // «8/10 correct»: the round's score first, as one number (owner, 2026-12-06).
    fill(t.doneScore, { right: String(summary.right), total: String(summary.asked) }),
    summary.again > 0 && `${summary.again} ${plural(t.doneAgain, summary.again, locale)}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Ending
      title={t.doneTitle}
      line={count}
      mark={
        <div className="flex flex-col gap-6">
          <SittingCelebration t={streakT} locale={locale} />
          {onward && <NextSituationMark title={onward.title} why={onward.next.why} t={kit.t} />}
        </div>
      }
      // ONE filled button after a sitting, and it is the learner's own next step: the situation named above it,
      // or another round. It was «Challenge a friend», which ended the learning there (2026-12-23); that is a link below.
      primary={
        onward ? (
          <Link href={onward.href} className={ENDING_PRIMARY}>
            {kit.t.brief.start} →
          </Link>
        ) : (
          <button type="button" onClick={onRestart} className={ENDING_PRIMARY}>
            {f.nextRound}
          </button>
        )
      }
      secondary={
        scene && kit.rolePlays.includes(scene) ? (
          <RolePlayLink kit={kit} scene={scene} className={ENDING_QUIET} />
        ) : (
          <CloseLink href={door} className={ENDING_QUIET}>
            {sessionT.finish}
          </CloseLink>
        )
      }
    >
      {nearlyDone && (
        <p className="mb-0 max-w-measure text-lead leading-relaxed text-fg-primary">{fill(f.nearlyDone, { what: scopeLabel! })}</p>
      )}

      {learned && (
        <EndingPart title={f.learnedTitle}>
          <p className="mb-0 max-w-measure wrap-anywhere font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
            {fill(f.learned, { ...learned, german: learnedGerman })}
          </p>
        </EndingPart>
      )}

      {met.length > 0 && (
        <EndingPart title={`${f.newTitle} · ${met.length}`}>
          <ul className="flex flex-col gap-2">
            {met.slice(0, NEW_SHOWN).map((entry) => (
              <li key={entry.id} className="flex min-w-0 flex-wrap items-baseline gap-x-3">
                <span lang={display.tag} dir={display.dir} className="wrap-anywhere font-heading text-lg font-semibold text-dialect">
                  {entry.dialect}
                </span>
                {entry.german && (
                  <span lang={display.bridgeTag} className="wrap-anywhere text-base text-fg-secondary">
                    <Meaning text={entry.german} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </EndingPart>
      )}

      {missed.length > 0 && (
        <EndingPart title={t.againTitle}>
          <ul className="flex flex-col gap-3">
            {missed.map((item) => (
              <li key={item.id} className="flex min-w-0 flex-wrap items-baseline gap-x-3">
                <span lang={display.tag} dir={display.dir} className="wrap-anywhere font-heading text-lg font-semibold text-dialect">
                  {recapOf(item).dialect}
                </span>
                {recapOf(item).german && (
                  <span lang={display.bridgeTag} className="wrap-anywhere text-base text-fg-secondary">
                    <Meaning text={recapOf(item).german!} />
                  </span>
                )}
                <Trace item={item} compact />
              </li>
            ))}
          </ul>
        </EndingPart>
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-1" data-summary="onward">
        {nearlyDone && (
          <Link href={widenHref!} replace className={ONWARD}>
            {f.widen} →
          </Link>
        )}
        {onward && (
          <button type="button" onClick={onRestart} className={ONWARD}>
            {f.nextRound}
          </button>
        )}
        <ChallengeLink locale={locale} label={sessionT.challenge} />
      </div>

      {scene && <SceneFlow kit={kit} scene={scene} done="practise" />}

      <div className="flex flex-col gap-6">
        {/* This topic first, then the whole course: the nearer number is the one asked for. */}
        <TopicProgress t={f} catalog={catalog} session={session} scope={scope} also={onward ? [onward.next.scene] : []} sceneNames={kit.titles} groupNames={groupNames} />
        <CourseProgress t={f} catalog={catalog} />
        <DifficultyControl t={f} levels={levels} onChange={onDifficulty} />
        <ComeBack tomorrow={tomorrow} t={t} streakT={streakT} locale={locale} />
        <p className="mb-0 max-w-measure text-sm leading-relaxed text-fg-muted">{t.savedHint}</p>
      </div>
    </Ending>
  );
}
