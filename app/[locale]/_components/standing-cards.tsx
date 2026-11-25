"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { plural } from "@/lib/i18n/plural";
import { useStorageReady } from "@/lib/browser/store";
import { strengthAcross, weakestStarted } from "@/lib/domain/practice/situation-strength";
import { SessionLink } from "./session/links";
import { openMore } from "./more-section";
import { useModelView } from "./sync-stores";
import { useReview } from "./use-review";

const ACTION = "mt-auto inline-flex min-h-11 items-center self-start text-sm font-medium text-fg-primary underline underline-offset-4 hover:text-accent";

/**
 * Three facts under today's action, and no more: where you left off, how far
 * through the course you are, and your words.
 *
 * ONE SHAPE: a caption, one line, one link. Each is a SUMMARY of a list that
 * lives in full under «Mehr» — «3 von 20 Situationen angefangen», not twenty
 * rows of which seventeen say "not started".
 *
 * Every number is read from this browser's own record (the learner model and
 * the saved words); nothing here is a target or an estimate.
 */
export function StandingCards({
  scenes,
  askable,
  s,
  locale,
}: {
  scenes: readonly { id: string; title: string }[];
  askable: Readonly<Record<string, readonly number[]>>;
  s: Dictionary["shell"];
  locale: Locale;
}) {
  const model = useModelView();
  const review = useReview();
  const ready = useStorageReady();
  if (!ready || !review.ready) return <div className="min-h-40" aria-hidden="true" />;

  const all = strengthAcross(
    scenes.map((scene) => scene.id),
    model,
    new Map(scenes.map((scene) => [scene.id, new Set(askable[scene.id] ?? [])])),
  );
  const started = all.filter((x) => x.standing !== "new");
  const sure = all.filter((x) => x.standing === "sure").length;
  const next = weakestStarted(all);
  const title = (id: string) => scenes.find((scene) => scene.id === id)?.title ?? "";
  const due = review.queue.length;

  return (
    /* One card of three rows on a phone, three columns from a tablet: three
       separate boxes under the today card made five boxes on one screen. */
    <ul className="card grid grid-cols-safe divide-y divide-border-subtle sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      <Card caption={s.resumeTitle}>
        {next ? (
          <>
            <p className="mb-0 font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">{title(next.scene)}</p>
            <p className="mb-0 text-sm text-fg-secondary">{fill(s.resumeProgress, { held: String(next.held), total: String(next.askable) })}</p>
            <SessionLink locale={locale} scope={{ kind: "scene", id: next.scene }} className={ACTION}>
              {s.resumeOpen} →
            </SessionLink>
          </>
        ) : (
          <>
            <p className="mb-0 text-base leading-snug text-fg-secondary">{s.resumeNone}</p>
            <Link href={href(locale, "situations")} className={ACTION}>
              {s.resumeStart} →
            </Link>
          </>
        )}
      </Card>
      <Card caption={s.courseTitle}>
        <p className="mb-0 font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
          {fill(s.courseProgress, { started: String(started.length), total: String(all.length) })}
        </p>
        {/* How far, as one thin line: started against all. */}
        <div aria-hidden="true" className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-border-subtle">
          <div className="h-full rounded-full bg-fg-primary" style={{ width: `${all.length ? (started.length / all.length) * 100 : 0}%` }} />
        </div>
        {sure > 0 && <p className="mb-0 mt-1 text-sm text-fg-secondary">{plural(s.courseSteady, sure, locale)}</p>}
        <Link href={href(locale, "situations")} className={ACTION}>
          {s.courseOpen} →
        </Link>
      </Card>
      <Card caption={s.wordsTitle}>
        <p className="mb-0 font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
          {plural(s.wordsShort, review.words.length, locale)}
        </p>
        <p className="mb-0 text-sm text-fg-secondary">{due > 0 ? plural(s.wordsDue, due, locale) : s.wordsNone}</p>
        <button type="button" onClick={() => openMore("words")} className={ACTION}>
          {s.wordsOpen} ↓
        </button>
      </Card>
    </ul>
  );
}

function Card({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <li className="flex min-w-0 flex-col gap-1 p-4 sm:p-5">
      <p className="mb-1 font-mono text-caption uppercase tracking-caps text-fg-muted">{caption}</p>
      {children}
    </li>
  );
}
