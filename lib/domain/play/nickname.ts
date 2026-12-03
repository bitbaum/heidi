/**
 * The name a player types before a challenge or a live round.
 *
 * FREE TEXT FROM A STRANGER, and it is shown on other people's phones. So it
 * is trimmed, its runs of white space are one space, control and invisible
 * formatting characters are gone (a right-to-left override would turn a board
 * around), and it is cut to `NICKNAME_MAX` characters, counted as a reader
 * counts them rather than in UTF-16 units, so an emoji is not cut in half.
 * It is rendered as text everywhere, never as HTML: React escapes it, and no
 * page here passes it to `dangerouslySetInnerHTML`.
 */
export const NICKNAME_MAX = 24;

/** C0/C1 controls, and the zero-width and bidirectional formatting characters. */
// eslint-disable-next-line no-control-regex
const INVISIBLE = /[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯﻿]/g;

/** The nickname to store, or null when nothing is left of it. */
export function cleanNickname(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const text = raw.replace(INVISIBLE, "").replace(/\s+/g, " ").trim();
  if (!text) return null;
  const chars = Array.from(text);
  return (chars.length > NICKNAME_MAX ? chars.slice(0, NICKNAME_MAX).join("").trimEnd() : text) || null;
}
