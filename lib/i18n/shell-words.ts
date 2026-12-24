import type { Dictionary } from "./dictionaries/de.ts";

/**
 * The few words the locale segment's own error, loading and not-found screens
 * say, in the reader's language.
 *
 * Those screens cannot read the dictionary themselves: `error.tsx` is a
 * Client Component handed nothing but the error, and `not-found.tsx` is
 * handed nothing at all — no params, so no locale. The layout, which has the
 * reader's dictionary, builds these strings and provides them (see
 * `app/[locale]/_components/shell/shell-words.tsx`).
 *
 * The not-found screen used to read `getDictionary(DEFAULT_LOCALE)` instead,
 * so `/en/typo` said «Diese Seite gibt es nicht» under an English header.
 */
export type ShellWords = {
  failedTitle: string;
  failedBody: string;
  retry: string;
  backHome: string;
  loading: string;
  notFoundTitle: string;
  notFoundBody: string;
  /** The 404 to somebody signed out: some pages exist only for their owner. */
  notFoundYours: string;
  signIn: string;
  signedInAs: string;
};

export function shellWords(dict: Dictionary): ShellWords {
  const { failedTitle, failedBody, retry, backHome, loading, notFoundTitle, notFoundBody, notFoundYours } = dict.errors;
  const { signIn, signedInAs } = dict.auth;
  return { failedTitle, failedBody, retry, backHome, loading, notFoundTitle, notFoundBody, notFoundYours, signIn, signedInAs };
}
