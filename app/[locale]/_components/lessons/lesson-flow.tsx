"use client";

import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { ownPathOf } from "@/lib/domain/paths/own-path";
import { isMadeId } from "@/lib/domain/made/made";
import { lessonPage, withMadeTitles } from "@/lib/domain/made/path";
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
import { AnswerReview, type Given } from "../exercises/answer-review";
import { ExerciseWordsProvider, type ExerciseWords } from "../exercises/words";
import { PRIMARY, QUIET, SECONDARY } from "../exercises/actions";
import { startLevelOf } from "@/lib/domain/profile/profile";
import { profileStore } from "../profile/profile-store";
import { SessionFrame } from "../session/frame";
import { PageHeader, Shell } from "../shell/page-shell";
import { CloseLink } from "../session/links";
import { Ending, EndingPart, ENDING_PRIMARY, ENDING_QUIET } from "../shared/ending";
import { PathSteps } from "./path-steps";

export type LessonPath = { id: string; /** The path's name, in the reader's language. */ title?: string; lessons: readonly { id: string; title: string }[]; before: readonly PracticeItem[] };

/** One list, so that a render does not draw the lesson anew. */
const NOTHING_BEFORE: readonly PracticeItem[] = [];

/** The ways on from a passed lesson that are not the next lesson (`Passed`). */
export type LessonAfter = { rolePlay?: { href: string; label: string }; challenge?: { href: string; label: string }; finish: string; choosePath: string };

/** Questions practised in place when the lesson has no situation run. */
const PRACTICE_HERE = 6;

type Step = "start" | "warmup" | "read" | "practice" | "test" | "result";

/** The step a lesson may be opened at (`?step=test`): back from practising its situation. */
export type LessonEntry = "start" | "test";

/**
 * The four steps of a lesson (`lib/domain/lessons/lesson.ts`), in the browser.
 *
 * TWO SCREENS. Where the learner reads or decides (the start, the reading,
 * the result) it is a page under the lesson's title. Where they answer (the
 * warm-up, the test, practice in place) it is the session screen
 * (`SessionFrame`): the question at the top and its buttons in the bar under
 * the thumb. On a phone the page put the lead and the step list above every
 * question, so the question began at the fold and the verdict and «Next»
 * a screen below the answer (walked 2026-12-16, 360px).
 *
 * THE SITUATION'S RUN IS PRACTISED ON ITS OWN PAGE, and comes back here: the
 * link carries `?lesson=1`, the run's end offers the test, and the test
 * opens at `?step=test` (`entry`). Before, the run's end went on to the next
 * situation and the lesson was never tested, so the path never moved.
 *
 * The path is the one the learner chose when this situation is on it, else
 * the first path it is on. A pass is written to the profile (a date, no
 * score), which moves the path on everywhere it is shown (`guided-plan.ts`).
 * Every answer is recorded like any other (`commitAnswer`): the warm-up as
 * taught, the test as measured, so spaced review picks up what was missed.
 */
export function LessonFlow({
  lesson,
  header,
  paths,
  titles,
  pool,
  reading,
  readLead,
  note,
  runHref,
  lessonHref,
  pathHref,
  entry = "start",
  after,
  t,
  sessionT,
  words,
}: {
  lesson: string;
  /** The page's title: what a reading or a result stands under. */
  header: { eyebrow: string; title: string; lead?: string };
  paths: readonly LessonPath[];
  /** Every situation of the course by name, for a path the learner made. */
  titles?: Readonly<Record<string, string>>;
  pool: readonly PracticeItem[];
  /** The reading, rendered by the page: each kind of lesson says its own things (`SceneReading`, `WritingReading`). */
  reading: React.ReactNode;
  /** What the reading is, when it is not a situation's words (`t.readLead`). */
  readLead?: string;
  /** Said once, where the lesson starts: that the course is not written in the reader's language (`CourseNote`). */
  note?: React.ReactNode;
  /** The situation's run, practised on its own page; absent, the lesson's other questions are practised in place. */
  runHref?: string;
  /** A lesson's page, with `{id}` for the lesson. */
  lessonHref: string;
  /** The path this lesson is on: where leaving a question goes. */
  pathHref: string;
  entry?: LessonEntry;
  /** What a passed lesson offers besides the next one: saying it with Heidi, a round with a friend, and the way to another path. */
  after?: LessonAfter;
  t: Dictionary["lesson"];
  sessionT: Dictionary["session"];
  words: ExerciseWords;
}) {
  const ready = useStorageReady();
  const profile = useBrowserStore(profileStore);
  // On a path the learner made, its lessons come before and after this one (`paths/own-path.ts`).
  const made = titles ? ownPathOf(profile, withMadeTitles(titles, profile?.made)) : undefined;
  const own: LessonPath | undefined = made?.lessons.some((l) => l.id === lesson) ? { ...made, before: NOTHING_BEFORE } : undefined;
  const path = own ?? paths.find((p) => p.id === profile?.guidedPath) ?? paths[0]!;
  const [seed] = useState(() => Date.now());
  const [attempt, setAttempt] = useState(0);
  const start = startLevelOf(profile);
  const draw = useMemo(() => drawLesson(pool, seeded(seed + attempt), path.before, start), [pool, seed, attempt, path.before, start]);
  const hasTest = draw.test.length >= LESSON.minTest;
  const [step, setStep] = useState<Step>(entry === "test" && hasTest ? "test" : "start");
  const [at, setAt] = useState(0);
  const [given, setGiven] = useState<Given[]>([]);
  const need = Math.ceil(draw.test.length * LESSON.passAt - 1e-9);
  const passed = Boolean(profile?.lessonsPassed?.[lesson]);
  const index = path.lessons.findIndex((l) => l.id === lesson);
  const next = index >= 0 ? path.lessons[index + 1] : undefined;
  const nextHref = next ? (isMadeId(next.id) ? href(words.locale as Locale, lessonPage(next.id)) : lessonHref.replace("{id}", next.id)) : undefined;

  const markPassed = () => {
    const record = profileStore.read();
    profileStore.write({ ...record, lessonsPassed: withPassed(record?.lessonsPassed, lesson, new Date()), at: new Date().toISOString() });
  };

  const go = (s: Step) => {
    setAt(0);
    setGiven([]);
    setStep(s);
  };
  const finishPractice = () => (hasTest ? go("test") : (markPassed(), go("result")));

  const steps: { id: Step; label: string }[] = [
    { id: "warmup", label: t.warmup },
    { id: "read", label: t.read },
    { id: "practice", label: t.practice },
    { id: "test", label: t.test },
  ];

  if (!ready) {
    return (
      <Shell>
        <PageHeader eyebrow={header.eyebrow} title={header.title} lead={header.lead} />
        <div className="min-h-64" aria-hidden="true" />
      </Shell>
    );
  }

  // The answering steps, on the session screen.
  const asking: { items: readonly PracticeItem[]; kind: "taught" | "measured"; lead: string; done: () => void; skip?: { label: string; to: () => void } } | null =
    step === "warmup"
      ? { items: draw.warmup, kind: "taught", lead: t.warmupLead, done: () => go("read"), skip: { label: t.skipWarmup, to: () => go("read") } }
      : step === "test"
        ? { items: draw.test, kind: "measured", lead: fill(t.testLead, { n: String(draw.test.length), pass: String(need) }), done: () => setStep("result") }
        : step === "practice" && !runHref
          ? { items: draw.rest.slice(0, PRACTICE_HERE), kind: "taught", lead: hasTest ? t.practiceLead : `${t.practiceLead} ${t.noTest}`, done: finishPractice, skip: { label: hasTest ? t.toTest : t.complete, to: finishPractice } }
          : null;

  if (asking) {
    const item = asking.items[at];
    // An empty draw (a pool too small for a warm-up) moves straight on.
    if (!item) return <Skip onSkip={asking.done} />;
    return (
      <SessionFrame
        t={sessionT}
        closeHref={pathHref}
        scrollKey={`${step}:${attempt}:${at}`}
        progress={{ n: at + 1, done: at, total: asking.items.length, label: fill(t.progress, { n: String(at + 1), total: String(asking.items.length) }) }}
      >
        <div data-lesson={lesson} data-lesson-step={step} data-lesson-question={asking.kind}>
          <p className="mb-2 font-mono text-caption uppercase tracking-caps text-fg-muted">
            {header.title} · {steps.find((s) => s.id === step)?.label}
          </p>
          {at === 0 && <p className="mb-5 max-w-measure text-base leading-relaxed text-fg-secondary">{asking.lead}</p>}
          <ExerciseWordsProvider {...words}>
            <QuestionCard
              key={`${step}:${attempt}:${item.id}`}
              item={item}
              reveal={asking.kind === "taught" ? "now" : "later"}
              onAnswer={(id, outcome, chose, ms) => {
                if (id !== item.id) return;
                commitAnswer({ item, outcome, first: true, kind: asking.kind, how: { given: chose, ms } });
                setGiven((g) => [...g, { item, outcome, chose }]);
                if (at + 1 < asking.items.length) setAt(at + 1);
                else asking.done();
              }}
              onRecall={() => {}}
            />
          </ExerciseWordsProvider>
          {asking.skip && (
            <button type="button" className={`${QUIET} -ms-4 mt-4 underline underline-offset-4`} onClick={asking.skip.to} data-lesson-skip-step>
              {asking.skip.label}
            </button>
          )}
        </div>
      </SessionFrame>
    );
  }

  const pathSteps = path.lessons.map((l) => ({ id: l.id, title: l.title, done: Boolean(profile?.lessonsPassed?.[l.id]) }));
  // «Lesson 2/3 · Joining a conversation»: where this lesson stands on the path, said wherever the lesson is.
  const place = index >= 0 ? `${header.eyebrow} ${index + 1}/${path.lessons.length}${path.title ? ` · ${path.title}` : ""}` : header.eyebrow;

  // A PASSED LESSON IS A MOMENT, in the shape every sitting ends in. It was one line of text on a page.
  if (step === "result" && (!hasTest || passes(given.filter((g) => g.outcome === "right").length, given.length))) {
    const right = given.filter((g) => g.outcome === "right").length;
    const steps = pathSteps.map((s) => (s.id === lesson ? { ...s, done: true } : s));
    const last = !next || !nextHref;
    return (
      <SessionFrame t={sessionT} closeHref={pathHref} scrollKey="result" bleed>
        <div data-lesson={lesson} data-lesson-step="result" data-lesson-result="passed">
          <PassedMark onPass={markPassed} />
          <Ending
            kicker={place}
            title={hasTest ? fill(t.passed, { score: String(right), total: String(given.length) }) : header.title}
            line={last ? t.pathDone : undefined}
            mark={<PathSteps steps={steps} just={lesson} label={place} />}
            primary={
              last ? (
                <CloseLink href={pathHref} className={ENDING_PRIMARY}>
                  {after?.choosePath ?? t.pathDone}
                </CloseLink>
              ) : (
                <Link href={nextHref} className={ENDING_PRIMARY} data-lesson-next>
                  {fill(t.next, { title: next.title })}
                </Link>
              )
            }
            secondary={
              after?.rolePlay ? (
                <Link href={after.rolePlay.href} prefetch={false} className={ENDING_QUIET} data-lesson-role-play>
                  {after.rolePlay.label}
                </Link>
              ) : (
                <CloseLink href={pathHref} className={ENDING_QUIET}>
                  {after?.finish ?? sessionT.finish}
                </CloseLink>
              )
            }
          >
            {after?.challenge && (
              <Link href={after.challenge.href} prefetch={false} className="inline-flex min-h-11 items-center self-start text-base text-link underline underline-offset-4 hover:text-accent" data-lesson-challenge>
                {after.challenge.label} →
              </Link>
            )}
            {hasTest && given.length > 0 && (
              <EndingPart title={t.reviewTitle}>
                <ExerciseWordsProvider {...words}>
                  <AnswerReview given={given} />
                </ExerciseWordsProvider>
              </EndingPart>
            )}
          </Ending>
        </div>
      </SessionFrame>
    );
  }

  return (
    <Shell>
      <PageHeader eyebrow={place} title={header.title} lead={step === "start" ? header.lead : undefined} />
      <div className="max-w-measure pb-16" data-lesson={lesson} data-lesson-step={step}>
        {step === "start" && note}
        {step === "start" && pathSteps.length > 1 && (
          <div className="mb-6">
            <p className="kicker mb-3 md:hidden">{place}</p>
            <PathSteps steps={pathSteps} current={lesson} label={place} />
          </div>
        )}
        <StepBar steps={steps} current={step} label={t.kicker} />
        {passed && (
          <p className="mb-6 mt-0 text-sm text-fg-secondary" data-lesson-passed>
            ✓ {t.passedMark}
          </p>
        )}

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

        {step === "read" && (
          <section data-lesson-reading>
            <p className="mb-4 text-fg-secondary">{readLead ?? t.readLead}</p>
            {reading}
            <button type="button" className={`${PRIMARY} mt-6`} onClick={() => go("practice")} data-lesson-to-practice>
              {t.practice}
            </button>
          </section>
        )}

        {step === "practice" && runHref && (
          <section>
            <p className="mb-4 text-fg-secondary">{t.practiceLead}</p>
            <div className="flex flex-wrap gap-3">
              <Link href={`${runHref}?lesson=1`} className={PRIMARY} data-lesson-run>
                {t.practiceGo}
              </Link>
              <button type="button" className={SECONDARY} onClick={finishPractice}>
                {hasTest ? t.toTest : t.complete}
              </button>
            </div>
            {!hasTest && <p className="mt-4 text-sm text-fg-secondary">{t.noTest}</p>}
          </section>
        )}

        {step === "result" && (
          <ExerciseWordsProvider {...words}>
            <Result
              t={t}
              tested={hasTest}
              given={given}
              need={need}
              onPass={markPassed}
              next={next && nextHref ? { title: next.title, href: nextHref } : undefined}
              runHref={runHref}
              onRead={() => go("read")}
              onAgain={() => {
                setAttempt((n) => n + 1);
                go("test");
              }}
            />
          </ExerciseWordsProvider>
        )}
      </div>
    </Shell>
  );
}

/**
 * Where the lesson stands, as four segments with their names under them. It
 * was four pills that wrapped onto two lines at 360px, the fourth alone on
 * the second.
 */
function StepBar({ steps, current, label }: { steps: readonly { id: Step; label: string }[]; current: Step; label: string }) {
  const at = current === "start" ? -1 : current === "result" ? steps.length : steps.findIndex((s) => s.id === current);
  return (
    <ol className="m-0 mb-8 grid list-none grid-cols-4 gap-1.5 p-0" aria-label={label} data-lesson-steps>
      {steps.map((s, i) => (
        <li key={s.id} aria-current={i === at ? "step" : undefined} className="min-w-0">
          <span aria-hidden="true" className={`block h-1 rounded-full ${i <= at ? "bg-fg-primary" : "bg-border-subtle"}`} />
          <span className={`mt-1.5 block truncate text-caption ${i === at ? "font-semibold text-fg-primary" : "text-fg-muted"}`}>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

/** Writes the pass once, as the moment shows: it moves the path on everywhere. */
function PassedMark({ onPass }: { onPass: () => void }) {
  // Once per result.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => onPass(), []);
  return null;
}

/** A step with nothing to ask goes on by itself, after the render that found it empty. */
function Skip({ onSkip }: { onSkip: () => void }) {
  useEffect(() => onSkip(), [onSkip]);
  return null;
}

function Result({ t, tested, given, need, onPass, next, runHref, onRead, onAgain }: {
  t: Dictionary["lesson"];
  tested: boolean;
  given: readonly Given[];
  need: number;
  onPass: () => void;
  next?: { title: string; href: string };
  runHref?: string;
  onRead: () => void;
  onAgain: () => void;
}) {
  const right = given.filter((g) => g.outcome === "right").length;
  const of = given.length;
  const ok = !tested || passes(right, of);
  // Written once, as the result shows: a pass moves the path on.
  useEffect(() => {
    if (ok && tested) onPass();
    // Once per result: the screen is new for each attempt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <section data-lesson-result={ok ? "passed" : "failed"}>
      {tested && ok && (
        <p className="mb-4 font-heading text-xl font-semibold text-fg-primary">{fill(t.passed, { score: String(right), total: String(of) })}</p>
      )}
      {/* NOT YET, and the way back. It was the score as the headline («2 of 6. You need 5»): a verdict, where the next step belongs. */}
      {tested && !ok && (
        <div className="mb-6" data-lesson-not-yet>
          <p className="mb-2 font-heading text-2xl font-semibold leading-tight text-fg-primary">{fill(t.notYet, { score: String(right), total: String(of) })}</p>
          <p className="mb-0 text-base leading-relaxed text-fg-secondary">{fill(runHref ? t.notYetLine : t.notYetRead, { pass: String(need) })}</p>
        </div>
      )}
      {/* Stacked and full width on a phone: two half-width buttons wrapped
          their labels onto two lines each at 360px. */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap [&>*]:justify-center sm:[&>*]:justify-start">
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
            {runHref ? (
              <Link href={`${runHref}?lesson=1`} className={`${PRIMARY} inline-flex items-center justify-center text-center`} data-lesson-run>
                {t.practiceGo}
              </Link>
            ) : (
              <button type="button" className={PRIMARY} onClick={onRead}>
                {t.readAgain}
              </button>
            )}
            <button type="button" className={SECONDARY} onClick={onAgain}>
              {t.again}
            </button>
          </>
        )}
      </div>
      {/* What was wrong and why, wrong ones first: a test that says «2 of 6»
          and stops has told somebody they have a problem and not what it is. */}
      {tested && of > 0 && (
        <div className="mt-10 border-t border-border-subtle pt-6" data-lesson-review>
          <h2 className="kicker mb-0">{t.reviewTitle}</h2>
          <AnswerReview given={given} />
        </div>
      )}
    </section>
  );
}
