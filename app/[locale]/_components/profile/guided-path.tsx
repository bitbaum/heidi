"use client";

import Link from "next/link";
import { useState } from "react";
import { runStore, sessionStore } from "@/lib/browser/practice-stores";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import type { LearningPath } from "@/lib/domain/paths/path";
import { guidedPlan, withSkipped, type GuidedLesson } from "@/lib/domain/paths/guided-plan";
import { resumableRun, resumableSitting } from "@/lib/domain/paths/resumable";
import { unwrittenIn } from "@/lib/course/read-in";
import type { CourseId } from "@/lib/course/registry";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/routes";
import type { Locale } from "@/lib/i18n/locales";
import { textIn, type Texts } from "@/lib/i18n/hand-written";
import { useModelView } from "../sync/sync-stores";
import { SessionLink } from "../session/links";
import { explained, type Activity } from "@/lib/domain/exchange/activity";
import { PairActivity } from "../stammtisch/exchange/activity";
import { shareLink } from "@/lib/config/sharing";
import { profileStore } from "./profile-store";
import { usePlacement } from "./use-placement";
import { PathSteps } from "../lessons/path-steps";
import { NO_LADDER, type WarmupLadder } from "@/lib/domain/warmup/ladder";

const QUIET = "inline-flex min-h-11 items-center text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary";
// The next lesson's button: the strongest outline, not a second filled button
// under the page's own (the round's start on /practice is that one).
const NEXT = "inline-flex min-h-11 shrink-0 items-center rounded-control border-2 border-fg-primary px-4 text-sm font-semibold text-fg-primary hover:bg-surface-raised";
const OUTLINED = "inline-flex min-h-11 shrink-0 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised";
const CHEVRON = "M2 4.5 6 8.5 10 4.5";

/**
 * THE PATH AS A LIST, ONE ACTION PER LESSON.
 *
 * It was a card with three selects (path, focus, practice format), four links
 * beside them, and under every lesson up to eight more: open, examples,
 * practise, role-play twice, practise together, skip, a partner activity. On a
 * phone that was forty links and no order. Now a row is the lesson's number,
 * its name, what it teaches, how much of it holds, and ONE button into the
 * lesson, which itself walks through warm-up, reading, practice and test
 * (`lessons/lesson.ts`) — so the practice format needs no select of its own.
 *
 * The next lesson is the one row with a strong button, and the only one that
 * unfolds «More for this lesson» (why it follows, examples, role-play,
 * practising with someone, skip). It is not filled: on /practice the one
 * filled button is the round's start above the list, and the list is where
 * the next lesson is (L01), not a card repeating it.
 * Choosing another path or a focus is one closed row at the foot: changed
 * once, not read on every visit.
 *
 * Compact (the personal start page) is three lines: the path, how far, and a
 * link to the list.
 *
 * The lesson texts are the course's, in the reader's language where it wrote
 * one (`textIn`); the words around them are the dictionaries' (`learning.path`).
 */
export function GuidedPath({ locale, course, paths, scenes, checkpoints, lt, pair, compact = false, short = false, warmupScenes, warmupLadder, skills, pathT }: {
  /** Per lesson, the other scenes that practise the same skill, by title (L06). */
  skills?: Readonly<Record<string, readonly { skill: string; titles: readonly string[] }[]>>;
  pathT?: Dictionary["learningPath"];
  /** Which scene each warm-up line comes from, so the warm-up's portrait can place the learner (L02). */
  warmupScenes?: Readonly<Record<string, string>>;
  /** The course's warm-up ladder, read with `warmupScenes` (`PackContent.warmup`). */
  warmupLadder?: WarmupLadder;
  locale: Locale;
  /** The path's words, and «Skip, I know this» (`learning.path`, L03). */
  lt: Dictionary["learning"]["path"];
  /** The course's pair activities by lesson (`domain/exchange/activity.ts`): offered under the lesson they follow. */
  pair?: { t: Dictionary["stammtisch"]["exchange"]["activity"]; byLesson: Readonly<Record<string, readonly Activity[]>>; exchange: boolean };
  course: string;
  compact?: boolean;
  short?: boolean;
  checkpoints: Readonly<Record<string, Texts>>;
  paths: readonly LearningPath[];
  scenes: Record<string, { title: string; lines: number[]; playable: boolean; canTest: boolean; rolePlay?: Texts; lesson: GuidedLesson & Texts }>;
}) {
  const profile = useBrowserStore(profileStore);
  const saved = useBrowserStore(sessionStore);
  const run = useBrowserStore(runStore);
  const [now] = useState(Date.now);
  const ready = useStorageReady();
  const model = useModelView();
  const placement = usePlacement(profile, warmupScenes, warmupLadder ?? NO_LADDER, now);
  // The one computation the next action on Home and Practice also reads (`guided-plan.ts`, L01).
  const plan = guidedPlan({
    paths,
    course: course as CourseId,
    profile: profile ?? null,
    model,
    scenes,
    sitting: resumableSitting(saved, now),
    run: resumableRun(run, now),
    placement,
  });
  if (!ready || !plan) return null;
  const { path, focus, next } = plan;
  const resumeRun = plan.resumeRun;
  const say = (texts: Texts) => textIn(texts, locale, unwrittenIn(course, locale));
  const lessons = plan.lessons.map((row) => ({
    ...row,
    scene: scenes[row.id]!,
    // Done like the plan counts it: the test passed, or the lines hold.
    done: Boolean(row.passed) || row.evidence.standing === "steady" || row.evidence.standing === "sure",
  }));
  const doneCount = lessons.filter((row) => row.done).length;
  const progress = fill(lt.progress, { done: String(doneCount), total: String(lessons.length) });
  const checkpoint = checkpoints[path.id];
  const checkpointHref = href(locale, "chat") + "?checkpoint=" + encodeURIComponent(path.id);
  const title = (id: string) => scenes[id]?.title ?? id;
  const skip = (id: string, on: boolean) => profileStore.write(withSkipped(profileStore.read(), id, on));
  const write = (change: Record<string, string>) => profileStore.write({ ...profileStore.read(), ...change, at: new Date().toISOString() });
  const choosable = paths.filter((entry) => entry.course === course);

  if (compact) {
    return (
      <section aria-labelledby="guided-path" className="mb-6 min-w-0" data-guided-path="compact">
        <h2 id="guided-path" className="mb-0 text-sm font-medium text-fg-secondary">{lt.title}</h2>
        <p className="mb-0 mt-2 font-heading text-lg font-semibold leading-snug text-fg-primary" lang={say(path.title).lang}>{say(path.title).text}</p>
        <p className="mb-0 mt-1 text-sm text-fg-secondary">{progress}</p>
        <div className="mt-3">
          <PathSteps steps={lessons.map((row) => ({ id: row.id, title: row.scene.title, done: row.done }))} current={next?.id} label={progress} />
        </div>
        <Link href={href(locale, "practice") + "#guided-path"} className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-fg-primary underline underline-offset-4">
          {lt.view} <span aria-hidden="true" className="ml-1">→</span>
        </Link>
      </section>
    );
  }

  return (
    <section aria-labelledby="guided-path" className="border-b border-border-subtle py-10" data-guided-path>
      <h2 id="guided-path" className="scroll-mt-anchor font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">{lt.title}</h2>
      <p className="mb-0 mt-1 text-sm text-fg-secondary">
        <span lang={say(path.title).lang}>{say(path.title).text}</span> · {progress}
      </p>

      <ol className="m-0 mt-5 max-w-2xl list-none divide-y divide-border-subtle border-y border-border-subtle p-0">
        {lessons.map(({ id, scene, evidence, skipped, passed, done }, index) => {
          const isNext = id === next?.id;
          const resuming = isNext && next?.reason === "resume";
          const label = isNext ? (resuming ? lt.resume : lt.start) : done ? lt.again : lt.open;
          const status = isNext ? lt.next : passed ? lt.passed : done ? lt.done : fill(lt.lesson, { n: String(index + 1) });
          const button = isNext ? NEXT : OUTLINED;
          return (
            <li key={id} className={`py-4 ${short && !isNext ? "max-md:hidden" : ""}`} data-lesson={id} data-lesson-next={isNext || undefined} data-lesson-skipped={skipped || undefined} data-lesson-passed={passed || undefined}>
              <div className={`flex min-w-0 items-start gap-3 ${skipped ? "opacity-60" : ""}`}>
                <span
                  aria-hidden="true"
                  className={`mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums ${done ? "border-fg-primary bg-fg-primary text-surface-page" : isNext ? "border-fg-primary text-fg-primary" : "border-border-strong text-fg-muted"}`}
                >
                  {done ? "✓" : index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="m-0 font-mono text-caption uppercase tracking-caps text-fg-muted">{status}</p>
                  <h3 className="m-0 font-heading text-base font-semibold leading-snug text-fg-primary">{scene.title}</h3>
                  <p className="mb-0 mt-0.5 text-sm leading-snug text-fg-secondary" lang={say(scene.lesson).lang}>{say(scene.lesson).text}</p>
                  <p className="mb-0 mt-0.5 text-caption text-fg-muted">
                    {evidence.askable > 0 ? fill(lt.held, { held: String(evidence.held), askable: String(evidence.askable) }) : lt.noExercises}
                    {skipped && <> · {lt.skipped}</>}
                  </p>
                </div>
                {resuming && !resumeRun ? (
                  <SessionLink scope={{ kind: "scene", id }} locale={locale} className={button}>
                    {label}
                  </SessionLink>
                ) : (
                  <Link href={href(locale, "situations/" + id + (isNext && resumeRun ? "/run" : "/lesson"))} className={button} data-lesson-open={id}>
                    {label}
                  </Link>
                )}
              </div>
              {skipped && (
                <button type="button" onClick={() => skip(id, false)} className={`${QUIET} ms-10`} data-lesson-skip={id}>
                  {lt.undo}
                </button>
              )}
              {isNext && (
                <details className="group ms-10 mt-1 text-sm" data-lesson-more={id}>
                  <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-fg-secondary hover:text-fg-primary [&::-webkit-details-marker]:hidden">
                    {lt.more}
                    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" className="transition-transform group-open:rotate-180">
                      <path d={CHEVRON} strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </summary>
                  <div className="pb-2">
                    {scene.lesson.after && scene.lesson.why && scenes[scene.lesson.after] && (
                      <p className="mb-2 mt-0 text-fg-secondary" data-lesson-follows={scene.lesson.after}>
                        {fill(lt.follows, { lesson: title(scene.lesson.after) })} <span lang={say(scene.lesson.why).lang}>{say(scene.lesson.why).text}</span>
                      </p>
                    )}
                    {pathT && skills?.[id]?.map(({ skill, titles }) => (
                      <p key={skill} className="mb-2 mt-0 text-fg-secondary">
                        {fill(pathT.sameSkill, { skill: pathT.skills[skill as keyof typeof pathT.skills] ?? skill, scenes: titles.join(", ") })}
                      </p>
                    ))}
                    <ul className="m-0 flex list-none flex-col p-0">
                      <li><Link href={href(locale, "situations/" + id)} className={QUIET}>{lt.examples}</Link></li>
                      {scene.rolePlay && <li><Link className={QUIET} href={href(locale, "chat") + "?lesson=" + encodeURIComponent(id)}>{lt.rolePlay}</Link></li>}
                      {scene.playable && <li><Link className={QUIET} href={href(locale, "play/new") + "?subject=" + encodeURIComponent("scene:" + id)}>{lt.together}</Link></li>}
                      {!resuming && (
                        <li>
                          <button type="button" onClick={() => skip(id, true)} className={QUIET} data-lesson-skip={id}>{lt.skip}</button>
                        </li>
                      )}
                    </ul>
                    {pair?.byLesson[id]?.map((activity) => (
                      <details key={activity.id} className="mt-2" data-lesson-activity={activity.id}>
                        <summary className="min-h-11 cursor-pointer py-3 font-medium">{pair.t.withPartner}: {explained(activity.title, locale)}</summary>
                        <PairActivity
                          t={pair.t}
                          locale={locale}
                          activity={activity}
                          languages={[]}
                          languageName={(code) => code}
                          partnerHref={pair.exchange ? (shareLink(locale, { kind: "activity", id: activity.id }) ?? undefined) : undefined}
                        />
                      </details>
                    ))}
                  </div>
                </details>
              )}
            </li>
          );
        })}
      </ol>
      {short && (
        <Link href={href(locale, "practice/path")} prefetch={false} className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-fg-primary underline underline-offset-4 md:hidden" data-path-all>
          {lt.view} <span aria-hidden="true" className="ml-1">→</span>
        </Link>
      )}

      {/* The path's end: the same task in a conversation, without hints. A
          quiet question while lessons are open, a card once none is. */}
      {checkpoint && lessons.some(({ evidence }) => evidence.askable > 0) && (
        <div className={next ? "mt-5 max-w-2xl" : "mt-5 max-w-2xl rounded-card border border-border-subtle p-4"} data-path-checkpoint>
          <p className="m-0 font-medium text-fg-primary">{next ? lt.checkpointAsk : lt.checkpointTitle}</p>
          <p className="mb-0 mt-1 text-sm text-fg-secondary" lang={say(checkpoint).lang}>{say(checkpoint).text}</p>
          <Link className={`${next ? QUIET : OUTLINED} mt-2`} href={checkpointHref}>
            {lt.checkpointGo}
          </Link>
        </div>
      )}

      <details className="group mt-5 max-w-2xl border-t border-border-subtle" data-path-adjust>
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-2 text-sm font-medium text-fg-primary [&::-webkit-details-marker]:hidden">
          {lt.adjust}
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" className="shrink-0 text-fg-muted transition-transform group-open:rotate-180">
            <path d={CHEVRON} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <div className="grid grid-cols-safe gap-4 pb-4 sm:grid-cols-2">
          {choosable.length > 1 && (
            <label className="flex min-w-0 flex-col gap-1 text-sm text-fg-secondary">
              {lt.choosePath}
              <select value={path.id} onChange={(event) => write({ guidedPath: event.target.value })} className="min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary">
                {choosable.map((entry) => (
                  <option key={entry.id} value={entry.id}>{say(entry.title).text}</option>
                ))}
              </select>
            </label>
          )}
          <label className="flex min-w-0 flex-col gap-1 text-sm text-fg-secondary">
            {lt.focus}
            <select value={focus} onChange={(event) => write({ guidedFocus: event.target.value === "respond" ? "respond" : "understand" })} className="min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary">
              <option value="understand">{lt.focusUnderstand}</option>
              <option value="respond">{lt.focusRespond}</option>
            </select>
          </label>
        </div>
        <p className="mb-0 flex flex-wrap gap-x-5 pb-4">
          <Link className={QUIET} href={href(locale, "profile")}>{lt.editProfile}</Link>
          {pathT && <Link className={QUIET} href={href(locale, "prepare")}>{pathT.prepareLink}</Link>}
        </p>
      </details>
    </section>
  );
}
