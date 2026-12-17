import type { Allowance } from "../domain/chat/allowance.ts";
import type { Dictionary } from "./index.ts";
import { fill } from "./fill.ts";
import { LOCALE_TAGS, type Locale } from "./locales.ts";
import { plural } from "./plural.ts";

/**
 * The account's chat allowance in words (`chatAllowance`): the line after
 * «no account needed», the first gain on the sign-up page, and the welcome
 * card's first item. The numbers are formatted for the locale; the guest's
 * count picks its plural (Russian «2 раза», «5 раз»).
 */
export function allowanceWords(t: Pick<Dictionary["auth"], "guestLimit" | "gainsAnswers" | "welcome">, locale: Locale, allowance: Allowance) {
  const number = new Intl.NumberFormat(LOCALE_TAGS[locale]);
  const values = { daily: number.format(allowance.daily), guest: number.format(allowance.guest) };
  return {
    limit: plural(t.guestLimit, allowance.guest, locale, values),
    gain: fill(t.gainsAnswers, values),
    answers: fill(t.welcome.answers, values),
  };
}

/** A sentence that says what needs no account, with what the chat gives without one after it. */
export function withGuestLimit(sentence: string, t: Dictionary["auth"], locale: Locale, allowance: Allowance | null): string {
  return allowance ? `${sentence} ${allowanceWords(t, locale, allowance).limit}` : sentence;
}
