import { LOCALES, type Locale } from "./locales.ts";

/**
 * The footer line «Explanations in English», in the language the LAST ANSWER
 * was explained in (`Answer.explainedIn`), not the interface's. A learner on
 * /en who asks in German gets German; the line must say so.
 *
 * The wording is each site dictionary's own `chat.explanationsIn`, read from
 * the dictionaries on the server (`explained-in-labels.ts`) and handed in as
 * `labels`, never written here a second time. This file imports no dictionary:
 * it runs in the chat's client bundle, and importing `./index.ts` here shipped
 * all seven dictionaries (2 MB) to every phone that opened the chat.
 * Another language the learner wrote in (Spanish...) is named in itself.
 */
export type ExplanationsInLabels = Readonly<Record<Locale, string>>;

function isSiteLanguage(code: string): code is Locale {
  return (LOCALES as readonly string[]).includes(code);
}

/** The footer for an answer explained in `code`; `fallback` (the interface's) when nothing is known. */
export function explainedInLabel(code: string | null | undefined, fallback: string, labels: ExplanationsInLabels): string {
  if (!code) return fallback;
  if (isSiteLanguage(code)) return labels[code] ?? fallback;
  try {
    const own = new Intl.DisplayNames([code], { type: "language" }).of(code);
    return own && own !== code ? own.charAt(0).toUpperCase() + own.slice(1) : fallback;
  } catch {
    return fallback;
  }
}
