import { afterSignIn } from "../../../../lib/domain/preferences/language.ts";
import type { Locale } from "../../../../lib/i18n/locales.ts";
import { href } from "../../../../lib/i18n/routes.ts";

/**
 * Where "keep this conversation" goes: the sign-up page, then back to the
 * chat with `keep=1`, which saves the browser conversation to the new
 * account on arrival (`workspace.tsx`, `useAdoptOffer`). Through the
 * saved-language route like every other sign-in return (`afterSignIn`).
 */
export function signUpToKeep(locale: Locale): string {
  return `${href(locale, "sign-up")}?next=${encodeURIComponent(afterSignIn(`${href(locale, "chat")}?keep=1`))}`;
}

/** The same, for somebody who already has an account. */
export function signInToKeep(locale: Locale): string {
  return `${href(locale, "sign-in")}?next=${encodeURIComponent(afterSignIn(`${href(locale, "chat")}?keep=1`))}`;
}
