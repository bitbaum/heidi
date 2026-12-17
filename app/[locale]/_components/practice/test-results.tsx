"use client";

import { useMemo } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useDisplay } from "../course/use-display";
import { TEST_MINUTES } from "@/lib/domain/practice/mode";
import { answerOf, explainingTopic, Trace } from "../exercises/chrome";
import { Explanation } from "../exercises/explanation";
import { useExerciseWords } from "../exercises/words";
import { CloseLink } from "../session/links";
import { Ending, EndingPart, ENDING_PRIMARY, ENDING_QUIET } from "../shared/ending";
import Link from "next/link";
import { NextSituationMark } from "../situations/next-situation";
import type { SituationKit } from "../situations/situation-kit";
import { useNextSituation } from "../situations/use-situations";
import type { Given } from "./use-test-run";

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
 * Afterwards: the count, then every question again.
 *
 * THE LIST IS THE PRODUCT AND THE NUMBER IS THE HEADLINE. A test that reports
 * "13 of 20" and stops has told somebody they have a problem and not what it
 * is; this is the only screen in the product where a learner is looking at
 * seven specific mistakes at once and is motivated to read about them. So each
 * row carries what they chose, what the pack says, the topic's own rule line,
 * and the link to the page — the same explanation the drill gives after one
 * question, given for all of them at once.
 *
 * WRONG ONES FIRST. Not the order they were asked: nobody scrolls past
 * thirteen correct answers to reach the four that matter.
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
  const display = useDisplay();
  const { t, grammarT } = useExerciseWords();
  // A test measures; the step after it is to go and meet a situation. Only
  // with none left to offer is the next step the test again.
  const onward = useNextSituation(kit);
  const right = given.filter((g) => g.outcome === "right").length;

  const ordered = useMemo(
    () => [...given].sort((a, b) => rank(a.outcome) - rank(b.outcome)),
    [given],
  );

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
      <ul className="mt-3 flex flex-col gap-6">
        {ordered.map(({ item, outcome, chose }) => {
          const topicId = explainingTopic(item);
          const topic = topicId ? grammarT.topics[topicId as keyof typeof grammarT.topics] : undefined;

          return (
            <li
              key={item.id}
              className={`border-l-2 pl-4 ${outcome === "right" ? "border-border-subtle" : "border-accent"}`}
            >
              <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">
                {outcome === "right" ? t.right : outcome === "skipped" ? t.testUnanswered : t.wrong}
              </p>

              {/* What they chose, only when it was not the answer. Printing
                  "you chose X, the answer is X" on a correct row is noise on
                  the rows nobody needs to read. */}
              {outcome === "wrong" && chose && (
                <p className="mt-1 text-base text-fg-secondary">
                  <span className="text-fg-muted">{t.testYourAnswer}: </span>
                  <span lang={display.tag} dir={display.dir} className="line-through">
                    {chose}
                  </span>
                </p>
              )}

              <p className="mt-1 text-base text-fg-primary">
                <span className="text-fg-muted">{t.testCorrectAnswer}: </span>
                <span lang={display.tag} dir={display.dir} className="font-heading font-semibold tracking-display">
                  {answerOf(item)}
                </span>
              </p>

              {topic && (
                <p className="mt-2 max-w-measure text-sm leading-relaxed text-fg-secondary">
                  <span className="text-fg-muted">{topic.title} — </span>
                  {topic.rule}
                </p>
              )}

              <Trace item={item} compact />
              {/* The full explanation, folded: this list can be twenty rows,
                  and the rule line above is the summary. The page promises
                  "alle Antworten mit Erklärung"; a link was not that. */}
              <Explanation item={item} compact />
            </li>
          );
        })}
      </ul>

      </EndingPart>
    </Ending>
  );
}

function rank(outcome: Given["outcome"]): number {
  return outcome === "wrong" ? 0 : outcome === "skipped" ? 1 : 2;
}
