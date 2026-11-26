"use client";

import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useStorageReady } from "@/lib/browser/store";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { TEST_EXTEND_MINUTES } from "@/lib/domain/practice/mode";
import { QuestionCard } from "../exercises/question-card";
import { ExerciseWordsProvider, type ExerciseWords } from "../exercises/words";
import { SessionFrame } from "../session/frame";
import { Actions, QUIET } from "../exercises/actions";
import { Before, Results } from "./test-results";
import type { SituationKit } from "../situations/situation-kit";
import { useTestRun } from "./use-test-run";

/**
 * A run of questions that says nothing until it is over.
 *
 * WHY IT IS A SEPARATE COMPONENT AND NOT A FLAG ON THE DRILL. Because almost
 * nothing about it is the same. The drill requeues what you missed, promotes
 * words that are due, feeds a learner model, and explains each answer before
 * moving on — all of which are the right behaviour for teaching and all of
 * which would corrupt a measurement. A test takes a fixed set, asks it once
 * each in a fixed order, never repeats an item, and reports at the end.
 * Expressing that as `if (flow === "test")` inside the drill would have meant
 * six such branches through one component, which is how the two quietly start
 * behaving like each other.
 *
 * WHAT IT DOES NOT DO, deliberately: no pass mark, no grade, no percentage, no
 * level. §8 refuses a score that looks like a measurement of learning. What it
 * gives back is a COUNT and then the questions themselves, each with what you
 * chose, what the pack says, one line of why, and the way to the page that
 * explains it — because the list is the part anybody actually learns from and
 * the number is just the reason to read it.
 *
 * WHERE THE REST IS. Which questions a run holds and how it survives a reload
 * are `lib/domain/practice/test-run.ts`; the run's state and its clock are
 * `use-test-run.ts`; the start screen and the list at the end are
 * `test-results.tsx`.
 */

type TestProps = {
  /** For the ending's hand-over to a situation (`test-results.tsx`). */
  kit: SituationKit;
  items: readonly PracticeItem[];
  /** The words every exercise under this run reads (`exercises/words.tsx`). */
  words: ExerciseWords;
  sessionT: Dictionary["session"];
  /** Where closing the screen goes. */
  closeHref: string;
  /** What this sitting is, and its choices — before the run only, never during it. */
  about?: React.ReactNode;
  /** Which sitting this is (scope and mode), so a run left half way is picked up in the right one. */
  sessionKey: string;
};

export function TestSession(props: TestProps) {
  // A run left half way is in storage, and storage is read in the browser
  // only: until it has been, nothing — never a question card in the server's
  // HTML (`warmup-hydration.test.ts`). `TestRun` mounts on the read and
  // restores as it mounts.
  const ready = useStorageReady();
  if (!ready) return <SessionFrame t={props.sessionT} closeHref={props.closeHref} about={props.about} />;
  return (
    <ExerciseWordsProvider {...props.words}>
      <TestRun {...props} />
    </ExerciseWordsProvider>
  );
}

function TestRun({ items, words, sessionT, closeHref, about, sessionKey, kit }: TestProps) {
  const { t } = words;
  const test = useTestRun(items, sessionKey);
  const { run, at, left, done } = test;

  if (run === null) {
    return (
      <SessionFrame t={sessionT} closeHref={closeHref} about={about}>
        <Before total={test.total} t={t} onStart={test.start} />
      </SessionFrame>
    );
  }

  const item = done ? undefined : run[at];
  if (!done && !item) return null;
  const progress = item ? fill(t.testProgress, { n: String(at + 1), total: String(run.length) }) : undefined;

  /*
    THE ONLY TWO THINGS ON THE SCREEN BESIDES THE QUESTION: where you are, and
    how long is left — the bar in the frame and, if asked for, the clock beside
    it. No running score, and that is the point — a counter saying "4 right" is
    feedback after each item wearing a different hat, and it would change what
    the next item measures.
  */
  const timer =
    left !== null && !done ? (
      <span className="shrink-0 font-mono text-caption tabular-nums text-fg-secondary" aria-label={fill(t.testTimerLeft, { time: clock(left) })}>
        {clock(left)}
      </span>
    ) : undefined;

  return (
    <SessionFrame
      t={sessionT}
      closeHref={closeHref}
      progress={item ? { n: at + 1, done: at, total: run.length, label: progress ?? "" } : undefined}
      aside={timer}
      scrollKey={item ? item.id : "done"}
      bleed={done || !item}
    >
      {done || !item ? (
        <Results given={test.given} sessionT={sessionT} outOfTime={test.outOfTime} closeHref={closeHref} onAgain={test.reset} kit={kit} />
      ) : (
        <section aria-live="off">
          {left !== null && (
            <button
              type="button"
              onClick={() => test.extend(TEST_EXTEND_MINUTES)}
              className="min-h-11 rounded-control border border-border-strong px-3 text-sm text-fg-primary hover:bg-surface-raised"
            >
              {fill(t.testTimerAdd, { n: String(TEST_EXTEND_MINUTES) })}
            </button>
          )}

          <QuestionCard
            key={item.id}
            item={item}
            reveal="later"
            onAnswer={test.record}
            onRecall={() => {
              /* A test contains no card and no kept word — see `mode.ts`. */
            }}
          />

          <Actions>
            <button type="button" onClick={() => test.record(item.id, "skipped")} className={QUIET}>
              {t.skip}
            </button>
          </Actions>
        </section>
      )}
    </SessionFrame>
  );
}

/** mm:ss, with the seconds padded. Nothing clever; a clock people can read. */
function clock(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
