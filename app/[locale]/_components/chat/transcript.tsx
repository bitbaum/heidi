"use client";

import type { RefObject } from "react";
import type { AnswerFeedback } from "@bitbaum/chatkit";
import { AnswerActions } from "@bitbaum/chatkit/react";
import type { Answer, ChatMessage } from "@/lib/domain/chat/types";
import { HEIDI_ID } from "@/lib/domain/chat/types";
import type { Dictionary } from "@/lib/i18n";
import type { Titles } from "@/lib/i18n/chrome-words";
import type { Locale } from "@/lib/i18n/locales";
import { AnswerView } from "./answer-view";
import { answerActions } from "./ready-draft";
import { Failed, FromHeidi, Mine, Said } from "./bubble";
import { GuestPrompt } from "./guest-prompt";
import { ChatCap } from "./chat-cap";
import { capOfSentence } from "./chat-cap-kind";
import { SharePhrase } from "./share-phrase";
import { Dot } from "./icons";
import { useSpokenAnswers } from "./use-spoken-answers";
import { useChatPrefs } from "./chat-prefs";
import type { Intent } from "@/lib/domain/chat/intent";

/**
 * The conversation, whoever is in it.
 *
 * One routing decision per message — mine, Heidi's, or another person's — in
 * one place, so the solo chat and a group cannot disagree about what a message
 * looks like. They disagreed badly before this existed: the group rendered
 * Heidi's answers as plain paragraphs and dropped everything underneath them.
 *
 * `className` is how the surfaces keep their own chrome. The home page wants a
 * bordered panel, a group wants a minimum height, the full-screen chat wants to
 * be the scrolling element. Markup differs where it should; the routing does
 * not.
 *
 * NOTHING IN HERE IS OURS TO BREAK LINES IN, so the whole surface wraps
 * anywhere — see the note on the root element.
 */
export function Transcript({
  messages,
  me,
  t,
  voiceT,
  navT,
  scenesT,
  busy,
  streaming,
  nameFor,
  onRetry,
  onMove,
  onFeedback,
  locale,
  endRef,
  className,
  modes,
}: {
  messages: ChatMessage[];
  /** The reader's own actor id — `LEARNER_ID` solo, the OIDC sub in a group. */
  me: string;
  t: Dictionary["chat"];
  voiceT: Dictionary["voice"];
  /** Page names, for a link to the page a question asks for. */
  navT?: Dictionary["nav"];
  /** Scene titles, for the «add this situation» line under an answer. Absent: the line is not offered. */
  scenesT?: Titles;
  busy?: boolean;
  /**
   * The explanation arriving, before the answer has been checked.
   *
   * Rendered in place of the thinking dots, in the same muted grey — it is
   * deliberately NOT styled like a finished answer, because it is not one yet:
   * the dialect line, the glosses and the suggestions are still with the
   * variety gate and appear together when it is done.
   */
  streaming?: string;
  /** Resolve another human's display name. Absent in a two-party chat. */
  nameFor?: (actorId: string) => string;
  onRetry?: (message: ChatMessage) => void;
  /**
   * Send a follow-up on the reader's behalf, for the chips under an answer.
   * Absent on a surface that cannot send, where chips would be dead buttons.
   */
  onMove?: (say: string) => void;
  /**
   * A thumb under an answer (chatkit's feedback loop). The surface says where
   * it goes — a saved conversation or the browser-only draft — and this only
   * draws the row. Absent on a surface that cannot file one.
   */
  onFeedback?: (feedback: AnswerFeedback) => void;
  /** For the grammar link on a chip. Absent means no grammar chips. */
  locale?: Locale;
  endRef?: RefObject<HTMLDivElement | null>;
  className?: string;
  /**
   * Show where the reader switched between Translate and Talk. Only on the
   * surfaces whose composer has the switch; a group has none.
   */
  modes?: boolean;
}) {
  // Here rather than in each surface: every transcript is a place an answer
  // can arrive, and a rule about what happens when one does belongs with the
  // component that renders them all.
  useSpokenAnswers(messages);
  // Suggested replies belong to the conversation's last word, and only while
  // the reader could actually send: never during a turn, never on a surface
  // that cannot send, never under an older answer.
  const last = messages.length - 1;
  const replyable = !busy && onMove ? onMove : undefined;

  /**
   * Which switch each of the reader's messages went with: Heidi's answer
   * carries it (`Answer.sentIn`); the one still waiting went with the switch
   * as it stands. Old rows carry nothing, and draw no divider rather than a
   * wrong one.
   */
  const prefs = useChatPrefs();
  const sentIn = (i: number): Intent | null => {
    const next = messages[i + 1];
    if (next?.authorId === HEIDI_ID) return next.answer?.sentIn ?? null;
    return i === last && busy ? prefs.intent : null;
  };
  const modeName = (mode: Intent) => (mode === "translate" ? t.intentTranslate : t.intentTalk);
  const mine = messages.flatMap((m, i) => (m.authorId === me ? [i] : []));
  /** The divider before the reader's message at `i`, when its switch differs from their message before. */
  const switchedAt = (i: number): Intent | null => {
    if (!modes) return null;
    const before = mine[mine.indexOf(i) - 1];
    if (before === undefined) return null;
    const now = sentIn(i);
    const then = sentIn(before);
    return now && then && now !== then ? now : null;
  };
  // Flipped since the last message: say so at once, before anything is sent.
  const lastMine = mine.at(-1);
  const lastMode = lastMine === undefined ? null : (sentIn(lastMine) ?? null);
  const pending = modes && !busy && lastMode && lastMode !== prefs.intent ? prefs.intent : null;

  return (
    /**
     * `wrap-anywhere` ONCE, here, rather than on each of the fifteen elements
     * underneath.
     *
     * A transcript is made of text nobody on this side wrote: a pasted
     * WhatsApp thread, a URL a hundred characters long, a German compound with
     * no break opportunity in it, a model's flag list. None of it can be
     * trusted to contain a space where the column ends, and when it does not,
     * the text runs past the card — which on a phone makes the WHOLE DOCUMENT
     * scroll sideways, so the reader drags the page back and forth to read one
     * answer. Reported from a phone on the home page; reproduced at 320, 360
     * and 390 with a long link in the answer.
     *
     * `overflow-wrap` INHERITS, which is the whole reason this is one line
     * instead of fifteen: every descendant gets it, including ones added
     * later by somebody who never read this note. And `anywhere` rather than
     * `break-word` because only `anywhere` shrinks the min-content width — the
     * flex rows here (a gloss, a suggestion's label beside its buttons) size
     * themselves from it, and with `break-word` they would still push their
     * neighbours off the edge.
     *
     * It also means the class does not belong on the surfaces that render
     * this: `AnswerView` and the bubbles are used HERE and nowhere else —
     * `transcript.test.ts` keeps it that way — so this element is the one
     * place all four chats (home, dock, full screen, group) pass through.
     */
    <div className={`wrap-anywhere ${className ?? ""}`} aria-live="polite">
      {messages.map((m, i) => {
        if (m.authorId === me) {
          const switched = switchedAt(i);
          return switched ? (
            <div key={m.id} className="flex flex-col gap-4">
              <ModeDivider label={t.modeFrom.replace("{mode}", modeName(switched))} />
              <Mine body={m.body} label={t.you} />
            </div>
          ) : (
            <Mine key={m.id} body={m.body} label={t.you} />
          );
        }

        if (m.authorId === HEIDI_ID) {
          return (
            <FromHeidi key={m.id}>
              {m.error && locale && capOfSentence(m.error, t) ? (
                // The free allowance's caps are states, not errors: the way on, not Retry (`chat-cap.tsx`).
                <ChatCap kind={capOfSentence(m.error, t)!} t={t} locale={locale} said={m.error} />
              ) : m.error ? (
                <Failed error={m.error} t={t} onRetry={onRetry ? () => onRetry(m) : undefined} />
              ) : m.answer ? (
                // The learner's line immediately before this reply, so a word
                // kept from it carries the sentence it came from. Walking back
                // from THIS message rather than from the end matters: taking
                // the last question would tag every kept word in a long thread
                // with whatever was asked most recently.
                <>
                  <AnswerView
                    part="answer"
                    answer={m.answer}
                    t={t}
                    voiceT={voiceT}
                    navT={navT}
                    scenesT={scenesT}
                    context={askedBefore(messages, i, me)}
                    onMove={onMove}
                    onReply={i === last ? replyable : undefined}
                    latest={i === last}
                    locale={locale}
                    // Share only on a phrase or an explanation (`SharePhrase`); here
                    // always to the person's own share sheet, never a public page.
                    share={locale ? <SharePhrase answer={m.answer} asked={askedBefore(messages, i, me) ?? ""} locale={locale} t={t.share} pages={false} /> : undefined}
                  />
                  {/* The fleet's one row under an answer: Copy, Listen (the
                      explanation, in the reader's language — the dialect
                      lines keep Heidi's own Speak and its caveat), and the
                      thumbs, and Share: the explanation and a link to Heidi,
                      from the person's own phone (`shareTarget`). */}
                  <AnswerActions
                    text={m.answer.text}
                    copyText={answerActions(m.answer).copy}
                    listen={answerActions(m.answer).listen}
                    messageId={m.id}
                    onFeedback={onFeedback}
                    // No Share here: it shared ANY answer, a received letter's
                    // explanation included. Share is on the dialect line, and
                    // only where the answer is a phrase (`SharePhrase`).
                    share={false}
                    labels={{
                      copy: t.copy,
                      copied: t.copied,
                      share: t.shareAnswer,
                      listen: voiceT.speak,
                      stop: voiceT.stop,
                      retry: t.retry,
                      good: t.feedback.good,
                      bad: t.feedback.bad,
                      feedbackTitle: t.feedback.title,
                      feedbackReasons: t.feedback.reasons,
                      feedbackMore: t.feedback.more,
                      feedbackSend: t.feedback.send,
                      feedbackThanks: t.feedback.thanks,
                      feedbackClose: t.attachMenu.close,
                    }}
                  />
                  <AnswerView
                    part="next"
                    answer={m.answer}
                    t={t}
                    voiceT={voiceT}
                    navT={navT}
                    scenesT={scenesT}
                    context={askedBefore(messages, i, me)}
                    onMove={onMove}
                    onReply={i === last ? replyable : undefined}
                    latest={i === last}
                    locale={locale}
                  />
                  {m.guestDone && locale && <GuestPrompt t={t.guest} locale={locale} />}
                </>
              ) : (
                <p className="whitespace-pre-wrap text-base leading-relaxed text-fg-primary">{m.body}</p>
              )}
            </FromHeidi>
          );
        }

        return <Said key={m.id} body={m.body} name={nameFor?.(m.authorId) ?? m.authorId} />;
      })}

      {busy &&
        (streaming ? (
          // `aria-live` on the container already announces this; the dots
          // carried `role="status"` and a second live region inside a live
          // region makes a screen reader repeat the whole thing on every token.
          <p className="whitespace-pre-wrap text-base leading-relaxed text-fg-muted">
            {streaming}
            <span className="ml-0.5 inline-block h-4 w-px translate-y-0.5 animate-pulse bg-fg-muted" aria-hidden="true" />
          </p>
        ) : (
          <p role="status" className="flex items-center gap-2 text-sm text-fg-muted">
            <span className="inline-flex gap-1" aria-hidden="true">
              <Dot /> <Dot delay="150ms" /> <Dot delay="300ms" />
            </span>
            {t.thinking}
          </p>
        ))}

      {pending && <ModeDivider label={t.modeFrom.replace("{mode}", modeName(pending))} />}

      {endRef && <div ref={endRef} />}
    </div>
  );
}

/** The reader's own last line before position `at`. */
function askedBefore(messages: ChatMessage[], at: number, me: string): string | undefined {
  for (let i = at - 1; i >= 0; i--) {
    if (messages[i].authorId === me) return messages[i].body;
  }
  return undefined;
}

/**
 * Heidi's answer under chatkit's: the full chat (`ChatApp`) draws the
 * explanation, Copy, Listen and the thumbs itself, and this is what it puts
 * under the explanation as `thread.renderFooter` — the dialect line, glosses,
 * suggestions, the moves and the provenance line.
 *
 * Here, not in the workspace, for the rule this file opens with: an answer is
 * rendered through this module only, inside the same `wrap-anywhere`, so a
 * pasted link in a suggestion cannot push the full chat sideways either.
 */
export function AnswerFooter({
  part,
  answer,
  asked,
  t,
  voiceT,
  navT,
  scenesT,
  onMove,
  locale,
  sharePages = false,
}: {
  /** Share makes a public page after a preview (`HEIDI_SHARE_PAGES`); off, it goes to the share sheet only. */
  sharePages?: boolean;
  /** Above chatkit's row of actions, or under it (`AnswerView`). */
  part: "answer" | "next";
  answer: Answer;
  /** The learner's line this answers, for a kept word's sentence. */
  asked?: string;
  t: Dictionary["chat"];
  voiceT: Dictionary["voice"];
  /** Page names, for a link to the page a question asks for. */
  navT?: Dictionary["nav"];
  /** Scene titles, for the «add this situation» line under an answer. Absent: the line is not offered. */
  scenesT?: Titles;
  /** A move or learn chip: sends its sentence (ChatApp's `renderFooter` send). */
  onMove?: (say: string) => void;
  locale: Locale;
}) {
  return (
    <div className="wrap-anywhere">
      <AnswerView
        part={part}
        answer={answer}
        t={t}
        voiceT={voiceT}
        navT={navT}
        scenesT={scenesT}
        context={asked}
        onMove={onMove}
        locale={locale}
        explanation={false}
        share={<SharePhrase answer={answer} asked={asked ?? ""} locale={locale} t={t.share} pages={sharePages} />}
      />
    </div>
  );
}

/**
 * Where the conversation changed from Translate to Talk or back. Quiet on
 * purpose: a thin rule with the mode's name in it, so the reader sees that
 * what follows is read differently without a banner shouting it. Asked for on
 * 2026-12-01: switching modes changed nothing on screen, so nothing said that
 * the next message would be answered instead of translated.
 */
function ModeDivider({ label }: { label: string }) {
  return (
    <p className="m-0 flex items-center gap-3 text-caption text-fg-muted" data-mode-divider>
      <span className="h-px min-w-0 flex-1 bg-border-subtle" aria-hidden="true" />
      <span className="shrink-0 font-mono uppercase tracking-caps">{label}</span>
      <span className="h-px min-w-0 flex-1 bg-border-subtle" aria-hidden="true" />
    </p>
  );
}
