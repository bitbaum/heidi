"use client";

import { useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { plural } from "@/lib/i18n/plural";
import type { Locale } from "@/lib/i18n/locales";
import { todayCount } from "@/lib/domain/practice/memory";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import type { Flow, Mode } from "@/lib/domain/practice/mode";
import { RESUME_WITHIN_MS } from "@/lib/domain/practice/resume";
import type { Scope } from "@/lib/domain/practice/scope";
import { sessionPath, sittingKey } from "@/lib/domain/practice/sitting";
import { sittingProgress } from "@/lib/domain/practice/session";
import { startScope } from "@/lib/domain/practice/start";
import { focusStore } from "@/lib/browser/focus-store";
import { sessionStore } from "@/lib/browser/practice-stores";
import { useMemoryView } from "../sync/sync-stores";
import { SCENE_ACTION } from "../shared/scene";
import { startWhy } from "../practice/start-why";
import { useLean } from "../practice/use-lean";
import type { LeanTable } from "@/lib/domain/practice/lean";

/** The same width and height as the filled one, so that both read as one set of buttons. */
const QUIET_ACTION = "flex min-h-14 w-full items-center justify-between gap-4 rounded-control border border-border-strong px-6 text-base font-semibold text-fg-primary hover:bg-surface-raised";

/** "Question 4 of 8" for a sitting left half way — the planned total, as the session screen counts it. */
function resumeAt(ids: readonly string[], at: number): { n: string; total: string } {
  const stand = sittingProgress(ids, at);
  return { n: String(stand.n), total: String(stand.total) };
}

/**
 * The way into the session screen from `/practice`: one button, and — when
 * this same sitting was left half way — the place it was left.
 *
 * The questions are not on the page any more (`session/frame.tsx`), so this is
 * what the chooser above configures. "Weitermachen — Frage 4 von 8" instead of
 * the plain start is the only difference a half-done sitting makes, because
 * opening the screen picks it up by itself (`resume.ts`).
 *
 * IT HONOURS THE LEARNER'S OWN SITUATIONS. The page asks "what do you need it
 * for?" a few lines below, and this button used to start everything whatever
 * the answer was — the choice was only read by the form's own button. Now an
 * unscoped practice sitting starts from the chosen situations (`startScope`),
 * and one line under the button says which of the two it is, so nobody has to
 * choose anything to start and nobody is surprised by what they get.
 */
export function StartCard({
  scope,
  mode,
  flow,
  t,
  sessionT,
  locale,
  ids,
  lean: leanTable,
  quiet = false,
}: {
  /** What the URL asks for. `all` means "whatever this learner practises". */
  scope: Scope;
  mode: Mode;
  flow: Flow;
  t: Dictionary["practice"];
  sessionT: Dictionary["session"];
  locale: Locale;
  /** The questions the URL's own sitting draws from, for the due count. Absent: all of them. */
  ids?: readonly string[];
  /** What a free round leans toward in this course (`course/lean.ts`), for the why-line. */
  lean?: LeanTable;
  /** Outlined: under a next lesson whose button is the page's filled one. */
  quiet?: boolean;
}) {
  const ready = useStorageReady();
  const saved = useBrowserStore(sessionStore);
  const focus = useBrowserStore(focusStore);
  const memory = useMemoryView();
  const lean = useLean(leanTable);
  const [now] = useState(Date.now);
  // The test has its own button, and never resumes.
  const test = flow === "test";
  const start = startScope(scope, flow, focus);
  const sessionKey = sittingKey({ scope: start.scope, mode });
  // The due count is known for the sitting the server built; a sitting
  // narrowed here, in the browser, says nothing rather than the wrong number.
  const due = test || start.from === "focus" ? 0 : todayCount(memory, new Date(now), ids);
  const resumable =
    !test &&
    saved?.key === sessionKey &&
    saved.at < saved.ids.length &&
    now - Date.parse(saved.savedAt) <= RESUME_WITHIN_MS;

  const label = resumable
    ? fill(sessionT.resume, resumeAt(saved.ids, saved.at))
    : test
      ? t.testStart
      : t.start;

  return (
    <div className="max-w-measure">
      <Link
        href={sessionPath(locale, { scope: start.scope, mode, flow })}
        className={quiet ? QUIET_ACTION : SCENE_ACTION}
      >
        {label}
        <span aria-hidden="true">→</span>
      </Link>
      {/* What the button starts, in one line. Held back until this browser's
          record is read, and its room is kept, so the line neither says
          "everything" to somebody who has chosen nor moves the page. */}
      {start.from !== "url" && (
        <p className="mb-0 mt-3 min-h-5 text-sm text-fg-secondary" data-round-why>
          {ready ? startWhy(t.roundWhy, locale, start.scope, focus, lean) : ""}
        </p>
      )}
      {/* Why the first questions are ones already seen: they are due. */}
      {due > 0 && <p className="mb-0 mt-1 text-sm text-fg-secondary">{plural(t.dueToday, due, locale)}</p>}
    </div>
  );
}
