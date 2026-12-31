"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

import type { ChromeWords } from "@/lib/i18n/chrome-words";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { LEARNER_ID } from "@/lib/domain/chat/types";
import { useDisplay } from "../course/use-display";
import { ModelChip } from "../byok/model-chip";
import { PathOffer } from "../made/path-offer";
import { ModelSheet } from "../byok/model-sheet";
import { CowMark } from "../shell/cow-mark";
import { useKeyboardViewport } from "../shared/use-keyboard-viewport";
import { Composer } from "./composer";
import { EmptyChat } from "./empty-chat";
import { draftFeedback } from "./feedback";
import { NewChatButton } from "./new-chat-button";
import { Transcript } from "./transcript";
import { useDraftChat } from "./use-draft-chat";
import { useFollow } from "./use-follow";
import { WordPick } from "./word-pick";

/** Learner messages before the dock offers to keep the conversation. */
const KEEP_AFTER = 3;

/**
 * The panel — the conversation itself.
 *
 * Separate from the launcher so that everything stateful (the draft store, the
 * transport, the key sheet) exists only while it is open. See the note at its
 * mount point.
 */
export function DockPanel({
  id,
  locale,
  dict,
  asked,
  onAskHandled,
  onClose,
}: {
  id: string;
  locale: Locale;
  dict: ChromeWords;
  /** A question handed in by a page, waiting to be sent. Identified by id. */
  asked: { id: number; text: string } | null;
  onAskHandled: () => void;
  onClose: () => void;
}) {
  const display = useDisplay();
  const t = dict.chat;
  const { chat, byok, reset, started, ready, earlier, touch, modelSheet } = useDraftChat({ locale, dict });
  useKeyboardViewport();

  /**
   * Send what a page asked for, exactly once, and not before the stored thread
   * has been restored.
   *
   * `ready` is the half that is easy to miss: sending in the flush that
   * restores the conversation would send from an empty one and silently drop
   * whatever the reader already had.
   *
   * The `sent` ref rather than the dependency list alone, because React mounts
   * every component twice in development. Without it, pressing "show it in a
   * sentence" asks twice and spends two model calls.
   *
   * `onAskHandled` clears it upstream so that closing and reopening the dock
   * does not replay a question some page asked an hour ago.
   */
  const sent = useRef<number | null>(null);
  const send = chat.send;
  useEffect(() => {
    if (!ready || !asked || sent.current === asked.id) return;
    sent.current = asked.id;
    send(asked.text);
    onAskHandled();
  }, [ready, asked, send, onAskHandled]);

  // Follow the conversation down, until the reader scrolls up to read (`useFollow`).
  const { scrollRef: transcriptRef, endRef } = useFollow(chat.messages, LEARNER_ID);

  // A ref, not an id: the dock floats over pages with a composer of their own,
  // and an id lookup finds whichever box comes first in the document.
  const inputRef = useRef<HTMLTextAreaElement>(null);

  /**
   * Focus the box.
   *
   * Someone who pressed "Ask Heidi" has a question ready; landing them on the
   * panel's outer div means their next keystroke goes nowhere. Safe to do on
   * mount precisely because the panel mounts on that press.
   */
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div
      id={id}
      role="dialog"
      aria-label={t.dock.title}
      /**
       * Full-screen on a phone, a card on a laptop.
       *
       * `dvh`, not `vh`: `vh` measures the viewport WITHOUT the browser
       * toolbar, so on a phone the panel ends up taller than the screen and the
       * composer sits underneath the toolbar — the trap the full-screen chat
       * already documents in globals.css. On a phone the top and height
       * follow `--app-top` / `--app-height`, so the header stays on screen
       * while the keyboard is open.
       */
      /*
       * `sm:bottom-20` clears the launcher rather than covering it. At
       * `bottom-4` the card sat exactly on top of the button that opened it,
       * so on a laptop the one control that closes the dock was underneath the
       * dock. Measured on screen, not reasoned about.
       */
      className="fixed inset-x-0 top-[var(--app-top,0px)] z-50 flex h-[var(--app-height,100dvh)] flex-col border-border-strong bg-surface-page sm:inset-auto sm:bottom-20 sm:right-4 sm:h-[min(34rem,calc(100dvh-8rem))] sm:w-[26rem] sm:rounded-control sm:border sm:shadow-lg"
    >
      <header className="flex items-center justify-between gap-2 border-b border-border-strong py-1 pl-4 pr-2">
        <div className="flex min-w-0 items-center gap-2">
          <CowMark size={22} className="shrink-0 text-fg-primary" />
          <p className="truncate font-heading text-base font-bold tracking-display text-fg-primary">{t.dock.title}</p>
        </div>

        <div className="flex min-w-0 items-center gap-1">
          {/* Which model answers, and the way to pick another — in the dock
              too, where most chats happen. It was mounted with no button. */}
          <ModelChip t={dict.model} byok={byok.config} onOpen={modelSheet.show} />
          {started && <NewChatButton variant="icon" label={t.newChat} onClick={reset} />}
          {/* The way out of a small box and into the room. Offered only once
              there is something to expand — on an empty panel it is a second
              front door to the same empty panel. */}
          {started && (
            <Link
              href={href(locale, "chat")}
              prefetch={false}
              onClick={() => {
                touch();
                onClose();
              }}
              aria-label={t.full.expand}
              title={t.full.expand}
              className="inline-flex h-11 w-11 items-center justify-center rounded-control text-fg-secondary transition-colors hover:bg-surface-raised hover:text-fg-primary"
            >
              <ExpandIcon />
            </Link>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={t.dock.close}
            className="inline-flex h-11 w-11 items-center justify-center rounded-control text-fg-secondary transition-colors hover:bg-surface-raised hover:text-fg-primary"
          >
            <CloseIcon />
          </button>
        </div>
      </header>

      {/*
        `min-h-0` is the load-bearing line: a flex child defaults to
        `min-height: auto` and refuses to shrink below its content, so without
        it the transcript pushes the composer off the bottom instead of
        scrolling inside the panel.

        `overscroll-contain` stops a flick at the end of the transcript from
        scrolling the page behind — which is why there is no body scroll lock
        here, and so nothing left behind if the panel unmounts unexpectedly.
      */}
      <div ref={transcriptRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3">
        {started || chat.busy ? (
          <Transcript
            voiceT={dict.voice}
            navT={dict.nav}
                scenesT={dict.situations.scenes}
            messages={chat.messages}
            me={LEARNER_ID}
            t={t}
            busy={chat.busy}
            streaming={chat.streaming}
            onRetry={chat.retry}
            onMove={chat.send}
            onFeedback={draftFeedback}
            locale={locale}
            endRef={endRef}
            className="flex flex-col gap-4"
            modes
          />
        ) : (
          // Bottom-aligned, so the invitation sits just above the box it is
          // about rather than floating at the top of an empty panel. `min-h`,
          // not `h`: a fixed height with `justify-end` cuts the TOP off when the
          // content is taller than the panel, and the top is the question.
          <div className="flex min-h-full flex-col justify-end">
            <EmptyChat
              t={t}
              locale={locale}
              dialect={{ tag: display.tag, showcase: display.showcase?.line }}
              onPick={chat.send}
              earlier={earlier}
              heading="h2"
              compact
            />
          </div>
        )}
      </div>

      {/* Three messages in, the conversation is worth something, and it lives
          only in this browser. One line says so and leads to the full chat,
          which offers to keep it (signed in: saves it; signed out: sign in
          first, `SignInToKeep`). Without an account a learner who comes back
          on another device has lost it, and nobody can tell they came back. */}
      {chat.messages.filter((m) => m.authorId === LEARNER_ID).length >= KEEP_AFTER && (
        <p data-dock-keep className="flex flex-wrap items-center gap-x-2 border-t border-border-subtle px-4 py-1 text-sm text-fg-secondary">
          <span>{t.full.onThisDevice}</span>
          <Link
            href={href(locale, "chat")}
            prefetch={false}
            onClick={() => {
              touch();
              onClose();
            }}
            className="inline-flex min-h-11 items-center font-medium text-fg-primary underline underline-offset-4"
          >
            {t.full.keepIt}
          </Link>
        </p>
      )}

      <div className="border-t border-border-subtle px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        <Composer
          intents
          above={<PathOffer text={chat.input} t={dict.learningPath.made} locale={locale} />}
          inputRef={inputRef}
          value={chat.input}
          onChange={chat.setInput}
          onSend={chat.send}
          busy={chat.busy}
          onStop={chat.stop}
          t={t}
          modelT={dict.model}
          placeholder={t.composer}
          locale={locale}
          images
        />
      </div>

      <WordPick containerRef={transcriptRef} t={t} onAsk={chat.send} />

      {modelSheet.open && (
        <ModelSheet
          t={dict.model}
          modelsHref={href(locale, "models")}
          passHref={href(locale, "plans")}
          current={byok.config}
          onSave={byok.save}
          onClear={byok.clear}
          onClose={modelSheet.hide}
        />
      )}
    </div>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-8 8M3 21l8-8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
