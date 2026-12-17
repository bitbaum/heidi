"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { plural } from "@/lib/i18n/plural";
import { href } from "@/lib/i18n/routes";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { courseOfStored } from "@/lib/course/registry";
import { currentCourse } from "@/lib/course/current";
import { courseMap, type MapRow } from "@/lib/domain/profile/course-map";
import { strengthAcross, weakestStarted } from "@/lib/domain/practice/situation-strength";
import { SessionLink } from "../session/links";
import { useModelView } from "../sync/sync-stores";
import { useTakes } from "../speaking/use-takes";
import { videoStore } from "@/lib/browser/video-store";
import { readingStore } from "@/lib/browser/reading-store";
import { readCount } from "@/lib/domain/reading/progress";

const ROW = "group flex min-h-16 min-w-0 items-center gap-3 py-3";

/**
 * «Wo stehe ich?» — the course as a few rows, each leading to where it goes on.
 *
 * The rule is in `lib/domain/profile/course-map.ts`: counts of the material,
 * never a figure about the person, and no row for what has not been started.
 * It replaces three cards (resume, course, words) and the twenty-row board
 * that stays under «Mehr» for whoever wants every situation listed.
 *
 * Read from this browser's own records, with the other devices' added where
 * progress is kept with the account. Speaking takes and listening lessons
 * exist only on the device, so those two rows are this device's.
 */
export function CourseMap({
  scenes,
  askable,
  t,
  resume,
  reading,
  locale,
  overall,
}: {
  scenes: readonly { id: string; title: string }[];
  askable: Readonly<Record<string, readonly number[]>>;
  t: Dictionary["profile"]["map"];
  /** «Üb weiter», from the shell's words. */
  resume: string;
  /** The texts on the shelf and the words for «3 Texte gelesen · von 26». */
  reading: { texts: readonly { id: string }[]; t: Pick<Dictionary["reading"], "map" | "mapOf" | "mapStart" | "home"> };
  locale: Locale;
  /** The whole course in one number (`CourseMastery`), under the title. */
  overall?: React.ReactNode;
}) {
  const model = useModelView();
  const videos = useBrowserStore(videoStore);
  const { takes } = useTakes();
  const readLog = useBrowserStore(readingStore);
  const ready = useStorageReady();

  const strengths = useMemo(
    () =>
      strengthAcross(
        scenes.map((scene) => scene.id),
        model,
        new Map(scenes.map((scene) => [scene.id, new Set(askable[scene.id] ?? [])])),
      ),
    [scenes, askable, model],
  );
  const lessons = useMemo(
    () => Object.values(videos ?? {}).filter((v) => courseOfStored(v.variety) === currentCourse().id && (v.done || v.started || v.chosen.length > 0)),
    [videos],
  );

  if (!ready) return <div className="min-h-40" aria-hidden="true" />;

  const rows = courseMap({
    strengths,
    model,
    lessons,
    takes: takes.length,
    reading: { read: readLog ? readCount(readLog, reading.texts) : 0, total: reading.texts.length },
  });
  const next = weakestStarted(strengths.filter((s) => s.standing !== "new"));
  const title = (id: string) => scenes.find((scene) => scene.id === id)?.title ?? id;
  const holding = (n: number) => (n > 0 ? plural(t.holding, n, locale) : null);

  const text = (row: MapRow): { main: string; sub: string | null; to: string } => {
    switch (row.id) {
      case "situations":
        return { main: fill(t.situations, { started: String(row.started), total: String(row.total) }), sub: holding(row.holding), to: href(locale, "situations") };
      case "words":
        return { main: plural(t.words, row.met, locale), sub: holding(row.holding), to: href(locale, "vocabulary") };
      case "grammar":
        return { main: plural(t.grammar, row.met, locale), sub: holding(row.holding), to: href(locale, "grammar") };
      case "listening":
        return row.done > 0
          ? { main: plural(t.listening, row.done, locale), sub: row.begun > 0 ? plural(t.listeningBegun, row.begun, locale) : null, to: href(locale, "listen") }
          : { main: plural(t.listeningBegun, row.begun, locale), sub: null, to: href(locale, "listen") };
      case "speaking":
        return { main: plural(t.speaking, row.takes, locale), sub: null, to: href(locale, "speaking") };
      case "reading":
        return row.read > 0
          ? { main: plural(reading.t.map, row.read, locale), sub: fill(reading.t.mapOf, { total: String(row.total) }), to: href(locale, "reading") }
          : { main: reading.t.home, sub: fill(reading.t.mapStart, { total: String(row.total) }), to: href(locale, "reading") };
    }
  };

  return (
    <section aria-labelledby="map-heading">
      <h2 id="map-heading" className="kicker mb-3 font-normal">
        {t.title}
      </h2>
      {overall}
      {/* Nothing started: say so, and still offer the shelf, which is the
          one row shown before anything was done. */}
      {rows.every((row) => row.id === "reading" && row.read === 0) && (
        <p className="mb-0 max-w-measure border-t border-border-subtle py-4 text-base leading-relaxed text-fg-secondary">{t.empty}</p>
      )}
      {rows.length > 0 && (
        <ul className="divide-y divide-border-subtle border-y border-border-subtle">
          {rows.map((row) => {
            const { main, sub, to } = text(row);
            const body = (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block font-heading text-base font-semibold leading-snug tracking-display text-fg-primary">{main}</span>
                  {sub && <span className="block text-sm text-fg-secondary">{sub}</span>}
                </span>
                <span aria-hidden="true" className="shrink-0 text-fg-muted group-hover:text-fg-primary">
                  →
                </span>
              </>
            );
            // The situations row goes on where the learner is: the started scene that holds least.
            if (row.id === "situations" && next) {
              return (
                <li key={row.id} className="min-w-0">
                  <SessionLink locale={locale} scope={{ kind: "scene", id: next.scene }} className={ROW}>
                    <span className="min-w-0 flex-1">
                      <span className="block font-heading text-base font-semibold leading-snug tracking-display text-fg-primary">{main}</span>
                      <span className="block text-sm text-fg-secondary">
                        {[sub, `${resume}: ${title(next.scene)}`].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <span aria-hidden="true" className="shrink-0 text-fg-muted group-hover:text-fg-primary">
                      →
                    </span>
                  </SessionLink>
                </li>
              );
            }
            return (
              <li key={row.id} className="min-w-0">
                <Link href={to} className={ROW}>
                  {body}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
