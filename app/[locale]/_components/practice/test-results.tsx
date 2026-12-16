"use client";

import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { TEST_MINUTES } from "@/lib/domain/practice/mode";
import { AnswerReview, type Given } from "../exercises/answer-review";
import { useExerciseWords } from "../exercises/words";
import { CloseLink } from "../session/links";
import { Ending, EndingPart, ENDING_PRIMARY, ENDING_QUIET } from "../shared/ending";
import Link from "next/link";
import { NextSituationMark } from "../situations/next-situation";
import type { SituationKit } from "../situations/situation-kit";
import { useNextSituation } from "../situations/use-situations";

/**
 * Before it starts: what is coming, and whether to put a clock on it.
 *
 * THE CLOCK IS A CHOICE AND ITS DEFAULT IS OFF. A timer makes a test feel like
 * a test, which some people want and some people freeze under, and this
 * product has no business deciding which of those a given person is. "No
 * clock" is listed first and is the plainest button, so the default is the one
 * that asks least of anybody.
 */
export function Before({ total, t, onStart }: { total: number; t: Dictionary["practice"]; onStart: (m: number | null) => void }) {
  return (
    <section>
      <p className="max-w-measure text-base leading-relaxed text-fg-secondary">
        {fill(t.testLead, { total: String(total) })}
      </p>

      <p className="mt-6 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.testTimerLabel}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onStart(null)}
          className="min-h-11 rounded-control bg-action px-4 font-medium text-on-action hover:opacity-90"
        >
          {t.testTimerOff}
        </button>
        {TEST_MINUTES.map((minutes) => (
          <button
            key={minutes}
            type="button"
            onClick={() => onStart(minutes)}
            className="min-h-11 rounded-control border border-border-strong px-4 font-medium text-fg-primary hover:bg-surface-raised"
          >
            {fill(t.testTimerSet, { n: String(minutes) })}
          </button>
        ))}
      </div>
    </section>
  );
}

/**
 * Afterwards: the count, then every question again (`AnswerReview`).
 *
 * THE LIST IS THE PRODUCT AND THE NUMBER IS THE HEADLINE. A test that reports
 * "13 of 20" and stops has told somebody they have a problem and not what it
 * is; this is the only screen in the product where a learner is looking at
 * seven specific mistakes at once and is motivated to read about them.
 */
export function Results({
  given,
  sessionT,
  outOfTime,
  closeHref,
  onAgain,
  kit,
}: {
  given: readonly Given[];
  sessionT: Dictionary["session"];
  outOfTime: boolean;
  closeHref: string;
  onAgain: () => void;
  /** What the hand-over to a situation is read from. */
  kit: SituationKit;
}) {
  const { t } = useExerciseWords();
  // A test measures; the step after it is to go and meet a situation. Only
  // with none left to offer is the next step the test again.
  const onward = useNextSituation(kit);
  const right = given.filter((g) => g.outcome === "right").length;

  return (
    <Ending
      title={fill(t.testResultsCount, { right: String(right), asked: String(given.length) })}
      line={outOfTime ? `${t.testTimeUp} ${t.testResultsLead}` : t.testResultsLead}
      mark={onward ? <NextSituationMark title={onward.title} why={onward.next.why} t={kit.t} /> : undefined}
      primary={
        onward ? (
          <Link href={onward.href} className={ENDING_PRIMARY}>
            {kit.t.brief.start} →
          </Link>
        ) : (
          <button type="button" onClick={onAgain} className={ENDING_PRIMARY}>
            {t.testAgain}
          </button>
        )
      }
      secondary={
        <CloseLink href={closeHref} className={ENDING_QUIET}>
          {sessionT.finish}
        </CloseLink>
      }
    >
      {onward && (
        <button type="button" onClick={onAgain} className="inline-flex min-h-11 items-center self-start text-base text-link underline underline-offset-4 hover:text-accent">
          {t.testAgain}
        </button>
      )}
      <EndingPart title={t.testResultsTitle}>
        <AnswerReview given={given} />
      </EndingPart>
    </Ending>
  );
}

