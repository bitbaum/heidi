"use client";

import type { Answer } from "@/lib/domain/chat/types";
import type { Dictionary } from "@/lib/i18n";
import { Copy } from "./copy-button";

/** A finished message for somebody to send: the whole of `text`, and nothing else in it (`everydayPrompt`). */
export function isReadyDraft(answer: Answer): boolean {
  return answer.task === "draft" || answer.task === "reply";
}

/**
 * The button under a finished message, then what is said about it.
 *
 * A draft used to look like any other answer, with its Copy among the small
 * icons at the end, and was taken away by selecting it by hand (2027-01-02).
 * The frame around the message is drawn by globals.css (`data-ready-draft`),
 * because in the full chat the message itself is chatkit's to draw.
 */
export function ReadyDraft({ answer, t }: { answer: Answer; t: Dictionary["chat"] }) {
  return (
    <div data-ready-draft>
      <Copy text={answer.text} t={t} primary />
      {answer.note && <p className="mb-0 mt-4 text-base leading-relaxed text-fg-primary">{answer.note}</p>}
    </div>
  );
}
