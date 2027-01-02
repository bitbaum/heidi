"use client";

import type { Answer } from "@/lib/domain/chat/types";

/** A finished message for somebody to send: the whole of `text`, and nothing else in it (`everydayPrompt`). */
export function isReadyDraft(answer: Answer): boolean {
  return answer.task === "draft" || answer.task === "reply";
}

/**
 * What the row under an answer does (chatkit's `actionsFor`): ONE Copy, and it
 * takes what the person came for.
 *
 * There were two, a black one on the message and a small one in the row, and
 * they did not copy the same thing (the owner, 2027-01-02: «I don't understand
 * why there are two»). Where there is a line to send, Copy takes the line and
 * not the sentence that introduces it. A line the gate refused is never
 * offered as the thing to send, so there Copy takes the explanation.
 *
 * Listen: the line has its own, in the voice of its language (`Speak`), so a
 * translation offers no second one that would read the introduction.
 */
export function answerActions(answer: Answer): { copy: string; listen: boolean } {
  const line = answer.dialect && answer.dialectClean !== false ? answer.dialect : null;
  return { copy: line ?? answer.text, listen: !(answer.dialect && answer.mode === "produce") };
}

/** The answer is something to take away: its Copy is drawn as the button it is (`data-take` in globals.css). */
export function isForTaking(answer: Answer): boolean {
  return isReadyDraft(answer) || (answer.mode === "produce" && Boolean(answer.dialect) && answer.dialectClean !== false);
}
