"use client";

import Link from "next/link";
import { useState } from "react";
import { runStore, sessionStore } from "@/lib/browser/practice-stores";
import { RESUME_WITHIN_MS } from "@/lib/domain/practice/resume";
import { RUN_RESUME_WITHIN_MS, runOver } from "@/lib/domain/situations/run";
import { sittingKey } from "@/lib/domain/practice/sitting";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { nextLesson, orderLessons, recommendPath, startingFocus, type LearningPath, type LessonFocus } from "@/lib/domain/paths/path";
import { strengthOf } from "@/lib/domain/practice/situation-strength";
import { href } from "@/lib/i18n/routes";
import type { Locale } from "@/lib/i18n/locales";
import { useModelView } from "../sync/sync-stores";
import { SessionLink } from "../session/links";
import { SCENE_ACTION } from "../shared/scene";
import { LessonRolePlay } from "./lesson-role-play";
import { profileStore } from "./profile-store";
import { warmupStore } from "@/lib/browser/warmup-store";
import { portrait } from "@/lib/domain/warmup/run";
import { currentImmediate, type Placement } from "@/lib/domain/paths/placement";
import { fill } from "@/lib/i18n/fill";
import type { Dictionary } from "@/lib/i18n";
import { bridgeLevelStore } from "../shared/use-meaning";

export function GuidedPath({ locale, course, paths, scenes, checkpoints, compact = false, warmupScenes, placementT, skills, pathT }: {
  /** Per lesson, the other scenes that practise the same skill, by title (L06). */
  skills?: Readonly<Record<string, readonly { skill: string; titles: readonly string[] }[]>>;
  pathT?: Dictionary["learningPath"];
  /** Which scene each warm-up line comes from, so the warm-up's portrait can place the learner (L02). */
  warmupScenes?: Readonly<Record<string, string>>;
  placementT?: Dictionary["placement"];
  locale: Locale;
  course: string;
  compact?: boolean;
  checkpoints: Readonly<Record<string, { de: string; en: string }>>;
  paths: readonly LearningPath[];
  scenes: Record<string, { title: string; lines: number[]; playable: boolean; canTest: boolean; rolePlay?: { de: string; en: string }; lesson: { focus: LessonFocus; de: string; en: string } }>;
}) {
  const profile = useBrowserStore(profileStore);
  const saved = useBrowserStore(sessionStore);
  const run = useBrowserStore(runStore);
  const [now] = useState(Date.now);
  const ready = useStorageReady();
  const model = useModelView();
  const german = locale === "de";
  const bridge = useBrowserStore(bridgeLevelStore);
  const warmup = useBrowserStore(warmupStore);
  const immediate = currentImmediate(profile?.immediate, now);
  const warmed = warmup && warmupScenes ? portrait(warmup.answers, (id) => warmupScenes[id]) : null;
  const placement: Placement = { bridge, production: profile?.produce ?? null, warmup: warmed, immediate };
  const recommended = recommendPath(paths, course, profile?.reasons ?? [], profile?.interests, immediate);
  const path = paths.find((entry) => entry.course === course && entry.id === profile?.guidedPath) ?? recommended;
  if (!ready || !path) return null;

  const focus = startingFocus(profile?.guidedFocus, profile?.hears, model.skills, placement);
  const available = path.lessons.flatMap((id) => {
    const scene = scenes[id];
    if (!scene) return [];
    return [{ id, scene, evidence: strengthOf(id, model, new Set(scene.lines)) }];
  });
  const lessons = orderLessons(available, focus, ({ scene }) => scene.lesson.focus);
  const resumable = saved && saved.at < saved.ids.length && now - Date.parse(saved.savedAt) <= RESUME_WITHIN_MS;
  const savedLesson = resumable ? lessons.find(({ id }) =>
    saved.key === sittingKey({ scope: { kind: "scene", id }, mode: "mixed" }),
  )?.id : undefined;
  const runLesson = run && run.at > 0 && !runOver(run) && now - Date.parse(run.savedAt) <= RUN_RESUME_WITHIN_MS
    ? lessons.find(({ id }) => id === run.scene)?.id
    : undefined;
  const resumeRun = runLesson && (!savedLesson || Date.parse(run!.savedAt) >= Date.parse(saved!.savedAt));
  const resumeId = resumeRun ? runLesson : savedLesson;
  const next = nextLesson(lessons.map(({ id, scene, evidence }) => ({
    id,
    focus: scene.lesson.focus,
    playable: evidence.askable > 0 || id === runLesson,
    steady: evidence.standing === "steady" || evidence.standing === "sure",
  })), focus, resumeId, warmed);
  const featured = next ? scenes[next.id] : undefined;
  const checkpoint = checkpoints[path.id];
  const checkpointHref = href(locale, "chat") + "?checkpoint=" + encodeURIComponent(path.id);
  const language = german ? "de" : "en";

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
          {next.reason === "resume" && !resumeRun ? (
            <SessionLink scope={{ kind: "scene", id: next.id }} locale={locale} className={SCENE_ACTION}>
              {german ? "Übung fortsetzen" : "Resume practice"}
            </SessionLink>
          ) : (
            <Link
              href={href(locale, "situations/" + next.id + (resumeRun ? "/run" : ""))}
              className={SCENE_ACTION}
            >
              {resumeRun
                ? german ? "Lektion fortsetzen" : "Resume lesson"
                : german ? "Mit Beispielen beginnen" : "Start with examples"}
            </Link>
          )}
        </div>
      )}
      {!next && checkpoint && lessons.some(({ evidence }) => evidence.askable > 0) && (
        <div className="mt-4 rounded-card border border-border-subtle p-4">
          <h3 className="font-medium">{german ? "Jetzt im Gespräch ausprobieren" : "Try it in conversation"}</h3>
          <p className="mt-1 text-sm text-fg-secondary">{checkpoint[language]}</p>
          <Link className={SCENE_ACTION} href={checkpointHref}>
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
        {lessons.map(({ id, scene, evidence }, index) => (
          <li key={id} className="py-3">
            <h3 className="font-medium">{german ? "Lektion" : "Lesson"} {index + 1} · {scene.title}</h3>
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
