"use client";

import Link from "next/link";
import { useState } from "react";
import { groupOf, PATH_GROUPS, type LearningPath, type StartingFocus } from "@/lib/domain/paths/path";
import { asLearningPath, isOwnPath, type OwnPath } from "@/lib/domain/paths/own-path";
import type { CourseId } from "@/lib/course/registry";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/routes";
import type { Locale } from "@/lib/i18n/locales";
import { textIn } from "@/lib/i18n/hand-written";
import { unwrittenIn } from "@/lib/course/read-in";
import type { DraftScene } from "@/lib/domain/paths/draft";
import type { MadeScene } from "@/lib/domain/made/made";
import { takeHandedOver } from "@/lib/browser/handed-over";
import { FoldMark } from "../shared/fold-mark";
import { PathMaker } from "./path-maker";

export type MakerCatalog = {
  scenes: readonly (DraftScene & { domain: string })[];
  domains: readonly { id: string; title: string }[];
  /** The names of the three levels in this course. */
  levels: Readonly<Record<1 | 2 | 3, string>>;
};

const LIST = "m-0 mt-5 list-none divide-y divide-border-subtle border-y border-border-subtle p-0";
const ROW = "flex min-h-14 w-full min-w-0 items-center gap-3 py-3 text-left";

/**
 * WHICH PATH: every one as a row that can be tapped, the learner's own first,
 * then by what they are for (`groupOf`), and one button that makes a new one. It was a select behind a closed row at
 * the foot of the list, where nobody found that there was a choice at all
 * (owner, 2026-12-31: «paths should be much, much more customizeable»).
 */
export function PathChooser({ ready, locale, course, paths, own, current, focus, t, madeT, micT, made, prepareLink, profileLink, catalog, onChoose, onFocus, onSaved, onDeleted }: {
  /** Whether this device's own records can be read yet; its parent keys on it. */
  ready: boolean;
  locale: Locale;
  course: CourseId;
  paths: readonly LearningPath[];
  own: readonly OwnPath[];
  current: string;
  focus: StartingFocus;
  t: Dictionary["learningPath"]["own"];
  madeT: Dictionary["learningPath"]["made"];
  micT: Dictionary["chat"];
  /** The conversations written for this learner, for the paths that name them. */
  made: readonly MadeScene[];
  prepareLink: string;
  profileLink: string;
  catalog: MakerCatalog;
  onChoose: (id: string) => void;
  onFocus: (focus: StartingFocus) => void;
  onSaved: (path: Omit<OwnPath, "at">, made: readonly MadeScene[]) => void;
  onDeleted: (id: string) => void;
}) {
  // Read once the page is the reader's own (`ready`; the server draws it without). Text pasted in the chat for a path (`handed-over.ts`) opens the maker with it.
  const [handed] = useState(() => (ready ? takeHandedOver() : null));
  const [making, setMaking] = useState<OwnPath | "new" | null>(handed ? "new" : null);
  // The group of the path they are on stands open when the page opens; after that the folds are theirs.
  const [opened] = useState(() => { const now = paths.find((path) => path.id === current); return now ? groupOf(now) : PATH_GROUPS[0]; });
  const known = new Set([...catalog.scenes, ...made].map((s) => s.id));
  const ownPaths = own.flatMap((path) => asLearningPath(path, course, (id) => known.has(id)) ?? []);
  const other = unwrittenIn(course, locale);

  if (making) {
    return (
      <PathMaker
        locale={locale}
        t={t}
        madeT={madeT}
        micT={micT}
        made={made}
        handed={handed ?? undefined}
        catalog={catalog}
        path={making === "new" ? undefined : making}
        onCancel={() => setMaking(null)}
        onSave={(path, scenes) => { onSaved(path, scenes); setMaking(null); }}
        onDelete={(id) => { onDeleted(id); setMaking(null); }}
      />
    );
  }

  const row = (path: LearningPath) => {
    const chosen = path.id === current;
    const title = isOwnPath(path.id) ? { text: path.title.en, lang: undefined } : textIn(path.title, locale, other);
    const mine = own.find((p) => p.id === path.id);
    return (
      <li key={path.id} className="flex items-center gap-2">
        <button type="button" aria-pressed={chosen} onClick={() => onChoose(path.id)} className={ROW} data-path-option={path.id}>
          <span aria-hidden="true" className={`inline-flex size-6 shrink-0 items-center justify-center rounded-full border-2 ${chosen ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-strong"}`}>
            {chosen && (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-heading text-base font-semibold leading-snug text-fg-primary" lang={title.lang}>{title.text}</span>
            <span className="mt-0.5 block text-sm text-fg-secondary">
              {mine && <>{t.yours} · </>}{fill(t.lessons, { n: String(path.lessons.length) })}
            </span>
          </span>
        </button>
        {mine && (
          <button type="button" onClick={() => setMaking(mine)} className="inline-flex min-h-11 shrink-0 items-center px-3 text-sm font-medium text-fg-primary underline underline-offset-4" data-path-edit={path.id}>
            {t.edit}
          </button>
        )}
      </li>
    );
  };

  const groups = PATH_GROUPS.map((group) => [group, paths.filter((path) => groupOf(path) === group)] as const).filter(([, inGroup]) => inGroup.length > 0);

  return (
    <section aria-labelledby="path-choose" className="max-w-2xl scroll-mt-anchor border-t border-border-subtle pt-8" id="choose" data-path-chooser>
      <h2 id="path-choose" className="m-0 font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">{t.choose}</h2>
      <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{t.lead}</p>
      <button type="button" onClick={() => setMaking("new")} className="mt-4 inline-flex min-h-12 items-center rounded-control bg-action px-5 text-base font-semibold text-on-action hover:opacity-90" data-path-make>
        {t.make}
      </button>
      {ownPaths.length > 0 && <ul className={LIST}>{ownPaths.map(row)}</ul>}
      {/* Close to thirty paths in one column hid the few that fit somebody (seen live, 2026-12-31). */}
      <div className="mt-5 border-t border-border-subtle">
        {groups.map(([group, inGroup]) => (
          <details key={group} className="group border-b border-border-subtle" open={group === opened} data-path-group={group}>
            <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 font-heading text-lg font-semibold leading-snug text-fg-primary [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1">{t.groups[group]}</span>
              <span className="text-sm font-normal tabular-nums text-fg-muted">{inGroup.length}</span>
              <FoldMark />
            </summary>
            <ul className="m-0 list-none divide-y divide-border-subtle border-t border-border-subtle p-0">{inGroup.map(row)}</ul>
          </details>
        ))}
      </div>

      {/* What comes first in a path of the course; one somebody made keeps their order. */}
      {!isOwnPath(current) && (
        <div role="group" aria-label={`${t.understand} / ${t.reply}`} className="mt-5 grid grid-cols-2 gap-1 rounded-control border border-border-subtle p-1" data-path-focus>
          {([["understand", t.understand], ["respond", t.reply]] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={focus === value}
              onClick={() => onFocus(value)}
              className={`min-h-11 rounded-control px-2 text-sm font-medium leading-snug ${focus === value ? "bg-fg-primary text-surface-page" : "text-fg-secondary hover:text-fg-primary"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <p className="mb-0 mt-3 flex flex-wrap gap-x-5">
        <Link className="inline-flex min-h-11 items-center text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary" href={href(locale, "prepare")}>{prepareLink}</Link>
        <Link className="inline-flex min-h-11 items-center text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary" href={href(locale, "profile")}>{profileLink}</Link>
      </p>
    </section>
  );
}
