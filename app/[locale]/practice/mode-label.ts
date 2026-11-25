import type { Dictionary } from "@/lib/i18n";
import type { Mode } from "@/lib/domain/practice/mode";

/**
 * Every mode's name and one-line note, once. The chooser prints both and the
 * session screen's chip prints the name; two tables would be two places to
 * forget a mode, and `Record<Mode, …>` makes forgetting one a type error.
 */
export function modeLabels(t: Dictionary["practice"]): Record<Mode, { label: string; note: string }> {
  return {
    mixed: { label: t.modeMixed, note: t.modeMixedNote },
    understand: { label: t.modeUnderstand, note: t.modeUnderstandNote },
    words: { label: t.modeWords, note: t.modeWordsNote },
    grammar: { label: t.modeGrammar, note: t.modeGrammarNote },
    write: { label: t.modeWrite, note: t.modeWriteNote },
    card: { label: t.modeCard, note: t.modeCardNote },
    tap: { label: t.modeTap, note: t.modeTapNote },
  };
}
