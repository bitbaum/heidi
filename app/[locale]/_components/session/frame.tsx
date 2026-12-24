"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { ActionSlot } from "../exercises/actions";
import { useKeyboardViewport } from "../shared/use-keyboard-viewport";
import { CloseLink, SessionBack } from "./links";

/**
 * The screen an exercise session runs in: close, progress, the question, and
 * one bar at the bottom for the answer buttons.
 *
 * WHY A SCREEN AND NOT A SECTION OF A PAGE. Practice used to be the fifth
 * thing on `/practice`, under the streak, the warm-up invitation, two rows of
 * choices and the focus panel — the first question began 1,072px down on a
 * phone, and everything above it changed height as answers came in, so the
 * question moved under the learner's thumb after every answer (iOS Safari has
 * no scroll anchoring to hide it). An app does not do that because its
 * exercise is not on a page at all. Neither is this one: the route marks
 * itself `data-chrome="session"`, `globals.css` drops the site header and
 * footer, and the body is exactly the visible screen.
 *
 * DURING AN EXERCISE: CLOSE, PROGRESS AND THE QUESTION. A pill naming the
 * sitting, a line counting what was new and the instruction used to stand
 * above every question; the sitting's name and its choices are now behind the
 * one small button at the end of the bar (`session/settings.tsx`).
 *
 * THREE ROWS, AND ONLY THE MIDDLE ONE SCROLLS. The top bar and the action bar
 * are fixed parts of the layout rather than floating over it, so nothing ever
 * covers the question, and a verdict arriving at the bottom shrinks the middle
 * instead of pushing it. A new question (`scrollKey`) starts at the top.
 *
 * THE KEYBOARD. `--app-height` is what the on-screen keyboard leaves visible
 * (`use-keyboard-viewport.ts`), pinned like the full-screen chat, so writing a
 * sentence keeps "Prüfen" directly above the keys.
 *
 * On a wide screen it is the same screen, centred at a reading width, and the
 * number keys and Enter still answer.
 */
export function SessionFrame({
  t,
  closeHref,
  progress,
  aside,
  about,
  scrollKey,
  bleed = false,
  children,
}: {
  t: Dictionary["session"];
  /** Where closing goes: the page the session was opened from. */
  closeHref: string;
  /** How far along, as a bar. Position only — never how well it is going. */
  progress?: {
    /** Which question this is, of `total`. */
    n: number;
    /** How many are behind the learner — what the bar fills to. */
    done: number;
    /** The planned length. It does not change while the sitting runs. */
    total: number;
    label: string;
    /** Beside the counter, never added to it: "+1 Wiederholung". */
    note?: string;
  };
  /** Beside the progress: a clock, when the learner asked for one. */
  aside?: React.ReactNode;
  /** At the end of the bar: the button that opens what this sitting is and its choices. */
  about?: React.ReactNode;
  scrollKey?: string;
  /**
   * The children are a full-screen picture (`shared/ending.tsx`): no column, no
   * padding, and the close button lies ON the picture instead of above it.
   */
  bleed?: boolean;
  children?: React.ReactNode;
}) {
  useKeyboardViewport({ pin: true });
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  // Over the ending's picture the cross stands alone; over the text under it, on a bar, or it covers the words.
  const [past, setPast] = useState(false);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [scrollKey]);

  const share = progress && progress.total > 0 ? Math.min(1, progress.done / progress.total) : 0;

  return (
    <SessionBack.Provider value={closeHref}>
    {/* `touch-manipulation`: two quick taps on an answer must not double-tap
        ZOOM the page. A zoomed session screen is cut off on both sides and,
        being a fixed full-height layout, cannot be panned back — the report
        of 2026-11-25 (Android, after «Prüefe»). Pinch-zoom still works. */}
    <div data-chrome="session" className="relative flex min-h-0 w-full flex-1 touch-manipulation flex-col bg-sky">
      <div className={`mx-auto flex w-full max-w-2xl items-center gap-3 px-2 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-6 ${bleed ? `scene-ink absolute inset-x-0 top-0 z-10 ${past ? "bg-surface-page" : ""}` : ""}`}>
        {/* On a phone the cross alone, 44 px square. From `sm` it is a button
            with its word beside the cross: G, 2026-12-06, "the cross looks
            awkward … on the computer screens at least". A bare cross in the
            middle of a wide photograph (the ending) read as part of the
            picture, and nothing said what it closes. The word is the visible
            label there; the full sentence stays the accessible name. */}
        <CloseLink
          href={closeHref}
          aria-label={t.close}
          className={`inline-flex size-11 shrink-0 items-center justify-center gap-2 rounded-control transition-colors hover:text-fg-primary sm:w-auto sm:px-3.5 ${bleed ? "border border-border-subtle bg-surface-page/80 text-fg-primary backdrop-blur-sm hover:bg-surface-page" : "text-fg-secondary hover:bg-surface-raised"}`}
        >
          <CloseIcon />
          <span aria-hidden="true" className="hidden text-sm font-medium sm:inline">
            {t.finish}
          </span>
        </CloseLink>
        {progress && (
          <>
            <div
              role="progressbar"
              aria-label={progress.label}
              aria-valuemin={0}
              aria-valuemax={progress.total}
              aria-valuenow={progress.done}
              className="h-1 min-w-10 flex-1 overflow-hidden rounded-full bg-border-subtle"
            >
              <div
                className="h-full rounded-full bg-fg-primary transition-[width] duration-300 motion-reduce:transition-none"
                style={{ width: `${Math.round(share * 100)}%` }}
              />
            </div>
            <span aria-hidden="true" className="shrink-0 font-mono text-caption tabular-nums text-fg-muted">
              {Math.min(progress.n, progress.total)}/{progress.total}
            </span>
            {progress.note && <RepeatNote note={progress.note} />}
          </>
        )}
        {!progress && <div className="flex-1" />}
        {aside}
        {/* What this sitting is and its choices: one small button at the end
            of the bar, not a row of its own above the question. */}
        {about && !bleed && <div className="shrink-0">{about}</div>}
      </div>

      <div ref={scroller} onScroll={bleed ? (event) => setPast(event.currentTarget.scrollTop > event.currentTarget.clientHeight / 2) : undefined} className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${bleed ? "[container-type:size]" : ""}`}>
        {/* On a tall phone a short question sat at the very top with half a
            screen of nothing under it, and its answers out of the thumb's
            easy reach. The top padding grows with the height the screen has
            to spare — a third of what is over 40rem — so the card sits lower
            and its answers nearer the hand. It depends on the screen alone,
            never on the question, so nothing moves when an answer is given. */}
        <div className={bleed ? "bg-surface-page" : "mx-auto w-full max-w-2xl px-5 pb-8 pt-[max(1rem,calc((100dvh-40rem)/3))] sm:px-6 sm:pt-[max(1.5rem,calc((100dvh-36rem)/3))]"}>
          <ActionSlot.Provider value={slot}>{children}</ActionSlot.Provider>
        </div>
      </div>

      {/* The answer bar. Empty — while the options themselves are the answer —
          it takes no room at all. */}
      <div
        ref={setSlot}
        className="border-t border-border-subtle bg-surface-page px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 empty:hidden sm:px-6"
      />
    </div>
    </SessionBack.Provider>
  );
}

/**
 * «+2 Wiederholungen» beside the counter, in the counter's monospace.
 *
 * At 320px the whole word took the bar down to a 24px stub between the close
 * button and the sheet's, and «+12 Wiederholungen» would have pushed the row
 * past the screen. Below 380px only the number shows, with a «↻» for the
 * word; the bar keeps 40px. The full sentence is the progress bar's own
 * label, so nothing is lost to a screen reader (this is hidden from it).
 */
function RepeatNote({ note }: { note: string }) {
  const at = note.indexOf(" ");
  const head = at === -1 ? note : note.slice(0, at);
  const tail = at === -1 ? "" : note.slice(at);
  return (
    <span aria-hidden="true" data-repeat-note className="shrink-0 whitespace-nowrap font-mono text-caption tabular-nums text-fg-muted">
      {head}
      {tail && <span className="max-[379px]:hidden">{tail}</span>}
      {tail && <span className="min-[380px]:hidden"> ↻</span>}
    </span>
  );
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  );
}
