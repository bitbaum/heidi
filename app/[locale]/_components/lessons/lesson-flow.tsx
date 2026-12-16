"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { commitAnswer } from "@/lib/browser/record-answer";
import { seeded } from "@/lib/domain/practice/random";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { LESSON, drawLesson, passes, withPassed } from "@/lib/domain/lessons/lesson";
import { QuestionCard } from "../exercises/question-card";
import { ExerciseWordsProvider, type ExerciseWords } from "../exercises/words";
import { PRIMARY, SECONDARY } from "../exercises/actions";
import { profileStore } from "../profile/profile-store";

export type LessonPath = { id: string; lessons: readonly { id: string; title: string }[]; before: readonly PracticeItem[] };

/** Questions practised in place when the lesson has no situation run. */
const PRACTICE_HERE = 6;

type Step = "start" | "warmup" | "read" | "practice" | "test" | "result";

/**
 * The four steps of a lesson (`lib/domain/lessons/lesson.ts`), in the browser.
 *
 * The path is the one the learner chose when this situation is on it, else
 * the first path it is on. A pass is written to the profile (a date, no
 * score), which moves the path on everywhere it is shown (`guided-plan.ts`).
 * Every answer is recorded like any other (`commitAnswer`): the warm-up as
 * taught, the test as measured, so spaced review picks up what was missed.
 */
export function LessonFlow({ lesson, paths, pool, reading, readLead, runHref, lessonHref, t, words }: {
  lesson: string;
  paths: readonly LessonPath[];
  pool: readonly PracticeItem[];
  /** The reading, rendered by the page: each kind of lesson says its own things (`SceneReading`, `WritingReading`). */
  reading: React.ReactNode;
  /** What the reading is, when it is not a situation's words (`t.readLead`). */
  readLead?: string;
  /** The situation's run, practised on its own page; absent, the lesson's other questions are practised in place. */
  runHref?: string;
  lessonHref: string;
  t: Dictionary["lesson"];
  words: ExerciseWords;
}) {
  const ready = useStorageReady();
  const profile = useBrowserStore(profileStore);
  const path = paths.find((p) => p.id === profile?.guidedPath) ?? paths[0]!;
  const [seed] = useState(() => Date.now());
  const [attempt, setAttempt] = useState(0);
  const draw = useMemo(() => drawLesson(pool, seeded(seed + attempt), path.before), [pool, seed, attempt, path.before]);
  const [step, setStep] = useState<Step>("start");
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  const hasTest = draw.test.length >= LESSON.minTest;
  const need = Math.ceil(draw.test.length * LESSON.passAt - 1e-9);
  const passed = Boolean(profile?.lessonsPassed?.[lesson]);
  const index = path.lessons.findIndex((l) => l.id === lesson);
  const next = index >= 0 ? path.lessons[index + 1] : undefined;
  const nextHref = next ? lessonHref.replace("{id}", next.id) : undefined;

  const markPassed = () => {
    const record = profileStore.read();
    profileStore.write({ ...record, lessonsPassed: withPassed(record?.lessonsPassed, lesson, new Date()), at: new Date().toISOString() });
  };

  const steps: { id: Step; label: string }[] = [
    { id: "warmup", label: t.warmup },
    { id: "read", label: t.read },
    { id: "practice", label: t.practice },
    { id: "test", label: t.test },
  ];

  const ask = (items: readonly PracticeItem[], kind: "taught" | "measured", done: () => void) => {
    const item = items[at];
    if (!item) return null;
    return (
      <div data-lesson-question={kind}>
        <p className="mb-3 font-mono text-caption uppercase tracking-caps text-fg-muted">{fill(t.progress, { n: String(at + 1), total: String(items.length) })}</p>
        <ExerciseWordsProvider {...words}>
          <QuestionCard
            key={`${step}:${attempt}:${item.id}`}
            item={item}
            reveal={kind === "taught" ? "now" : "later"}
            onAnswer={(id, outcome, chose, ms) => {
              if (id !== item.id) return;
              commitAnswer({ item, outcome, first: true, kind, how: { given: chose, ms } });
              if (outcome === "right") setRight((n) => n + 1);
              if (at + 1 < items.length) setAt(at + 1);
              else done();
            }}
            onRecall={() => {}}
          />
        </ExerciseWordsProvider>
      </div>
    );
  };

  const go = (s: Step) => {
    setAt(0);
    setRight(0);
    setStep(s);
  };

  if (!ready) return <div className="min-h-64" aria-hidden="true" />;

  return (
    <div className="max-w-measure" data-lesson={lesson} data-lesson-step={step}>
      <ol className="m-0 mb-8 flex list-none flex-wrap gap-2 p-0" aria-label={t.kicker}>
        {steps.map((s, i) => (
          <li
            key={s.id}
            aria-current={s.id === step ? "step" : undefined}
            className={`rounded-full border px-3 py-1 text-sm ${s.id === step ? "border-fg-primary bg-fg-primary text-surface-page" : "border-transparent bg-surface-raised text-fg-secondary"}`}
          >
            {i + 1} {s.label}
          </li>
        ))}
        {passed && <li className="rounded-control border border-border-strong px-3 py-1 text-sm text-fg-primary" data-lesson-passed>✓ {t.passedMark}</li>}
      </ol>

      {step === "start" && (
        // One button. Testing out is for the learner who already knows it,
        // so it is the quiet line under it, not a second button of the same
        // weight (it wrapped to three lines beside «Start» on a phone).
        <div className="flex flex-col items-start gap-2">
          <button type="button" className={PRIMARY} onClick={() => go(draw.warmup.length > 0 ? "warmup" : "read")} data-lesson-start>
            {t.start}
          </button>
          {hasTest && (
            <button type="button" className="inline-flex min-h-11 items-center text-sm font-medium text-fg-primary underline underline-offset-4 hover:text-accent" onClick={() => go("test")} data-lesson-test-out>
              {t.testOut}
            </button>
          )}
        </div>
      )}

      {step === "warmup" && (
        <section>
          <p className="mb-4 text-fg-secondary">{t.warmupLead}</p>
          {ask(draw.warmup, "taught", () => go("read"))}
          <button type="button" className="mt-4 text-sm text-fg-secondary underline underline-offset-4" onClick={() => go("read")}>
            {t.skipWarmup}
          </button>
        </section>
      )}

      {step === "read" && (
        <section data-lesson-reading>
          <p className="mb-4 text-fg-secondary">{readLead ?? t.readLead}</p>
          {reading}
          <button type="button" className={`${PRIMARY} mt-6`} onClick={() => go("practice")}>
            {t.practice}
          </button>
        </section>
      )}

      {step === "practice" && (
        <section>
          <p className="mb-4 text-fg-secondary">{t.practiceLead}</p>
          {runHref ? (
            <div className="flex flex-wrap gap-3">
              <Link href={runHref} className={PRIMARY} data-lesson-run>
                {t.practiceGo}
              </Link>
              {hasTest ? (
                <button type="button" className={SECONDARY} onClick={() => go("test")}>
                  {t.toTest}
                </button>
              ) : (
                <button
                  type="button"
                  className={SECONDARY}
                  onClick={() => {
                    markPassed();
                    go("result");
                  }}
                >
                  {t.complete}
                </button>
              )}
            </div>
          ) : (
            <>
              {ask(draw.rest.slice(0, PRACTICE_HERE), "taught", () => (hasTest ? go("test") : (markPassed(), go("result"))))}
              <button type="button" className="mt-4 text-sm text-fg-secondary underline underline-offset-4" onClick={() => (hasTest ? go("test") : (markPassed(), go("result")))}>
                {hasTest ? t.toTest : t.complete}
              </button>
            </>
          )}
          {!hasTest && <p className="mt-4 text-sm text-fg-secondary">{t.noTest}</p>}
        </section>
      )}

      {step === "test" && (
        <section>
          {at === 0 && <p className="mb-4 text-fg-secondary">{fill(t.testLead, { n: String(draw.test.length), pass: String(need) })}</p>}
          {ask(draw.test, "measured", () => {
            setStep("result");
          })}
        </section>
      )}

      {step === "result" && (
        <Result
          t={t}
          tested={hasTest}
          right={right}
          of={draw.test.length}
          need={need}
          onPass={markPassed}
          next={next && nextHref ? { title: next.title, href: nextHref } : undefined}
          runHref={runHref}
          onAgain={() => {
            setAttempt((n) => n + 1);
            go("test");
          }}
        />
      )}
    </div>
  );
}

function Result({ t, tested, right, of, need, onPass, next, runHref, onAgain }: {
  t: Dictionary["lesson"];
  tested: boolean;
  right: number;
  of: number;
  need: number;
  onPass: () => void;
  next?: { title: string; href: string };
  runHref?: string;
  onAgain: () => void;
}) {
  const ok = !tested || passes(right, of);
  // Written once, as the result shows: a pass moves the path on.
  useEffect(() => {
    if (ok && tested) onPass();
    // Once per result: the screen is new for each attempt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <section data-lesson-result={ok ? "passed" : "failed"}>
      {tested && (
        <p className="mb-4 font-heading text-xl font-semibold text-fg-primary">
          {ok ? fill(t.passed, { score: String(right), total: String(of) }) : fill(t.failed, { score: String(right), total: String(of), pass: String(need) })}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {ok ? (
          next ? (
            <Link href={next.href} className={PRIMARY} data-lesson-next>
              {fill(t.next, { title: next.title })}
            </Link>
          ) : (
            <p className="mb-0 text-fg-primary">{t.pathDone}</p>
          )
        ) : (
          <>
            {runHref && (
              <Link href={runHref} className={PRIMARY}>
                {t.practiceGo}
              </Link>
            )}
            <button type="button" className={runHref ? SECONDARY : PRIMARY} onClick={onAgain}>
              {t.again}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
