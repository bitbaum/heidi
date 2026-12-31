"use client";

import { useCallback, useEffect, useState } from "react";
import type { ChromeWords } from "@/lib/i18n/chrome-words";
import type { Locale } from "@/lib/i18n/locales";
import { LEARNER_ID } from "@/lib/domain/chat/types";
import { useByok } from "../byok/use-byok";
import { useDraft, useRestoreDraft } from "./use-draft";
import { useConversation } from "./use-conversation";
import { streamingDraftTransport } from "./transports";

/**
 * The signed-out conversation, wired up — once, for every surface that holds
 * one.
 *
 * WHY IT IS A HOOK AND NOT A COMPONENT. There are now three places a visitor
 * can talk to Heidi without an account: the home fold, the full-screen chat,
 * and the dock that floats over every other page. They cannot share MARKUP —
 * a four-column example grid is right in a page fold and absurd in a 380px
 * panel, and this repo's position is that chat markup is not shareable, which
 * is why the pieces take a `className`. What they must share is the WIRING,
 * because the wiring is what makes them one conversation rather than three:
 *
 *   the same streaming transport, so every surface posts to the same route
 *     and shows the explanation arriving the same way;
 *   the same draft store, so a question asked in the dock is already there
 *     when the reader opens the full-screen chat;
 *   the same seed guard, which is load-bearing and easy to get wrong.
 *
 * THE SEED GUARD. Writing to the store on mount, before the restore has run,
 * clears the stored conversation every time anyone merely visits a page — the
 * box looks untouched and the thread is gone. It was correct in one place and
 * about to be copied into two more. Now it exists once.
 *
 * WHAT IS DELIBERATELY NOT IN HERE. The full-screen workspace keeps its own
 * wiring, and that is not an oversight. It does something this hook does not:
 * it SWITCHES transport on whether the reader is signed in, and when they sign
 * in mid-thread it offers to adopt the device-local conversation into their
 * account. Folding that in would mean a `signedIn` branch through every line
 * below, so the hook would carry a condition that two of its three callers can
 * never take. The shared part is the signed-out draft; that is what is shared.
 */
export function useDraftChat({ locale, dict }: { locale: Locale; dict: ChromeWords }) {
  const byok = useByok();
  const draft = useDraft();
  const [sheetOpen, setSheetOpen] = useState(false);

  const chat = useConversation({
    // Streaming, so the explanation appears as it is written rather than after
    // a silent wait of up to 25 seconds. The gated half of the answer — the
    // dialect line, the glosses, the suggestions — still arrives all at once,
    // when the checker is done with it.
    transport: streamingDraftTransport(),
    locale,
    t: dict.chat,
    byok: byok.config,
    me: LEARNER_ID,
    expectReply: true,
  });

  const { messages, setMessages } = chat;

  /**
   * What opening shows — a thread still going is put back, an older one is
   * offered as `earlier` and the box opens empty. The rule and the reason are
   * in `useRestoreDraft`; it is shared with the full-screen chat.
   *
   * `ready` is the COMMITTED restore, which is a different moment from the
   * effect running, and the one that matters if you intend to send something.
   *
   * The bug that distinction prevents: the dock can be opened by a page handing
   * it a question. Sending it in the same flush that restores the thread would
   * send it with `useConversation`'s closure still holding the pre-restore
   * messages — so the optimistic append would be `[question]` and the
   * conversation the reader already had would be dropped. Waiting for a
   * committed render means the send starts from the restored thread.
   */
  const { ready, earlier } = useRestoreDraft(setMessages);

  const keepDraft = draft.keep;
  useEffect(() => {
    // Not before the restore: a write on mount, ahead of it, replaced the
    // stored conversation every time anyone merely visited a page.
    if (!ready) return;
    keepDraft(messages, locale);
  }, [ready, messages, locale, keepDraft]);

  /**
   * Stamp the thread as "just now".
   *
   * For the moment it is carried to another surface. The full-screen chat
   * offers a thread idle for half an hour instead of continuing it
   * (`STILL_GOING_MS`), and someone who left this one open while reading a long
   * answer, then pressed "expand", is asking to CONTINUE it — not to be shown
   * it as something earlier.
   */
  const touch = useCallback(() => keepDraft(messages, locale), [keepDraft, messages, locale]);

  /**
   * Start again — the stored thread AND the one on screen.
   *
   * Both, always. Clearing only the component's state leaves the old
   * conversation in storage, where the next surface to mount restores it and
   * the reader watches the thread they just cleared come back.
   */
  const reset = useCallback(() => {
    draft.forget();
    chat.reset();
  }, [draft, chat]);

  return {
    chat,
    byok,
    reset,
    /**
     * The stored thread has been read and committed.
     *
     * Anything that SENDS on behalf of the reader must wait for this, or it
     * sends from an empty thread and drops whatever they had. Merely rendering
     * does not need to wait.
     */
    ready,
    /** The thread you had before, offered as one row — null when there is nothing to offer. */
    earlier,
    touch,
    /** Whether there is a conversation, as opposed to an empty box. */
    started: chat.messages.length > 0,
    modelSheet: { open: sheetOpen, show: () => setSheetOpen(true), hide: () => setSheetOpen(false) },
  };
}
