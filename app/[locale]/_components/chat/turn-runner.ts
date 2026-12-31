import type { ChatMessage } from "../../../../lib/domain/chat/types.ts";
import { HEIDI_ID } from "../../../../lib/domain/chat/types.ts";
import { mergeStored } from "./turn.ts";
import type { SendArgs, SendResult } from "./transports.ts";

/**
 * One chat turn, as a state machine apart from React.
 *
 * WHY IT IS HERE. `useConversation` held this logic in a `useCallback` over
 * `messages`, and that is where follow-ups were lost (DHE-18, four of six
 * follow-ups of a QA walk): a transport that never settled left the one-turn
 * gate shut for ever, so every later send was ignored without a word; a thrown
 * decode error did the same; a late reply of a turn the reader had left (New
 * conversation) landed in the new one; and every failed bubble carried its own
 * button. None of it needs a browser to prove, so it lives where it can be run
 * a hundred times in a test, and the hook only mirrors it into React state.
 *
 * The rules:
 *  - a turn ALWAYS ends: with Heidi's answer, or with ONE failure bubble under
 *    the reader's message. A transport that throws, returns nothing useful or
 *    does not answer within `timeoutMs` is that failure;
 *  - the gate opens again in every one of those ends;
 *  - there is only ever one failure bubble, and it is the last row: sending
 *    something new replaces it;
 *  - Try again re-asks the SAME last message once and, on success, the answer
 *    takes the failure's place — no second copy of the question;
 *  - a result that arrives after its turn was abandoned (timeout, stop, reset)
 *    is dropped.
 */

/**
 * Longer than everything the server may spend on a turn: its budget
 * (`TURN_BUDGET_MS`, 40 s for the links and the one busy retry) plus the
 * variety gate's second look (20 s). 45 s here was SHORTER than the server's
 * own chain, so a turn the server was still working on was abandoned by the
 * client and the reader saw "try again" for an answer that landed a moment
 * later (DHE-19). A test pins that this stays above the server's total.
 */
export const TURN_TIMEOUT_MS = 75_000;

export type Words = {
  failed: string;
  unreachable: string;
  notConfigured: string;
  dailyLimit: string;
  /** A visitor without an account has had their answers (`chat/guest.ts`). Absent: the daily sentence. */
  guestLimit?: string;
  /** The free side resting until tomorrow (`spend/teaser.ts`). */
  paused?: string;
  /** A paid plan's own day used up (`dailyLimitReached`). Absent: the daily sentence. */
  planLimit?: string;
  /** Every free model taken for now (`respond.ts`, `crowded`). */
  crowded?: string;
  /** The same with the time the models are back, when the server knew it (`crowdedSentence`). */
  crowdedAt?: (retryAt?: number) => string;
  cannotSeePicture: string;
  /** A translation that came back in the wrong language twice (`translate-guard.ts`). */
  untranslated?: string;
  stopped: string;
};

export type RunnerState = { messages: ChatMessage[]; busy: boolean; streaming: string };

export type Transport = (args: SendArgs) => Promise<SendResult>;

export type Env = {
  transport: Transport;
  locale: SendArgs["locale"];
  byok: unknown;
  words: Words;
  me: string;
};

export function createTurnRunner({
  env: envIn,
  initial = [],
  onChange,
  timeoutMs = TURN_TIMEOUT_MS,
  expectReply = false,
  maxImages = 3,
}: {
  /** Replaced by `setEnv` after every render, so a send uses the newest transport, locale and words. */
  env: Env;
  initial?: ChatMessage[];
  onChange: (state: RunnerState) => void;
  timeoutMs?: number;
  /** A reply is owed (one reader, one Heidi): an "ok" with none in it is a failure, not silence. */
  expectReply?: boolean;
  maxImages?: number;
}) {
  let env = envIn;
  let messages = initial;
  let busy = false;
  let streaming = "";
  let counter = 0;
  /** Bumped by every turn start, stop and reset: a turn only writes while its number is current. */
  let epoch = 0;
  let controller: AbortController | null = null;
  let lastImages: string[] = [];

  const emit = () => onChange({ messages, busy, streaming });
  const id = (prefix: string) => `${prefix}-r${++counter}`;
  const append = (m: ChatMessage) => {
    messages = [...messages, m];
  };

  const failureFor = (result: Extract<SendResult, { status: "error" }>, w: Words) =>
    result.kind === "guest"
      ? (w.guestLimit ?? w.dailyLimit)
      : result.kind === "limit"
      ? w.dailyLimit
      : result.kind === "paused"
      ? (w.paused ?? w.dailyLimit)
      : result.kind === "plan"
      ? (w.planLimit ?? w.dailyLimit)
      : result.kind === "crowded"
      ? (w.crowdedAt?.(result.retryAt) ?? w.crowded ?? w.failed)
      : result.kind === "unconfigured"
        ? w.notConfigured
        : result.kind === "unreachable"
          ? w.unreachable
          : result.kind === "blind"
            ? w.cannotSeePicture
            : result.kind === "untranslated"
              ? (w.untranslated ?? w.failed)
              : w.failed;

  /** The transport's end, whatever it does: a result, never a throw, never a hang. */
  async function settle(
    transport: Transport,
    args: Omit<SendArgs, "signal">,
    c: AbortController,
  ): Promise<{ result: SendResult; timedOut: boolean }> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let timedOut = false;
    const clock = new Promise<SendResult>((resolve) => {
      timer = setTimeout(() => {
        timedOut = true;
        c.abort();
        resolve({ status: "error", kind: "failed" });
      }, timeoutMs);
    });
    try {
      const result = await Promise.race([
        transport({ ...args, signal: c.signal }).catch((): SendResult => ({ status: "error", kind: "failed" })),
        clock,
      ]);
      return { result, timedOut };
    } finally {
      clearTimeout(timer);
    }
  }

  async function run(text: string, pictures: string[], retry: boolean): Promise<void> {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    const e = env;
    const images = pictures.slice(0, maxImages);
    lastImages = images;

    // A failure bubble is never kept under a new turn: one button, on the last row.
    const last = messages[messages.length - 1];
    const base = last?.error ? messages.slice(0, -1) : messages;
    const mine: ChatMessage = { id: id("local"), authorId: e.me, body: trimmed, createdAt: new Date().toISOString() };
    // On a retry the question is already on screen: it is asked again, not repeated.
    const history = retry ? base.slice(0, -1) : base;
    messages = retry ? base : [...base, mine];

    const mineEpoch = ++epoch;
    const c = new AbortController();
    controller = c;
    busy = true;
    streaming = "";
    emit();

    const { result, timedOut } = await settle(
      e.transport,
      {
        text: trimmed,
        history,
        locale: e.locale,
        byok: e.byok,
        images,
        retry,
        onText: (soFar) => {
          if (mineEpoch !== epoch) return;
          streaming = soFar;
          emit();
        },
      },
      c,
    );

    // Abandoned (reset, or a newer turn): whatever came back is not ours to show.
    if (mineEpoch !== epoch) return;
    controller = null;
    busy = false;
    // Cleared BEFORE the message lands: never the preview and the answer together.
    streaming = "";

    // STOPPED by the reader: the unchecked partial is discarded (see the hook's
    // history); what stays is the question and a bubble with Try again.
    if (c.signal.aborted && !timedOut) {
      append({ id: id("stop"), authorId: HEIDI_ID, body: "", createdAt: new Date().toISOString(), error: e.words.stopped });
      emit();
      return;
    }

    if (result.status === "silent") {
      // Normal in a group. With a reply owed it is a turn that ended in nothing: say so.
      if (!expectReply) {
        emit();
        return;
      }
    } else if (result.status === "ok") {
      const replied = result.messages.some((m) => m.authorId !== e.me && (m.body.trim() !== "" || m.answer));
      if (replied || !expectReply) {
        messages = mergeStored(messages, { localId: mine.id, stored: result.messages, me: e.me, retry });
        emit();
        return;
      }
    }

    append({
      id: id("err"),
      authorId: HEIDI_ID,
      body: "",
      createdAt: new Date().toISOString(),
      error: result.status === "error" ? failureFor(result, e.words) : e.words.failed,
    });
    emit();
  }

  return {
    setEnv(next: Env) {
      env = next;
    },
    state: (): RunnerState => ({ messages, busy, streaming }),
    send(text: string, images: string[] = []) {
      return run(text, images, false);
    },
    /** Re-ask the last message, once, if the last row is a failure. */
    retry() {
      const last = messages[messages.length - 1];
      if (!last?.error) return Promise.resolve();
      const me = env.me;
      for (let i = messages.length - 1; i >= 0; i--) {
        if (messages[i].authorId === me) return run(messages[i].body, lastImages, true);
      }
      return Promise.resolve();
    },
    stop() {
      controller?.abort();
    },
    /** Replace the thread (restoring one, loading a group). An answer still on its way is dropped. */
    set(next: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) {
      messages = typeof next === "function" ? next(messages) : next;
      emit();
    },
    reset() {
      epoch += 1;
      controller?.abort();
      controller = null;
      busy = false;
      streaming = "";
      messages = [];
      emit();
    },
  };
}
