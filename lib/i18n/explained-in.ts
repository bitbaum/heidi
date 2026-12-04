import { getDictionary } from "./index.ts";
import { LOCALES, type Locale } from "./locales.ts";

/**
 * The footer line «Explanations in English», in the language the LAST ANSWER
 * was explained in (`Answer.explainedIn`), not the interface's. A learner on
 * /en who asks in German gets German; the line must say so.
 *
 * The wording is each site dictionary's own `chat.explanationsIn`, read from
 * the dictionary, never written here a second time. Another language the
 * learner wrote in (Spanish...) is named in itself.
 */
function isSiteLanguage(code: string): code is Locale {
  return (LOCALES as readonly string[]).includes(code);
}

/** The footer for an answer explained in `code`; `fallback` (the interface's) when nothing is known. */
export function explainedInLabel(code: string | null | undefined, fallback: string): string {
  if (!code) return fallback;
  if (isSiteLanguage(code)) return getDictionary(code).chat.explanationsIn;
  try {
    const own = new Intl.DisplayNames([code], { type: "language" }).of(code);
    return own && own !== code ? own.charAt(0).toUpperCase() + own.slice(1) : fallback;
  } catch {
    return fallback;
  }
}
