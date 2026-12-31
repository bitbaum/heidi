"use client";

import { crowdedSentence } from "./chat-cap-kind";
import { useCallback, useEffect, useState } from "react";
import type { ChatMessage } from "@/lib/domain/chat/types";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { MAX_IMAGES } from "@/lib/domain/chat/image";
import type { Transport } from "./transports";
import { createTurnRunner, type Env, type RunnerState } from "./turn-runner";

/**
 * Sending a message, and everything that can go wrong with it.
 *
 * The rules live in `turn-runner.ts`, which has no React in it so they can be
 * tested: a turn always ends in an answer or in ONE failure bubble with Try
 * again, a transport that hangs or throws is that failure, and a reply from a
 * turn that was abandoned is dropped. This hook only mirrors the runner's
 * state into React and hands it the render's newest transport, locale and
 * words. (It used to hold the logic itself, in a callback over `messages`.)
 */
export function useConversation({
  transport,
  locale,
  t,
  byok,
  initial = [],
  me,
  expectReply = false,
}: {
  transport: Transport;
  locale: Locale;
  t: Dictionary["chat"];
  /** The visitor's own key, forwarded untouched. Never read here. */
  byok: unknown;
  initial?: ChatMessage[];
  /** The author id to stamp on the reader's own messages. */
  me: string;
  /** One reader and Heidi: a turn that ends with no reply from her is a failure to show, not silence. */
  expectReply?: boolean;
}) {
  const [state, setState] = useState<RunnerState>({ messages: initial, busy: false, streaming: "" });
  const [input, setInput] = useState("");

  // The newest props, read by the runner at the moment of a send.
  const env: Env = {
    transport,
    locale,
    byok,
    me,
    words: {
      failed: t.failed,
      unreachable: t.unreachable,
      notConfigured: t.notConfigured,
      dailyLimit: t.dailyLimit,
      guestLimit: t.guest.limit,
      paused: t.caps.paused,
      planLimit: t.caps.plan,
      crowded: t.caps.crowded,
      crowdedAt: (retryAt) => crowdedSentence(t.caps, retryAt),
      cannotSeePicture: t.cannotSeePicture,
      untranslated: t.untranslated,
      stopped: t.stopped,
    },
  };

  // One runner per conversation; `initial` only seeds it. It reads the newest
  // props at the moment of a send, and is told them after every render.
  const [runner] = useState(() => createTurnRunner({ env, initial, onChange: setState, expectReply, maxImages: MAX_IMAGES }));
  useEffect(() => {
    runner.setEnv(env);
  });

  // A runner outliving its component must not write into it.
  useEffect(() => () => void runner.stop(), [runner]);

  const send = useCallback((text: string, images: string[] = []) => void runner.send(text, images), [runner]);
  const retry = useCallback(() => void runner.retry(), [runner]);
  const stop = useCallback(() => runner.stop(), [runner]);
  const reset = useCallback(() => {
    runner.reset();
    setInput("");
  }, [runner]);
  const setMessages = runner.set;

  return {
    messages: state.messages,
    setMessages,
    input,
    setInput,
    busy: state.busy,
    /** The unchecked explanation so far. "" whenever nothing is in flight. */
    streaming: state.streaming,
    send,
    retry,
    stop,
    reset,
  };
}
