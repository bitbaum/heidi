import { readEventStream } from "@bitbaum/ai-kit/sse";
import type { StreamEvent } from "@/lib/domain/chat/events";
import type { ChatMessage } from "@/lib/domain/chat/types";
import { HEIDI_ID } from "@/lib/domain/chat/types";
import { decodeAnswer } from "@/lib/domain/chat/answer";
import type { Locale } from "@/lib/i18n/locales";
import { wasUnanswered } from "./turn";
import { explainPayload, followQuestion, learnerPayload, levelPayload, noteServed, prefsPayload } from "./chat-prefs";

/**
 * Where a message goes, and what comes back.
 *
 * The three chat surfaces differ by exactly this object. Everything else — the
 * optimistic append, the id counter, the retry that drops the failed turn, the
 * three error branches — is the same code, and used to be the same code twice
 * with one copy missing most of it.
 *
 * The result is a TAGGED union rather than a thrown error, because the caller
 * has to tell three failures apart and say something different for each. A
 * rejected promise collapses them into one `catch`, which is how "the model is
 * not configured here" ended up being reported as "try again in a moment".
 */
export type SendArgs = {
  text: string;
  /** The thread so far. A transport whose server already has it ignores this. */
  history: ChatMessage[];
  locale: Locale;
  byok: unknown;
  images: string[];
  /** The reader pressed Try again: the same message, asked once more (the server does not store it twice). */
  retry?: boolean;
  /**
   * «Talk with Heidi» (`/chat?talk=1`): this message asks for a conversation
   * at the learner's level (`conversePrompt`) and is sent as Talk, whatever
   * the Translate/Talk switch says. Carried by the send itself, from the page
   * that holds the conversation: it used to be a module flag an effect set
   * after mount, so whether a message was a conversation depended on when it
   * was sent rather than on where.
   */
  converse?: boolean;
  signal?: AbortSignal;
  /**
   * The explanation so far, as it arrives. Each call carries the WHOLE of it,
   * not a fragment to append — so a dropped frame costs a moment of staleness
   * rather than a missing word, and the caller needs no accumulator.
   *
   * A transport that cannot stream simply never calls it, which is why this is
   * on the shared args rather than on a separate interface.
   */
  onText?: (soFar: string) => void;
};

/** What a conversation turn adds to the request; after `prefsPayload`, so it is Talk whatever the switch says. */
export function conversePayload(converse: boolean | undefined): { converse?: true; intent?: "talk" } {
  return converse ? { converse: true, intent: "talk" } : {};
}

export type SendResult =
  | { status: "ok"; messages: ChatMessage[] }
  /** Heidi declined to speak. Normal in a group; not an error anywhere. */
  | { status: "silent" }
  /** `retryAt`: when the free models are back, for `crowded`, if the server knew. */
  | { status: "error"; kind: "unconfigured" | "failed" | "unreachable" | "blind" | "limit" | "plan" | "guest" | "paused" | "untranslated" | "crowded"; retryAt?: number };

export type Transport = (args: SendArgs) => Promise<SendResult>;

/**
 * A row from one of our own APIs, turned into a message the transcript can
 * render.
 *
 * The server sends `answer` as whatever went into `jsonb`, so this is the
 * boundary where `unknown` becomes `Answer` — and it decodes rather than casts,
 * because a row written by an older prompt is exactly the thing that makes
 * `a.glosses.map(...)` throw in somebody's browser.
 */
export function fromApi(rows: unknown): ChatMessage[] {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((row) => {
    if (!row || typeof row !== "object") return [];
    const r = row as Record<string, unknown>;
    if (typeof r.id !== "string" || typeof r.authorId !== "string") return [];
    const answer = decodeAnswer(r.answer);
    // Which model wrote it, for the chat's model chip.
    if (answer?.model) noteServed(answer.model);
    return [
      {
        id: r.id,
        authorId: r.authorId,
        body: typeof r.body === "string" ? r.body : "",
        createdAt: typeof r.createdAt === "string" ? r.createdAt : new Date().toISOString(),
        ...(answer ? { answer } : {}),
      },
    ];
  });
}

/** Ids for messages the client invents. A counter cannot collide; a clock can. */
let counter = 0;
export function localId(prefix: string): string {
  counter += 1;
  return `${prefix}-${counter}`;
}

async function readJson(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Keyed on the STATUS, never on the body's own flag.
 *
 * The route sets `operator` for both "no model configured" (503) and "the call
 * failed" (502), so reading the flag once told a visitor the product was
 * unconfigured when a vendor had merely blipped. Very different sentences.
 */
function errorFor(res: Response): SendResult {
  const status = res.status;
  // 415 is the picture case — nothing within reach can read one. Its own
  // sentence, because "try again in a moment" is advice that cannot work: no
  // model in reach has eyes and none will grow them in a minute.
  if (status === 415) return { status: "error", kind: "blind" };
  // The day's free questions are used up: "try again in a moment" would be
  // false too. Told apart from the five-minute window by the route's header.
  if (status === 429 && res.headers.get("x-heidi-limit") === "daily") return { status: "error", kind: "limit" };
  // The same day's end on a paid plan (`dailyLimitReached`): no pass is offered to somebody who holds one.
  if (status === 429 && res.headers.get("x-heidi-limit") === "daily-plan") return { status: "error", kind: "plan" };
  // A visitor without an account has had their answers (`chat/guest.ts`): the sign-up prompt, not an error.
  if (status === 429 && res.headers.get("x-heidi-limit") === "guest") return { status: "error", kind: "guest" };
  // The owner's daily ceiling on the free side (`spend/teaser.ts`): until tomorrow, said so, and Retry cannot help.
  if (status === 429 && res.headers.get("x-heidi-limit") === "paused") return { status: "error", kind: "paused" };
  // Every free model is taken for now: said so, with what works without one.
  if (status === 429 && res.headers.get("x-heidi-limit") === "crowded") {
    const wait = Number(res.headers.get("retry-after"));
    return { status: "error", kind: "crowded", ...(Number.isFinite(wait) && wait > 0 ? { retryAt: Date.now() + wait * 1000 } : {}) };
  }
  // A translation came back in the wrong language twice (`translate-guard.ts`): not shown, not stored.
  if (status === 422) return { status: "error", kind: "untranslated" };
  return { status: "error", kind: status === 503 ? "unconfigured" : "failed" };
}

/**
 * The thread as the stateless route reads it. `dialect` travels with Heidi's
 * turns because her `body` is only the explanation — see `contextBody`.
 */
function historyPayload(history: ChatMessage[]) {
  return history
    .filter((m) => m.body)
    .map((m) => ({
      authorId: m.authorId,
      body: m.body,
      createdAt: m.createdAt,
      ...(m.answer?.dialect ? { dialect: m.answer.dialect } : {}),
      ...(m.answer?.task ? { task: m.answer.task } : {}),
      // Which of the reader's messages were texts, not requests (`thread.ts`).
      ...(m.answer?.intent ? { intent: m.answer.intent } : {}),
    }));
}

/**
 * The same stateless route, watched as it answers.
 *
 * WHY IT IS A SEPARATE TRANSPORT AND NOT A FLAG. A transport is exactly "where
 * a message goes and what comes back", and these two differ in both: one POSTs
 * and awaits JSON, the other POSTs and reads an event stream. Everything they
 * share — the optimistic append, the retry that drops the failed turn, the
 * three error branches — is in `useConversation` and is untouched.
 *
 * WHAT IS STREAMED IS ONLY THE EXPLANATION. The dialect line, the glosses and
 * the suggestions arrive with the final `answer` event, after the deterministic
 * variety gate has run on them. A learner cannot audit dialect, so a form shown
 * before it is checked is the one mistake that matters here — see `partial.ts`.
 *
 * Falls back to nothing: if the browser or a proxy cannot do event streams the
 * request fails like any other and the caller retries. There is no silent
 * downgrade to the blocking path, because a downgrade nobody can see is how you
 * end up not knowing whether the feature works.
 */
export function streamingDraftTransport(): Transport {
  return async ({ text, history, locale, byok, images, signal, onText, converse }) => {
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          input: text,
          history: historyPayload(history),
          locale,
          byok,
          images,
          stream: true,
          // Translate or talk, and the picked model — read at the moment of
          // sending, so a tap on the switch counts for the very next message.
          ...prefsPayload(),
          ...learnerPayload(),
          ...levelPayload(),
          ...explainPayload(locale),
          ...conversePayload(converse),
        }),
        signal,
      });

      if (!res.ok) return errorFor(res);
      if (!res.body) return { status: "error", kind: "failed" };
      // This was a guest's last answer: the sign-up prompt goes under it.
      const guestDone = res.headers.get("x-heidi-guest-left") === "0";

      let outcome: SendResult | null = null;

      await readEventStream<StreamEvent>(res.body, (event) => {
        if (event.type === "text") {
          onText?.(event.text);
          return;
        }
        if (event.type === "silent") {
          outcome = { status: "silent" };
          return;
        }
        if (event.type === "error") {
          outcome = { status: "error", kind: event.kind, ...(event.retryAt ? { retryAt: event.retryAt } : {}) };
          return;
        }

        // Decoded, not cast: the shape crossed a wire, and a row written by an
        // older prompt is exactly what makes `a.glosses.map(...)` throw in
        // somebody's browser.
        const answer = decodeAnswer(event.answer);
        if (answer?.model) noteServed(answer.model);
        followQuestion(answer);
        outcome = answer
          ? {
              status: "ok",
              messages: [
                {
                  id: localId("heidi"),
                  authorId: HEIDI_ID,
                  body: answer.text,
                  createdAt: new Date().toISOString(),
                  answer,
                  ...(guestDone ? { guestDone: true as const } : {}),
                },
              ],
            }
          : { status: "error", kind: "failed" };
      });

      // A stream that ended without a terminal event is a vendor that died
      // mid-sentence, or a proxy that cut the connection. Silence is not a
      // status, so it is reported as the failure it is.
      return outcome ?? { status: "error", kind: "failed" };
    } catch {
      return { status: "error", kind: "unreachable" };
    }
  };
}

/**
 * A private conversation that the server remembers.
 *
 * The server owns the thread, so no history is sent; it writes the reader's
 * row and Heidi's reply and returns both. The conversation already exists:
 * `ChatApp` creates it through the store on the first message (POST
 * `/api/conversations`), so a "new chat" pressed and abandoned leaves no row.
 *
 * The locale goes with EVERY message, not only at creation: it is the page's,
 * which is in the URL and therefore the reader's choice. Switching the site to
 * another language switches the language Heidi explains in, in old threads too.
 */
export function savedConversationTransport(conversationId: string): Transport {
  return async ({ text, locale, byok, images, retry, signal, converse }) => {
    try {
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, byok, images, locale, ...(retry ? { retry: true } : {}), ...prefsPayload(), ...learnerPayload(), ...levelPayload(), ...explainPayload(locale), ...conversePayload(converse) }),
        signal,
      });

      if (!res.ok) return errorFor(res);

      const data = (await readJson(res)) as { messages?: unknown; blind?: boolean; answered?: boolean; untranslated?: boolean; crowded?: boolean; retryAt?: number } | null;
      // The reader's own message WAS stored (201), so this is not an error
      // status — but no answer is coming, and the picture is why. Read from
      // the body rather than the status here precisely because the status is
      // about the stored message, which succeeded.
      if (data?.blind) return { status: "error", kind: "blind" };
      if (data?.untranslated) return { status: "error", kind: "untranslated" };
      if (data?.crowded) return { status: "error", kind: "crowded", ...(typeof data.retryAt === "number" ? { retryAt: data.retryAt } : {}) };
      // Stored, but Heidi made no reply (blocked, refused, vendor blip). A
      // private conversation has no "silence": the reader asked her, so the
      // turn ends in the failure bubble with Retry.
      if (wasUnanswered(data)) return { status: "error", kind: "failed" };
      const messages = fromApi(data?.messages);
      followQuestion(messages.findLast((m) => m.authorId === HEIDI_ID)?.answer);
      return { status: "ok", messages };
    } catch {
      return { status: "error", kind: "unreachable" };
    }
  };
}

/**
 * A group. The server holds the thread, decides whether Heidi speaks, and
 * returns the rows it wrote — so no history goes up and both new messages come
 * back together.
 */
export function groupTransport(groupId: string): Transport {
  return async ({ text, locale, byok, signal }) => {
    try {
      const res = await fetch(`/api/groups/${groupId}/messages`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, locale, byok }),
        signal,
      });

      if (!res.ok) return errorFor(res);

      const data = (await readJson(res)) as { messages?: unknown } | null;
      return { status: "ok", messages: fromApi(data?.messages) };
    } catch {
      return { status: "error", kind: "unreachable" };
    }
  };
}
