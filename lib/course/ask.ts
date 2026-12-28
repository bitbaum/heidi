import { BACK_PARAM } from "../domain/practice/sitting.ts";
import { isLocale } from "../i18n/locales.ts";

/**
 * WHERE «WHICH LANGUAGE DO YOU WANT TO LEARN?» MAY OPEN (A06).
 *
 * The question is asked once per device (`CourseAsk`), and on the first
 * page where it helps: a page where the learner is about to learn something.
 * It opened on every page at first, and on /sign-up it covered «Create an
 * account», so nobody could sign up until they closed it (overnight QA,
 * 2026-12-16). A door into the product (sign-in, sign-up, a password reset),
 * a legal page, the public home, a phrase someone shared, the pages for
 * organisations: none of them is the moment to ask what to learn.
 *
 * So this is a list of where it MAY open, not of where it may not: a page
 * added tomorrow never asks until someone decides it should. The home page
 * asks only signed in, where it is the learner's own page; signed out it is
 * the public home.
 */
export const LEARNING_SEGMENTS: ReadonlySet<string> = new Set([
  "practice",
  "chat",
  "lessons",
  "situations",
  "grammar",
  "vocabulary",
  "reading",
  "listen",
  "speaking",
  "warmup",
  "check",
  "prepare",
  "progress",
]);

/** The first path segment below the locale: `""` for the home page. */
export function segmentOf(pathname: string): string {
  const parts = pathname.split("/").filter(Boolean);
  const below = parts.length > 0 && isLocale(parts[0]) ? parts.slice(1) : parts;
  return below[0] ?? "";
}

/**
 * Whether the course question may open on this page. Not over an exercise
 * opened from a page for organisations (`?back=`): somebody deciding for a
 * team tries the one situation they were shown, and is not here to learn.
 */
export function courseAskAllowed(pathname: string, signedIn: boolean, search = ""): boolean {
  if (segmentOf(new URLSearchParams(search).get(BACK_PARAM) ?? "") === "organisations") return false;
  const segment = segmentOf(pathname);
  return segment === "" ? signedIn : LEARNING_SEGMENTS.has(segment);
}
