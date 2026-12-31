"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PathOffer } from "../made/path-offer";
import { count } from "@/lib/browser/count";
import { HEIDI_ID, LEARNER_ID } from "@/lib/domain/chat/types";
import type { ChromeWords } from "@/lib/i18n/chrome-words";
import { EmptyChat } from "../chat/empty-chat";
import type { Locale } from "@/lib/i18n/locales";
import { ModelSheet } from "../byok/model-sheet";
import { Composer } from "../chat/composer";
import { Transcript } from "../chat/transcript";
import { draftFeedback } from "../chat/feedback";
import { useDraftChat } from "../chat/use-draft-chat";
import { useFollow } from "../chat/use-follow";
import { WordPick } from "../chat/word-pick";
import { NewChatButton } from "../chat/new-chat-button";
import { href } from "@/lib/i18n/routes";
import { FocusSurface } from "./focus-surface";

/**
 * A conversation, not a form.
 *
 * What this replaces had two tabs — "Understand" and "Say it" — and the tabs
 * were the bug: someone arrives with a communication problem, not with a
 * decision about which of our tools to use. Asking them to classify their own
 * problem first is us pushing our internal structure onto them. The model
 * works it out now, and a follow-up ("why did they say it like that?") is just
 * the next message instead of a new query with no memory.
 */
export function Chat({
  locale,
  dict,
  dialect,
}: {
  locale: Locale;
  dict: ChromeWords;
  /**
   * The variety being taught: its BCP-47 tag, so a screen reader does not read
   * Züridütsch with German phonology, and the pack's flagship line, offered as
   * the first thing a visitor can press.
   */
  dialect: { tag: string; showcase?: string };
}) {
  const t = dict.chat;

  /**
   * The same wiring the dock and the full-screen chat use, so all three really
   * are one conversation rather than three that happen to look alike. The
   * restore guard in particular is load-bearing and used to live here alone.
   */
  const { chat, byok, reset, started, earlier, touch, modelSheet } = useDraftChat({ locale, dict });
  // The home page's path (`go:home:*`): tried, answered, asked again — once each per visit.
  const asked = chat.messages.filter((m) => m.authorId === LEARNER_ID).length;
  const answered = chat.messages.some((m) => m.authorId === HEIDI_ID);
  const counted = useRef(new Set<string>());
  useEffect(() => {
    const once = (step: string) => {
      if (counted.current.has(step)) return;
      counted.current.add(step);
      count(`go:home:${step}`);
    };
    if (asked >= 1) once("try");
    if (answered) once("answer");
    if (asked >= 2) once("more");
  }, [asked, answered]);

  /**
   * On a phone the conversation takes the screen when the learner writes, not
   * when the page loads: a chat restored from last time stays in the page,
   * behind the bar that opens it, instead of covering the home page on arrival.
   */
  const [minimized, setMinimized] = useState(true);
  const [wasBusy, setWasBusy] = useState(chat.busy);
  if (chat.busy !== wasBusy) {
    setWasBusy(chat.busy);
    if (chat.busy) setMinimized(false);
  }

  /**
   * The hero's one button says "paste a message", so it lands in the box,
   * cursor in it. It only scrolled here before: on a phone the box then sat
   * under the bar at the foot of the screen, and the first thing a visitor
   * had to do after pressing the button was look for where to paste.
   */
  useEffect(() => {
    const land = () => {
      if (window.location.hash !== "#try") return;
      window.setTimeout(() => document.querySelector<HTMLTextAreaElement>("#try textarea")?.focus(), 400);
    };
    window.addEventListener("hashchange", land);
    return () => window.removeEventListener("hashchange", land);
  }, []);

  // Follow the conversation down until the reader scrolls up (`useFollow`).
  // While the page owns the scroll and the reader has written nothing, it
  // does not move the page at all: an empty thread must not yank it away.
  const { scrollRef: transcriptRef, endRef } = useFollow(chat.messages, LEARNER_ID);

  return (
    <FocusSurface open={started} title={t.dock.title} t={dict.focus} minimized={minimized} onMinimizedChange={setMinimized}>
      {/* A small Heidi, the home page's second column: tap an example or type,
          and the full screen is one press away — the same conversation, since
          /chat reads the same draft. */}
      <section
        aria-label="Heidi"
        className="card-lift flex w-full flex-1 flex-col"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle py-1.5 pl-4 pr-1.5">
          <p className="flex items-center gap-2">
            <span aria-hidden="true" className="inline-block h-2 w-2 shrink-0 rounded-full bg-accent" />
            <span className="font-heading text-lg font-semibold tracking-display text-fg-primary">Heidi</span>{" "}
            {byok.ready && byok.config ? (
              <button
                type="button"
                onClick={() => modelSheet.show()}
                className="truncate font-mono text-caption uppercase tracking-caps text-fg-muted hover:text-fg-primary"
              >
                {byok.config.model}
              </button>
            ) : (
              // A setting, not news: on the narrowest phones it would only be
              // clipped, so it waits for the room to be read in full.
              <span className="hidden truncate font-mono text-caption uppercase tracking-caps text-fg-muted sm:inline">
                {t.explanationsIn}
              </span>
            )}
          </p>
          <div className="flex shrink-0 items-center">
            {started && <NewChatButton label={t.newChat} onClick={reset} variant="icon" />}
            <Link
              href={href(locale, "chat")}
              onClick={touch}
              aria-label={t.full.expand}
              title={t.full.expand}
              className="inline-flex h-11 w-11 items-center justify-center rounded-control text-fg-secondary hover:bg-surface-raised hover:text-fg-primary"
            >
              <ExpandIcon />
            </Link>
          </div>
        </div>

        <div className="flex flex-1 flex-col px-3 pb-2 pt-3 sm:px-4">
          {!started && (
            // No heading of its own: the card's header already says "Heidi".
            <EmptyChat t={t} locale={locale} dialect={dialect} onPick={chat.send} earlier={earlier} heading={null} />
          )}

          {(started || chat.busy) && (
            // Inside the card on a wide screen the conversation scrolls in its
            // own box, so an answer never pushes the page. On a phone it is the
            // focus surface's whole screen and simply flows.
            <div ref={transcriptRef} className="mb-2 lg:max-h-[28rem] lg:overflow-y-auto lg:pr-1">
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
            </div>
          )}

          <Composer
            intents
            above={<PathOffer text={chat.input} t={dict.learningPath.made} locale={locale} />}
            value={chat.input}
            onChange={chat.setInput}
            onSend={chat.send}
            busy={chat.busy}
            onStop={chat.stop}
            t={t}
            modelT={dict.model}
            placeholder={t.composer}
            locale={locale}
            sticky={started}
            className="mt-auto pt-3"
            images
          />
        </div>

        <WordPick containerRef={transcriptRef} t={t} onAsk={chat.send} />

        {modelSheet.open && (
          <ModelSheet
            t={dict.model}
            passHref={href(locale, "plans")}
            current={byok.config}
            onSave={byok.save}
            onClear={byok.clear}
            onClose={modelSheet.hide}
          />
        )}
      </section>
    </FocusSurface>
  );
}

function ExpandIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-8 8M3 21l8-8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

