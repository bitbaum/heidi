"use client";

import Link from "next/link";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { lessonStates } from "@/lib/domain/lessons/lesson";
import { fill } from "@/lib/i18n/fill";
import { profileStore } from "../profile/profile-store";

const FILLED = "inline-flex min-h-11 shrink-0 items-center rounded-control bg-action px-4 text-sm font-semibold text-on-action hover:opacity-90";
const OUTLINED = "inline-flex min-h-11 shrink-0 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised";

/**
 * The writing path's lessons in order, as the guided path draws its own: the
 * first not yet passed is the one filled button, a passed one says so. It was
 * four equal «Open the lesson» links and no way to tell where one stood
 * (walked as an engineer preparing for fide, 2026-12-16).
 */
export function WritingPathList({ lessons, t }: {
  lessons: readonly { id: string; title: string; href: string }[];
  /** Status and button words (`learning.path`), and «Lesson {n}». */
  t: { next: string; passed: string; start: string; open: string; lesson: string };
}) {
  const ready = useStorageReady();
  const profile = useBrowserStore(profileStore);
  const states = lessonStates(lessons.map((l) => l.id), ready ? (profile?.lessonsPassed ?? {}) : {}, false);
  return (
    <ol className="m-0 max-w-2xl list-none divide-y divide-border-subtle border-y border-border-subtle p-0" data-writing-path>
      {lessons.map((l, i) => {
        const state = states[l.id];
        const next = ready && state === "next";
        return (
          <li key={l.id} className="flex min-w-0 items-start gap-3 py-4" data-writing-lesson={l.id} data-lesson-state={ready ? state : undefined}>
            <span
              aria-hidden="true"
              className={`mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums ${state === "passed" ? "border-fg-primary bg-fg-primary text-surface-page" : next ? "border-fg-primary text-fg-primary" : "border-border-strong text-fg-muted"}`}
            >
              {state === "passed" ? "✓" : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="m-0 font-mono text-caption uppercase tracking-caps text-fg-muted">
                {next ? t.next : state === "passed" ? t.passed : fill(t.lesson, { n: String(i + 1) })}
              </p>
              <h2 className="m-0 font-heading text-base font-semibold leading-snug text-fg-primary">{l.title}</h2>
            </div>
            <Link href={l.href} className={next ? FILLED : OUTLINED}>
              {next ? t.start : t.open}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
