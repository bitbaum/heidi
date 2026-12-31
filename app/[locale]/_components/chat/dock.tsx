"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { href } from "@/lib/i18n/routes";

import type { ChromeWords } from "@/lib/i18n/chrome-words";
import type { Locale } from "@/lib/i18n/locales";
import { ASK_EVENT, askedText } from "@/lib/browser/ask";
import { useBrowserStore } from "@/lib/browser/store";
import { pageOrFocus } from "@/lib/domain/practice/focus";
import { quickScope } from "@/lib/domain/practice/sitting";
import { focusStore } from "@/lib/browser/focus-store";
import { startWhy } from "../practice/start-why";
import { scopeName } from "../../practice/scope-name";
import { useLean } from "../practice/use-lean";
import type { LeanTable } from "@/lib/domain/practice/lean";
import { SessionLink } from "../session/links";
import { useDismiss } from "../shared/use-dismiss";
import { DockPanel } from "./dock-panel";
import { useCoversControl, usePublishHeight } from "./use-dock-launcher";

/** Ids for asks. A counter cannot collide; a clock can, and text repeats. */
let askCounter = 0;
function nextAskId(): number {
  askCounter += 1;
  return askCounter;
}

/**
 * Heidi, on every page.
 *
 * THE PROBLEM THIS SOLVES. Chat is how people use this product — it is the
 * home page, it is the thing the whole site argues for — and it existed on
 * exactly two of eleven surfaces. A reader on `/grammar` who wanted to ask what
 * a form meant had to notice the nav, work out which of eight links was the
 * chat, navigate, and lose the page they were reading. A signed-in reader had
 * it worse: the locale root is their dashboard, so their landing page had no
 * composer anywhere on it. The most-used thing in the product was the one you
 * had to go looking for.
 *
 * WHY A DOCK RATHER THAN A COMPOSER ON EVERY PAGE. A composer stitched into
 * each page would compete with what that page is for — the vocabulary list
 * would become a list with a chat box in it — and it would multiply the
 * surfaces that have to get the seed guard, the key sheet and the image
 * handling right. One floating affordance is the convention every reader
 * already knows, costs the page below it nothing, and is the SAME conversation
 * as the other two surfaces because it reads the same store.
 *
 * WHERE IT IS NOT. Only the full-screen chat, which marks itself
 * `data-chrome="chat"` and IS the window this would open. Everywhere else —
 * the home page and group pages included — it stays, because a chat that is
 * missing from the page people land on reads as a chat that is gone. See the
 * dock rule in `globals.css`.
 *
 * AND "ÜBEN" BESIDE IT, as the other half of one pill. Asking Heidi was one
 * tap from anywhere; practising was a menu, a page, a scroll and a second
 * button. Now both are in the same corner, and "Üben" means the page under
 * it (`quickScope`): the scene on a scene page, the topic on a topic page,
 * the learner's own mix anywhere else. Closing the session comes back here.
 */
export function ChatDock({
  locale,
  dict,
  practisable,
  lean: leanTable,
}: {
  locale: Locale;
  dict: ChromeWords;
  /** Scenes and topics with questions, from `pool.ts` — so "Üben" never opens an empty sitting. */
  practisable: { scene: readonly string[]; topic: readonly string[] };
  /** What a free round leans toward in this course (`course/lean.ts`), for the why-line. */
  lean?: LeanTable;
}) {
  const t = dict.chat;
  const pathname = usePathname();
  const focus = useBrowserStore(focusStore);
  const [open, setOpen] = useState(false);
  /**
   * A question handed in from a page — a word on the vocabulary list, a grammar
   * topic — waiting for the panel to exist so it can be sent.
   *
   * It has to be held HERE rather than sent directly, because the thing that
   * can send it is inside the panel, and the panel does not exist until this
   * press opens it.
   */
  const [asked, setAsked] = useState<{ id: number; text: string } | null>(null);
  const panelId = useId();
  const whyId = useId();
  // What one tap practises, and «why this round» in one sentence (`why.ts`).
  const practiseScope = pageOrFocus(quickScope(pathname, practisable), focus);
  const lean = useLean(leanTable);
  const why = startWhy(dict.practice.roundWhy, locale, practiseScope, focus, lean, (scope) => scopeName(dict, scope));
  const wrap = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const coversControl = useCoversControl(pill, !open);
  usePublishHeight(pill);

  useEffect(() => {
    function onAsk(event: Event) {
      const text = askedText(event);
      if (!text) return;
      /**
       * A monotonic id, NOT the text.
       *
       * Deduping on the text meant pressing the same word twice did nothing
       * the second time: the effect saw the value it had already sent and
       * returned early — without clearing `asked`, which then sat there and
       * replayed the moment a fresh panel mounted. Asking the same question
       * twice is a perfectly ordinary thing to want.
       */
      setAsked({ id: nextAskId(), text });
      setOpen(true);
    }
    window.addEventListener(ASK_EVENT, onAsk);
    return () => window.removeEventListener(ASK_EVENT, onAsk);
  }, []);

  const dismiss = useCallback(() => setOpen(false), []);
  useDismiss({
    open,
    onDismiss: dismiss,
    containerRef: wrap,
    focusRef: launcher,
    // A chat panel does not close because you clicked the page behind it. The
    // reader is very often mid-sentence, and the thing they clicked is usually
    // the word they are asking about.
    onPointerOutside: false,
    /**
     * Nor because they followed a link.
     *
     * A menu closing on navigation is right; a dock is the opposite case. It
     * lives in the root layout precisely so it outlives the page under it —
     * and following a grammar link FROM an answer is a thing this product
     * actively encourages, so closing on it would punish the intended move.
     *
     * It also lost work: `useConversation` has no abort handling, so a reply
     * still in flight when the panel unmounted was dropped before it reached
     * the draft store. The reader came back to their question and no answer.
     */
    onNavigate: false,
  });

  return (
    // `print:hidden` because a floating button over a printed grammar page is
    // an ink-coloured rectangle in the margin.
    <div ref={wrap} data-dock="heidi" className="print:hidden">
      {/*
        Mounted only while open, and that is not an optimisation.

        The dock is in the root layout, so it is on every page. Its wiring reads
        and WRITES the draft store — and the full-screen chat owns that same
        store on `/chat`. A dock mounted there would seed itself from the store
        and later write its now-stale copy back, which is a way to lose a
        conversation that nobody would think to test for. Nothing touches
        storage until the reader actually opens it.
      */}
      {open && (
        <DockPanel
          id={panelId}
          locale={locale}
          dict={dict}
          asked={asked}
          onAskHandled={() => setAsked(null)}
          onClose={() => {
            dismiss();
            /**
             * Only where the launcher still exists to receive it. While the
             * panel is open on a phone the launcher carries `hidden`, so it is
             * `display:none` and `.focus()` is a silent no-op that leaves
             * focus on `document.body` — the exact defect the Escape path was
             * written to avoid. `offsetParent` is null for a hidden element,
             * which is the cheapest honest test for "is this focusable".
             */
            if (launcher.current?.offsetParent !== null) launcher.current?.focus();
          }}
        />
      )}

      {/*
        The launcher.

        Hidden while the panel is open on a phone — there the panel covers the
        whole screen, and a floating button over it would sit on the composer.
        On a laptop the panel is a card beside the button, so the button stays
        and doubles as the way to close it.
      */}
      <div
        ref={pill}
        data-dock-launcher
        // Laptop and tablet only (globals.css): on a phone the launcher is a
        // bar the page ends above, so it never lies on a control.
        data-covering={coversControl ? "true" : undefined}
        // Where it sits (bottom edge, safe area) is in globals.css, per width.
        // On a phone a light bar, not a second black block under the page's
        // one black button (owner, from a phone, 2026-12-16); the floating
        // pill from 640px keeps its ink.
        className={`fixed inset-x-0 z-40 flex overflow-hidden border-t border-border-strong bg-surface-raised text-fg-primary sm:inset-x-auto sm:right-4 sm:inline-flex sm:rounded-control sm:border sm:bg-float sm:text-on-float sm:shadow-lg ${ open ? "hidden sm:inline-flex" : "" }`}
      >
      {/* Below 360px the three icons step aside: at 320 «Demande à Heidi» and
          «Спроси Heidi» ran 19 and 37px past the edge (site layout audit);
          the words are what a reader needs. */}
      {/* Three doors, on every page: practise (a round chosen for this
          learner), play (games and challenges with others), ask Heidi. The
          page's own button is the guided next step; the bar is the learner's
          free choice, so it stays (owner, 2026-12-16: people often want to
          practise, not only ask). */}
      {/* The bar has no room for a sentence on a phone: it is the button's
          description and its tooltip, and the session screen says the counted
          line above the first question. */}
      <span id={whyId} className="sr-only" data-round-why>
        {why}
      </span>
      <SessionLink
        locale={locale}
        scope={practiseScope}
        describedBy={whyId}
        title={why}
        className="inline-flex min-h-12 flex-auto items-center justify-center gap-1.5 whitespace-nowrap [&>svg]:hidden min-[360px]:[&>svg]:inline-block border-r border-border-strong px-2 sm:gap-2 sm:px-4 text-sm font-medium transition-opacity hover:opacity-90 sm:flex-none sm:border-on-float/25"
      >
        <PlayIcon />
        {t.dock.practise}
      </SessionLink>
      <Link
        href={href(locale, "play")}
        prefetch={false}
        className="inline-flex min-h-12 flex-auto items-center justify-center gap-1.5 whitespace-nowrap [&>svg]:hidden min-[360px]:[&>svg]:inline-block border-r border-border-strong px-2 sm:gap-2 sm:px-4 text-sm font-medium transition-opacity hover:opacity-90 sm:flex-none sm:border-on-float/25"
      >
        <DiceIcon />
        {t.dock.play}
      </Link>
      <button
        ref={launcher}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        className="inline-flex min-h-12 flex-auto items-center justify-center gap-1.5 whitespace-nowrap [&>svg]:hidden min-[360px]:[&>svg]:inline-block px-2 sm:gap-2 sm:px-4 transition-opacity hover:opacity-90 sm:flex-none"
      >
        <ChatIcon />
        {/*
          NAMED AT EVERY WIDTH. It used to collapse to the icon below `sm`, on
          the reasoning that a phone's 390px was "already spoken for". That was
          true of the HEADER, not of the bottom corner, which is empty — and an
          unlabelled black square beside a third-party pencil is not
          recognisably "ask Heidi". Reported from a phone as chat having gone
          missing. The label costs ninety pixels of a corner nothing else uses.
        */}
        <span className="text-sm font-medium">{t.dock.open}</span>
      </button>
      </div>
    </div>
  );
}

function DiceIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <circle cx="9" cy="9" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="15" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="9" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="9" cy="15" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.8-.8L3 21l1.9-5.1A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
