"use client";

import Link from "next/link";
import { useState } from "react";
import { runStore, sessionStore } from "@/lib/browser/practice-stores";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import type { LearningPath } from "@/lib/domain/paths/path";
import { guidedPlan, withSkipped, type GuidedLesson } from "@/lib/domain/paths/guided-plan";
import { resumableRun, resumableSitting } from "@/lib/domain/paths/resumable";
import type { CourseId } from "@/lib/course/registry";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/routes";
import type { Locale } from "@/lib/i18n/locales";
import { useModelView } from "../sync/sync-stores";
import { SessionLink } from "../session/links";
import { explained, type Activity } from "@/lib/domain/exchange/activity";
import { PairActivity } from "../stammtisch/exchange/activity";
import { shareLink } from "@/lib/config/sharing";
import { LessonRolePlay } from "./lesson-role-play";
import { profileStore } from "./profile-store";
import { usePlacement } from "./use-placement";

const QUIET_ACTION = "mt-3 inline-flex min-h-11 items-center gap-2 rounded-control border border-border-strong px-4 font-medium text-fg-primary hover:bg-surface-page";

export function GuidedPath({ locale, course, paths, scenes, checkpoints, lt, pair, compact = false, warmupScenes, placementT, skills, pathT }: {
  /** Per lesson, the other scenes that practise the same skill, by title (L06). */
  skills?: Readonly<Record<string, readonly { skill: string; titles: readonly string[] }[]>>;
  pathT?: Dictionary["learningPath"];
  /** Which scene each warm-up line comes from, so the warm-up's portrait can place the learner (L02). */
  warmupScenes?: Readonly<Record<string, string>>;
  placementT?: Dictionary["placement"];
  locale: Locale;
  /** Why a lesson follows, and «Skip, I know this» (`learning.path`, L03). */
  lt: Dictionary["learning"]["path"];
  /** The course's pair activities by lesson (`domain/exchange/activity.ts`): offered under the lesson they follow. */
  pair?: { t: Dictionary["stammtisch"]["exchange"]["activity"]; byLesson: Readonly<Record<string, readonly Activity[]>>; exchange: boolean };
  course: string;
  compact?: boolean;
  checkpoints: Readonly<Record<string, { de: string; en: string }>>;
  paths: readonly LearningPath[];
  scenes: Record<string, { title: string; lines: number[]; playable: boolean; canTest: boolean; rolePlay?: { de: string; en: string }; lesson: GuidedLesson & { de: string; en: string } }>;
}) {
  const profile = useBrowserStore(profileStore);
  const saved = useBrowserStore(sessionStore);
  const run = useBrowserStore(runStore);
  const [now] = useState(Date.now);
  const ready = useStorageReady();
  const model = useModelView();
  const german = locale === "de";
  const placement = usePlacement(profile, warmupScenes, now);
  const immediate = placement.immediate;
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
  const lessons = plan.lessons.map((row) => ({ ...row, scene: scenes[row.id]! }));
  const featured = next ? scenes[next.id] : undefined;
  const checkpoint = checkpoints[path.id];
  const checkpointHref = href(locale, "chat") + "?checkpoint=" + encodeURIComponent(path.id);
  const language = german ? "de" : "en";
  const title = (id: string) => scenes[id]?.title ?? id;
  // Home and Practice lead with the one next action (L01): the path's own button is outlined under it.
  const action = QUIET_ACTION;
  const skip = (id: string, on: boolean) => profileStore.write(withSkipped(profileStore.read(), id, on));
  /** «Why this follows»: the authored line, under the lesson it builds on (L03). */
  const follows = (id: string) => {
    const lesson = scenes[id]?.lesson;
    if (!lesson?.after || !lesson.why || !scenes[lesson.after]) return null;
    return (
      <p className="mt-1 text-sm text-fg-secondary" data-lesson-follows={lesson.after} lang={language}>
        {fill(lt.follows, { lesson: title(lesson.after) })} {lesson.why[language]}
      </p>
    );
  };

  return (
    <section aria-labelledby="guided-path" lang={german ? "de" : "en"} className="mb-8 border-b border-border-subtle pb-8">
      <h2 id="guided-path" className="font-heading text-xl font-semibold">{german ? "Dein Lernweg" : "Your learning path"}</h2>
      <p className="mt-2 text-sm text-fg-secondary">
        {german ? "Übe Schritt für Schritt. Dein Profil bestimmt den Vorschlag." : "Practise step by step. Your profile informs the recommendation."}
      </p>
      {next && featured && (
        <div className="mt-4 rounded-card border border-border-subtle p-4">
          <h3 className="font-medium">{featured.lesson[language]}</h3>
          {placementT && immediate && path.immediate?.includes(immediate) && !profile?.guidedPath && (
            <p className="mt-1 text-sm text-fg-secondary">{fill(placementT.reason.immediate, { goal: placementT.goal.options[immediate] })}</p>
          )}
          {placementT && next.reason === "placement" ? <p className="mt-1 text-sm text-fg-secondary">{placementT.reason.warmup}</p> : null}
          {next.reason !== "placement" && <p className="mt-1 text-sm text-fg-secondary">{next.reason === "resume"
            ? german ? "Du kannst an deiner letzten Stelle weiterüben." : "Pick up where you left off."
            : next.reason === "focus"
              ? focus === "understand"
                ? german ? "Als Nächstes übst du das Verstehen." : "Your next step builds understanding."
                : german ? "Als Nächstes übst du, selbst zu antworten." : "Your next step builds confidence replying."
              : german ? "Diese Situation ist in deinem Lernweg als Nächstes dran." : "This is the next open lesson on your path."}</p>}
          {follows(next.id)}
          {next.reason === "resume" && !resumeRun ? (
            <SessionLink scope={{ kind: "scene", id: next.id }} locale={locale} className={action}>
              {german ? "Übung fortsetzen" : "Resume practice"}
            </SessionLink>
          ) : (
            <Link
              href={href(locale, "situations/" + next.id + (resumeRun ? "/run" : "/lesson"))}
              className={action}
              data-lesson-open={next.id}
            >
              {resumeRun
                ? german ? "Lektion fortsetzen" : "Resume lesson"
                : german ? "Lektion beginnen" : "Start the lesson"}
            </Link>
          )}
          {next.reason !== "resume" && (
            <button type="button" onClick={() => skip(next.id, true)} className="mt-2 inline-flex min-h-11 items-center text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary" data-lesson-skip={next.id}>
              {lt.skip}
            </button>
          )}
        </div>
      )}
      {!next && checkpoint && lessons.some(({ evidence }) => evidence.askable > 0) && (
        <div className="mt-4 rounded-card border border-border-subtle p-4">
          <h3 className="font-medium">{german ? "Jetzt im Gespräch ausprobieren" : "Try it in conversation"}</h3>
          <p className="mt-1 text-sm text-fg-secondary">{checkpoint[language]}</p>
          <Link className={action} href={checkpointHref}>
            {german ? "Aufgabe ohne Hinweise versuchen" : "Try the challenge without hints"}
          </Link>
        </div>
      )}
      {compact ? (
        <Link href={href(locale, "practice") + "#guided-path"} className="inline-flex min-h-11 items-center underline">
          {german ? "Lernweg ansehen" : "View learning path"}
        </Link>
      ) : <>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="min-w-0 max-w-full">
          <span className="sr-only">{german ? "Lernweg wählen" : "Choose a learning path"}</span>
          <select value={path.id} onChange={(event) => profileStore.write({ ...profileStore.read(), guidedPath: event.target.value, at: new Date().toISOString() })} className="min-h-11 max-w-full rounded-control border border-border-strong bg-surface-page px-3">
            {paths.filter((entry) => entry.course === course).map((entry) => (
              <option key={entry.id} value={entry.id}>{entry.title[language]}</option>
            ))}
          </select>
        </label>
        <Link className="inline-flex min-h-11 items-center underline" href={href(locale, "chat") + "?talk=1"}>{german ? "Mit Heidi sprechen" : "Talk with Heidi"}</Link>
        <Link className="inline-flex min-h-11 items-center underline" href={href(locale, "profile")}>{german ? "Lernprofil bearbeiten" : "Edit learning profile"}</Link>
        {pathT && <Link className="inline-flex min-h-11 items-center underline" href={href(locale, "prepare")}>{pathT.prepareLink}</Link>}
      </div>
      <label className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        {german ? "Was möchtest du zuerst üben?" : "What do you want to practise first?"}
        <select value={focus} onChange={(event) => {
          const guidedFocus = event.target.value === "respond" ? "respond" : "understand";
          profileStore.write({ ...profileStore.read(), guidedFocus, at: new Date().toISOString() });
        }} className="min-h-11 rounded-control border border-border-strong bg-surface-page px-3">
          <option value="understand">{german ? "Mehr verstehen" : "Understand more"}</option>
          <option value="respond">{german ? "Selbst antworten" : "Reply with confidence"}</option>
        </select>
      </label>
      <label className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        {german ? "Übungsart" : "Practice format"}
        <select value={profile?.guidedFeedback ?? "practice"} onChange={(event) => {
          const guidedFeedback = event.target.value === "test" ? "test" : "practice";
          profileStore.write({ ...profileStore.read(), guidedFeedback, at: new Date().toISOString() });
        }} className="min-h-11 rounded-control border border-border-strong bg-surface-page px-3">
          <option value="practice">{german ? "Üben mit Rückmeldung" : "Practice with feedback"}</option>
          <option value="test">{german ? "Test ohne Hinweise" : "Test without hints"}</option>
        </select>
      </label>
      <ol className="mt-3 divide-y divide-border-subtle">
        {lessons.map(({ id, scene, evidence, skipped, passed }, index) => (
          <li key={id} className="py-3" data-lesson-skipped={skipped || undefined} data-lesson-passed={passed || undefined}>
            <h3 className="font-medium">
              {german ? "Lektion" : "Lesson"} {index + 1} · {scene.title}
              {passed && <span className="ms-2 text-sm font-normal text-fg-secondary">✓ {german ? "Test bestanden" : "Test passed"}</span>}
            </h3>
            <Link href={href(locale, "situations/" + id + "/lesson")} className="inline-flex min-h-11 items-center font-medium underline">
              {german ? "Zur Lektion" : "Open the lesson"}
            </Link>
            {follows(id)}
            <p className="mb-0 flex flex-wrap items-center gap-x-3 text-sm text-fg-secondary">
              {skipped && <span>{lt.skipped}</span>}
              <button type="button" onClick={() => skip(id, !skipped)} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-fg-primary" data-lesson-skip={id}>
                {skipped ? lt.undo : lt.skip}
              </button>
            </p>
            <p className="text-sm text-fg-secondary">{evidence.askable > 0 ? <>{evidence.held}/{evidence.askable} {german ? "Sätze gefestigt" : "lines holding"}</> : german ? "Noch keine Übungen verfügbar" : "No exercises available yet"}</p>
            <p className="text-sm">{scene.lesson[language]}</p>
            {pathT && skills?.[id]?.map(({ skill, titles }) => (
              <p key={skill} className="text-sm text-fg-secondary">
                {fill(pathT.sameSkill, { skill: pathT.skills[skill as keyof typeof pathT.skills] ?? skill, scenes: titles.join(", ") })}
              </p>
            ))}
            <Link href={href(locale, "situations/" + id)} className="inline-flex min-h-11 items-center underline">
              {german ? "Beispiele ansehen" : "Study the examples"}
            </Link>
            <div className="flex flex-wrap gap-x-4">
              {evidence.askable > 0 && <SessionLink scope={{ kind: "scene", id }} locale={locale} flow={scene.canTest ? profile?.guidedFeedback : "practice"} className="inline-flex min-h-11 items-center underline">
                {id === next?.id ? german ? "Hier weiterüben" : "Practise next" : german ? "Üben" : "Practise"}
              </SessionLink>}
            </div>
            {scene.rolePlay && <LessonRolePlay locale={locale} prompt={scene.rolePlay} />}
            {pair?.byLesson[id]?.map((activity) => (
              <details key={activity.id} className="mt-2 text-sm" data-lesson-activity={activity.id}>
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
            <div className="flex flex-wrap gap-x-4">
              {scene.rolePlay && <Link className="inline-flex min-h-11 items-center underline" href={href(locale, "chat") + "?lesson=" + encodeURIComponent(id)}>
                {german ? "Rollenspiel mit Heidi" : "Role-play with Heidi"}
              </Link>}
              {scene.playable && <Link className="inline-flex min-h-11 items-center underline" href={href(locale, "play/new") + "?subject=" + encodeURIComponent("scene:" + id)}>
                {german ? "Zusammen üben" : "Practise together"}
              </Link>}
            </div>
          </li>
        ))}
      </ol>
      {next && checkpoint && (
        <details className="mt-3 text-sm">
          <summary className="min-h-11 cursor-pointer py-3">{german ? "Kann ich das schon allein?" : "Can I do this on my own?"}</summary>
          <p>{checkpoint[language]}</p>
          <Link href={checkpointHref} className="inline-flex min-h-11 items-center underline">
            {german ? "Aufgabe ohne Hinweise versuchen" : "Try the challenge without hints"}
          </Link>
        </details>
      )}
      </>}
    </section>
  );
}
