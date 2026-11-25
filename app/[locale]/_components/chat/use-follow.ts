import { useMemo } from "react";
import { useStickToBottom } from "@bitbaum/chatkit/react";

/**
 * Follow a conversation down as it grows, and stop when the reader scrolls up.
 *
 * Three screens each had the same effect: on every change of the messages,
 * `scrollIntoView` on a marker at the end. It followed, and it also pulled a
 * reader back down from an older answer every time a token arrived, on any
 * of the three. chatkit's `useStickToBottom` is the package's answer to
 * exactly that (it knows whether the thread, a panel or the page owns the
 * scroll, and pauses on a wheel, a touch or a key going up), so this is that
 * hook, with the one thing the three callers share: what counts as the reader
 * having spoken.
 *
 * `scrollRef` goes on the element that holds the transcript, `endRef` on the
 * marker after the last message (`Transcript` places it).
 */
export function useFollow(messages: ReadonlyArray<{ authorId: string }>, me: string) {
  // The reader's own turns: a new one is permission to go back to the end.
  const mine = useMemo(() => messages.filter((m) => m.authorId === me).length, [messages, me]);
  const { scrollRef, endRef } = useStickToBottom([messages], mine);
  return { scrollRef, endRef };
}
