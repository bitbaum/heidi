/**
 * The footer line «Explanations in English», in the language the LAST ANSWER
 * was explained in (`Answer.explainedIn`), not the interface's. A learner on
 * /en who asks in German gets German; the line must say so.
 *
 * One string per site language, written in that language. Another language the
 * learner wrote in (Spanish...) is named in itself. A test keeps these equal to
 * each dictionary's own `chat.explanationsIn`.
 */
export const EXPLAINED_IN: Record<string, string> = {
  de: "Erklärungen auf Deutsch",
  gsw: "Erklärige uf Züridütsch",
  fr: "Explications en français",
  it: "Spiegazioni in italiano",
  en: "Explanations in English",
  ru: "Объяснения на русском",
};

/** The footer for an answer explained in `code`; `fallback` (the interface's) when nothing is known. */
export function explainedInLabel(code: string | null | undefined, fallback: string): string {
  if (!code) return fallback;
  const known = EXPLAINED_IN[code];
  if (known) return known;
  try {
    const own = new Intl.DisplayNames([code], { type: "language" }).of(code);
    return own && own !== code ? own.charAt(0).toUpperCase() + own.slice(1) : fallback;
  } catch {
    return fallback;
  }
}
