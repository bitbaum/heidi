"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { runStore, sessionStore } from "@/lib/browser/practice-stores";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import type { LearningPath, StartingFocus } from "@/lib/domain/paths/path";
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
import { isOwnPath, withOwnPath, withoutOwnPath } from "@/lib/domain/paths/own-path";
import { isMadeId, withMade } from "@/lib/domain/made/made";
import { lessonPage, withMadeLessons } from "@/lib/domain/made/path";
import { PathChooser, type MakerCatalog } from "./path-chooser";
import { NO_LADDER, type WarmupLadder } from "@/lib/domain/warmup/ladder";

const QUIET = "inline-flex min-h-11 items-center text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary";
// The next lesson's button is the one filled button of the pages a path is
// shown on: on /practice the mixed round under it is outlined (`StartCard`).
const NEXT = "mt-4 flex min-h-12 w-full items-center justify-center rounded-control bg-action px-5 text-base font-semibold text-on-action hover:opacity-90 sm:inline-flex sm:w-auto";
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
 * Choosing another path, or making one, stands under the list on the path's
 * own page (`path-chooser.tsx`); elsewhere a link leads there.
 *
 * Compact (the personal start page) is three lines: the path, how far, and a
 * link to the list.
 *
 * The lesson texts are the course's, in the reader's language where it wrote
 * one (`textIn`); the words around them are the dictionaries' (`learning.path`).
 */
export function GuidedPath({ locale, course, paths, scenes: ofCourse, checkpoints, lt, pair, compact = false, short = false, warmupScenes, warmupLadder, skills, pathT, catalog, micT }: {
  /** The microphone's words, for the box a new path is described in. */
  micT?: Dictionary["chat"];
  /** Per lesson, the other scenes that practise the same skill, by title (L06). */
  skills?: Readonly<Record<string, readonly { skill: string; titles: readonly string[] }[]>>;
  pathT?: Dictionary["learningPath"];
  /** What a path can be made of; given where paths are chosen and made (`/practice/path`), absent where the path is only shown. */
  catalog?: MakerCatalog;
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
  // The course's lessons and the ones written for this learner (`made/path.ts`), read alike from here on.
  const scenes = useMemo(() => withMadeLessons(ofCourse, profile?.made), [ofCourse, profile?.made]) as typeof ofCourse;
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
  const write = (change: Record<string, string>) => profileStore.write({ ...profileStore.read(), ...change, at: new Date().toISOString() });
  const chooser = (current: string, first: StartingFocus) => pathT && catalog && micT && (
    <PathChooser
      key={String(ready)}
      ready={ready}
      locale={locale}
      course={course as CourseId}
      paths={paths.filter((entry) => entry.course === course)}
      own={profile?.ownPaths ?? []}
      current={current}
      focus={first}
      t={pathT.own}
      madeT={pathT.made}
      micT={micT}
      made={profile?.made ?? []}
      prepareLink={pathT.prepareLink}
      profileLink={lt.editProfile}
      catalog={catalog}
      onChoose={(id) => write({ guidedPath: id })}
      onFocus={(value) => write({ guidedFocus: value })}
      onSaved={(path, made) => { profileStore.write(withMade(withOwnPath(profileStore.read(), path), made)); document.getElementById("guided-path")?.scrollIntoView(); }}
      onDeleted={(id) => profileStore.write(withoutOwnPath(profileStore.read(), id))}
    />
  );
  // A link to one path (`?path=exam-b1`, from an exam's page) makes it the learner's; the address then says only where they are.
  const linked = Boolean(catalog) && ready;
  useEffect(() => {
    if (!linked) return;
    const id = new URLSearchParams(window.location.search).get("path");
    if (!id) return;
    if (paths.some((entry) => entry.course === course && entry.id === id)) profileStore.write({ ...profileStore.read(), guidedPath: id, at: new Date().toISOString() });
    window.history.replaceState(null, "", window.location.pathname);
  }, [linked, paths, course]);
  if (!ready) return null;
  // A course without paths of its own still lets a learner make one.
  if (!plan) return catalog ? <section className="py-10" data-guided-path>{chooser("", "understand")}</section> : null;
  const { path, focus, next } = plan;
  const resumeRun = plan.resumeRun;
  // A path somebody made is named in their words, whatever language those are in.
  const say = (texts: Texts): { text: string; lang?: string } => (texts === path.title && isOwnPath(path.id) ? { text: texts.en } : textIn(texts, locale, unwrittenIn(course, locale)));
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
    <section aria-labelledby="guided-path" className={short ? "pb-6 pt-8" : "py-8"} data-guided-path>
      <h2 id="guided-path" className="scroll-mt-anchor font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary" {...(short ? {} : { lang: say(path.title).lang })}>{short ? lt.title : say(path.title).text}</h2>
      {/* On the path's own page the page title already says what this is, so the heading is the path. */}
      <p className="mb-0 mt-1 text-sm text-fg-secondary">
        {short && <><span lang={say(path.title).lang}>{say(path.title).text}</span> · </>}{progress}
      </p>
      {catalog && (
        <a href="#choose" className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-fg-primary underline underline-offset-4" data-path-change>
          {lt.adjust}
        </a>
      )}

      <ol className="m-0 mt-4 max-w-2xl list-none divide-y divide-border-subtle p-0">
        {lessons.map(({ id, scene, evidence, skipped, passed, done }, index) => {
          const isNext = id === next?.id;
          const resuming = isNext && next?.reason === "resume";
          const label = resuming ? lt.resume : lt.start;
          const status = isNext ? lt.next : passed ? lt.passed : done ? lt.done : fill(lt.lesson, { n: String(index + 1) });
          return (
            <li key={id} className={isNext ? "my-3 rounded-card border-2 border-fg-primary p-4" : short ? "max-md:hidden" : ""} data-lesson={id} data-lesson-next={isNext || undefined} data-lesson-skipped={skipped || undefined} data-lesson-passed={passed || undefined}>
              {isNext ? (
                <>
                  <p className="m-0 text-sm font-medium text-fg-secondary">{status}</p>
                  <h3 className="m-0 mt-1 font-heading text-lg font-semibold leading-snug text-fg-primary">{scene.title}</h3>
                  <p className="mb-0 mt-1 text-base leading-normal text-fg-secondary" lang={say(scene.lesson).lang}>{say(scene.lesson).text}</p>
                  {evidence.held > 0 && <p className="mb-0 mt-1 text-sm text-fg-muted">{fill(lt.held, { held: String(evidence.held), askable: String(evidence.askable) })}</p>}
                  {resuming && !resumeRun ? (
                    <SessionLink scope={{ kind: "scene", id }} locale={locale} className={NEXT}>{label}</SessionLink>
                  ) : (
                    <Link href={href(locale, resumeRun && !isMadeId(id) ? "situations/" + id + "/run" : lessonPage(id))} className={NEXT} data-lesson-open={id}>{label}</Link>
                  )}
                </>
              ) : (
                <Link
                  href={href(locale, lessonPage(id))}
                  className={`flex min-h-14 min-w-0 items-center gap-3 py-3 ${skipped ? "opacity-60" : ""}`}
                  data-lesson-open={id}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums ${done ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-strong text-fg-muted"}`}
                  >
                    {done ? "✓" : index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-heading text-base font-semibold leading-snug text-fg-primary">{scene.title}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-fg-secondary" lang={say(scene.lesson).lang}>{say(scene.lesson).text}</span>
                    {(done || skipped || evidence.held > 0) && (
                      <span className="mt-0.5 block text-sm text-fg-muted">
                        {[done ? status : null, evidence.held > 0 ? fill(lt.held, { held: String(evidence.held), askable: String(evidence.askable) }) : null, skipped ? lt.skipped : null].filter(Boolean).join(" · ")}
                      </span>
                    )}
                  </span>
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-fg-muted">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </Link>
              )}
              {skipped && (
                <button type="button" onClick={() => skip(id, false)} className={`${QUIET} ms-10`} data-lesson-skip={id}>
                  {lt.undo}
                </button>
              )}
              {isNext && (
                <details className="group mt-1 text-sm" data-lesson-more={id}>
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
                      {!isMadeId(id) && <li><Link href={href(locale, "situations/" + id)} className={QUIET}>{lt.examples}</Link></li>}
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

      {pathT && (catalog ? (
        <div className="mt-10">
          {chooser(path.id, focus)}
        </div>
      ) : (
        <Link href={href(locale, "practice/path") + "#choose"} prefetch={false} className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-fg-primary underline underline-offset-4" data-path-change>
          {lt.adjust}
        </Link>
      ))}
    </section>
  );
}
