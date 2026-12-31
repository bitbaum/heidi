import { useCallback } from "react";
import { ChatTurnError, type ChatTransport } from "@bitbaum/chatkit/react";
import { HEIDI_ID } from "@/lib/domain/chat/types";
import type { ByokConfig } from "@/lib/domain/model/byok";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { signUpToKeep } from "./guest";
import { failureSentence, fromWire, toAnswer, toThread } from "./chat-app";
import { TURN_TIMEOUT_MS } from "./turn-runner";
import { savedConversationTransport, streamingDraftTransport } from "./transports";
import { fileInto } from "@/lib/domain/saved/corrections";
import { savedStore } from "../vocabulary/use-saved";

/**
 * How the full chat sends a turn: chatkit's `ChatTransport`, over Heidi's two
 * routes.
 *
 *   signed in, in a saved conversation  the route that writes both rows
 *     before it replies, answered in one piece: streaming an answer whose
 *     storage could still fail would show something that may not be kept.
 *   otherwise  the stateless route, streamed. Nothing is written anywhere.
 *
 * A failure is thrown as a `ChatTurnError` carrying the sentence that says
 * WHY, in the reader's language, so two failures in one chat keep their own.
 */
export function useWorkspaceTransport({
  signedIn,
  locale,
  byok,
  t,
  onAnswer,
  converse = false,
}: {
  /** «Talk with Heidi»: every turn from this page asks for a conversation (`SendArgs.converse`). */
  converse?: boolean;
  signedIn: boolean;
  locale: Locale;
  byok: ByokConfig | null;
  t: Dictionary["chat"];
  /** Called with the text of an answer as it arrives (read aloud, when the reader asked for that). */
  onAnswer: (text: string) => void;
}): ChatTransport {
  return useCallback<ChatTransport>(
    async (turn) => {
      const [text, images] = fromWire(turn.text, turn.attachments);
      const send = signedIn && turn.conversationId ? savedConversationTransport(turn.conversationId) : streamingDraftTransport();
      const controller = new AbortController();
      const abort = () => controller.abort();
      if (turn.signal.aborted) abort();
      else turn.signal.addEventListener("abort", abort, { once: true });
      let timeout: ReturnType<typeof setTimeout> | undefined;
      const result = await Promise.race([
        send({
          text,
          history: toThread(turn.history),
          locale,
          byok,
          images,
          converse,
          signal: controller.signal,
          onText: (soFar) => {
            if (!controller.signal.aborted) turn.update({ text: soFar });
          },
        }),
        new Promise<Awaited<ReturnType<typeof send>>>((resolve) => {
          timeout = setTimeout(() => {
            controller.abort();
            resolve({ status: "error", kind: "unreachable" });
          }, TURN_TIMEOUT_MS);
        }),
      ]).finally(() => {
        if (timeout) clearTimeout(timeout);
        turn.signal.removeEventListener("abort", abort);
      });

      if (result.status === "ok") {
        const reply = result.messages.find((m) => m.authorId === HEIDI_ID);
        const answer = reply?.answer;
        if (answer) {
          // «Talk with Heidi»: the mistakes Heidi fixed go into the review NOW,
          // as the answer arrives, whatever the page then draws (`corrections.ts`).
          if (answer.corrections?.length) fileInto(savedStore, answer.corrections, new Date().toISOString());
          onAnswer(answer.text);
          return toAnswer(answer, turn.text, Boolean(reply?.guestDone));
        }
      }
      // A private conversation has no "silence": the reader asked her.
      const kind = result.status === "error" ? result.kind : "failed";
      // The day's free questions are used up: the way on is a pass, on the
      // same screen (fleet AGENTS.md, "No dead ends"), and Retry cannot help
      // before tomorrow. chatkit draws the link beside the failure.
      // A guest's answers are used up: the way on is a free account, which
      // keeps this conversation (`signUpToKeep`).
      throw new ChatTurnError(
        failureSentence(kind, t, result.status === "error" ? result.retryAt : undefined),
        kind === "limit"
          ? { kind, action: { label: t.getPass, href: href(locale, "plans") }, retry: false }
          : kind === "guest"
            ? { kind, action: { label: t.guest.signUp, href: signUpToKeep(locale) }, retry: false }
            : kind === "paused" || kind === "plan"
              ? { kind, retry: false }
              : { kind },
      );
    },
    [byok, locale, signedIn, onAnswer, t, converse],
  );
}
