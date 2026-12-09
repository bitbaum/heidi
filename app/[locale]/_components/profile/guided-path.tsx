"use client";

import Link from "next/link";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { recommendPath, type LearningPath } from "@/lib/domain/paths/path";
import { strengthOf } from "@/lib/domain/practice/situation-strength";
import { href } from "@/lib/i18n/routes";
import type { Locale } from "@/lib/i18n/locales";
import { useModelView } from "../sync/sync-stores";
import { SessionLink } from "../session/links";
import { profileStore } from "./profile-store";

export function GuidedPath({ locale, course, paths, scenes }: {
  locale: Locale;
  course: string;
  paths: readonly LearningPath[];
  scenes: Record<string, { title: string; lines: number[]; playable: boolean; canTest: boolean }>;
}) {
  const profile = useBrowserStore(profileStore);
  const ready = useStorageReady();
  const model = useModelView();
  const german = locale === "de";
  const recommended = recommendPath(paths, course, profile?.reasons ?? []);
  const path = paths.find((entry) => entry.course === course && entry.id === profile?.guidedPath) ?? recommended;
  if (!ready || !path) return null;

  const lessons = path.lessons.map((id) => {
    const scene = scenes[id]!;
    const evidence = strengthOf(id, model, new Set(scene.lines));
    return { id, scene, evidence };
  });
  const next = lessons.find(({ evidence }) => evidence.askable > 0 && evidence.standing !== "steady" && evidence.standing !== "sure")?.id;

  return (
    <section aria-labelledby="guided-path" lang={german ? "de" : "en"} className="mb-8 border-b border-border-subtle pb-8">
      <h2 id="guided-path" className="font-heading text-xl font-semibold">{german ? "Dein Lernweg" : "Your learning path"}</h2>
      <p className="mt-2 text-sm text-fg-secondary">
        {german ? "Übe Schritt für Schritt. Dein Profil bestimmt den Vorschlag." : "Practise step by step. Your profile informs the recommendation."}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label>
          <span className="sr-only">{german ? "Lernweg wählen" : "Choose a learning path"}</span>
          <select value={path.id} onChange={(event) => profileStore.write({ ...profileStore.read(), guidedPath: event.target.value, at: new Date().toISOString() })} className="min-h-11 rounded-control border border-border-strong bg-surface-page px-3">
            {paths.filter((entry) => entry.course === course).map((entry) => (
              <option key={entry.id} value={entry.id}>{entry.id === "work"
                ? german ? "Arbeit in Zürich" : "Working in Zürich"
                : german ? "Ins Gespräch kommen" : "Joining a conversation"}</option>
            ))}
          </select>
        </label>
        <Link className="inline-flex min-h-11 items-center underline" href={href(locale, "profile")}>{german ? "Lernprofil bearbeiten" : "Edit learning profile"}</Link>
      </div>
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
            <p className="text-sm text-fg-secondary">{evidence.askable > 0 ? `${evidence.held}/${evidence.askable} ${german ? "Sätze gefestigt" : "lines holding"}` : german ? "Noch keine Übungen verfügbar" : "No exercises available yet"}</p>
            <div className="flex flex-wrap gap-x-4">
              {evidence.askable > 0 && <SessionLink scope={{ kind: "scene", id }} locale={locale} flow={scene.canTest ? profile?.guidedFeedback : "practice"} className="inline-flex min-h-11 items-center underline">
                {id === next ? german ? "Hier weiterüben" : "Practise next" : german ? "Üben" : "Practise"}
              </SessionLink>}
              {scene.playable && <Link className="inline-flex min-h-11 items-center underline" href={href(locale, "play/new") + "?subject=" + encodeURIComponent("scene:" + id)}>
                {german ? "Zusammen üben" : "Practise together"}
              </Link>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
