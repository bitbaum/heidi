"use client";

import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useStorageReady } from "@/lib/browser/store";
import { courseProgress, type Catalog } from "@/lib/domain/practice/round";
import { useModelView } from "../sync/sync-stores";

/**
 * How far through the course, from the learner's own answers: words met and
 * situations started, each against what the course holds.
 *
 * Two thin bars and two counts. Not a score — nothing here says how WELL,
 * only how much has been met, and the labels say "met" and "started" for that
 * reason. Shown where a sitting starts and where it ends, the two moments the
 * question "am I getting anywhere" is actually asked.
 */
export function CourseProgress({
  t,
  catalog,
  className = "",
}: {
  t: Dictionary["practice"]["fresh"];
  catalog: Catalog;
  className?: string;
}) {
  const ready = useStorageReady();
  const model = useModelView();
  const progress = courseProgress(model, catalog);
  const rows = [
    { label: t.courseWords, ...progress.words },
    { label: t.courseScenes, ...progress.scenes },
  ];

  return (
    <section aria-label={t.courseTitle} className={className}>
      <h2 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.courseTitle}</h2>
      <ul className="mt-2 flex flex-col gap-3">
        {rows.map((row) => (
          <li key={row.label}>
            {/* Room kept while storage is read, so the counts do not jump in. */}
            <p className="mb-1 min-h-5 text-sm text-fg-secondary">
              {ready ? fill(row.label, { n: String(row.n), total: String(row.total) }) : ""}
            </p>
            <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-border-subtle">
              <div
                className="h-full rounded-full bg-fg-primary transition-[width] duration-300 motion-reduce:transition-none"
                style={{ width: ready && row.total > 0 ? `${Math.max(row.n > 0 ? 2 : 0, Math.round((row.n / row.total) * 100))}%` : "0%" }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
