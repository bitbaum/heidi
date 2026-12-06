"use client";

import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useStorageReady } from "@/lib/browser/store";
import { leadTopics, topicProgress, type Catalog } from "@/lib/domain/practice/round";
import type { Scope } from "@/lib/domain/practice/scope";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { useModelView } from "../sync/sync-stores";

/**
 * How much of THIS topic is left, beside how far through the course
 * (`course-progress.tsx`): «Am Apéro: 5 of 12 lines mastered, 7 left».
 *
 * G, 2026-12-06: "still doesn't show how much of this topic I have left to
 * do." The course-wide counts were the only numbers at the end of a sitting,
 * and 21 of 299 says nothing about the situation just practised. The topic
 * the sitting was opened on comes first (`leadTopics`), then the ones it
 * asked most, then the situation the ending hands over to; "mastered" is what the app already calls holding (`round.ts`
 * `topicProgress`), so this agrees with the situation pages.
 *
 * The same thin bar and one line as the course rows: one shape per kind.
 * Nothing is drawn when the sitting had no topic to count.
 */
export function TopicProgress({
  t,
  catalog,
  session,
  scope,
  also,
  sceneNames,
  groupNames,
}: {
  t: Dictionary["practice"]["fresh"];
  catalog: Catalog;
  /** The questions just asked. */
  session: readonly PracticeItem[];
  /** What the sitting was opened on: its topic is named first. */
  scope?: Scope;
  /** Situations to name as well: the one the ending hands over to. */
  also?: readonly string[];
  sceneNames: Readonly<Record<string, string>>;
  groupNames: Readonly<Record<string, string>>;
}) {
  const ready = useStorageReady();
  const model = useModelView();
  const rows = topicProgress(model, catalog, session, also, scope ? leadTopics(scope) : []);
  if (rows.length === 0) return null;

  return (
    <section aria-label={t.topicTitle} data-topic-progress>
      <h2 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.topicTitle}</h2>
      <ul className="mt-2 flex flex-col gap-3">
        {rows.map((row) => {
          const name = (row.kind === "scene" ? sceneNames[row.id] : groupNames[row.id]) ?? row.id;
          const counts = { n: String(row.mastered), total: String(row.total), left: String(row.left) };
          const line = row.left === 0 ? fill(row.kind === "scene" ? t.topicLinesDone : t.topicWordsDone, counts) : fill(row.kind === "scene" ? t.topicLines : t.topicWords, counts);
          return (
            <li key={`${row.kind}:${row.id}`} data-topic={row.id}>
              {/* Room kept while storage is read, so the counts do not jump in. */}
              <p className="mb-1 min-h-5 min-w-0 text-sm text-fg-secondary">
                {ready ? (
                  <>
                    <span className="font-medium text-fg-primary">{name}:</span> {line}
                  </>
                ) : (
                  ""
                )}
              </p>
              <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-border-subtle">
                <div
                  className="h-full rounded-full bg-fg-primary transition-[width] duration-300 motion-reduce:transition-none"
                  style={{ width: ready ? `${Math.max(row.mastered > 0 ? 2 : 0, Math.round((row.mastered / row.total) * 100))}%` : "0%" }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
