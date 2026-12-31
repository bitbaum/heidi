"use client";

import { fill } from "@/lib/i18n/fill";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { profileStore } from "../profile/profile-store";
import { ownPathOf } from "@/lib/domain/paths/own-path";
import { withMadeTitles } from "@/lib/domain/made/path";
import { PathSteps } from "./path-steps";

export type HomePathData = { id: string; title: string; lang?: string; lessons: readonly { id: string; title: string }[] };

/**
 * The path on Today, from the lesson names alone: its name, how far, a mark
 * per lesson. The whole path section (`GuidedPathSection`) stood here first
 * and computed every lesson's evidence on each visit of the home page: under
 * load the server stopped answering (site check, 2026-12-24). A tick needs
 * only what the learner's own record says was passed.
 */
export function HomePath({ paths, titles = {}, words }: { paths: readonly HomePathData[]; /** Every situation of the course by name, for a path the learner made. */ titles?: Readonly<Record<string, string>>; words: { title: string; progress: string } }) {
  const ready = useStorageReady();
  const profile = useBrowserStore(profileStore);
  const path: HomePathData | undefined = ownPathOf(profile, withMadeTitles(titles, profile?.made)) ?? paths.find((p) => p.id === profile?.guidedPath) ?? paths[0];
  if (!ready || !path) return null;
  const steps = path.lessons.map((l) => ({ ...l, done: Boolean(profile?.lessonsPassed?.[l.id]) }));
  const progress = fill(words.progress, { done: String(steps.filter((s) => s.done).length), total: String(steps.length) });
  return (
    <section aria-label={words.title} className="min-w-0" data-home-path>
      <p className="mb-0 text-sm font-medium text-fg-secondary">{words.title}</p>
      <p className="mb-0 mt-2 font-heading text-lg font-semibold leading-snug text-fg-primary" lang={path.lang}>
        {path.title}
      </p>
      <p className="mb-0 mt-1 text-sm text-fg-secondary">{progress}</p>
      <div className="mt-3">
        <PathSteps steps={steps} current={steps.find((s) => !s.done)?.id} label={progress} />
      </div>
    </section>
  );
}
