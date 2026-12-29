import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import type { ExerciseWords } from "./words";

/**
 * The slices of the dictionary a sitting ships to the browser, picked on the
 * server. One place, so the practice sitting, the test and the warm-up cannot
 * disagree about which words an exercise may read.
 */
export function exerciseWords(dict: Dictionary, locale: Locale): ExerciseWords {
  return {
    t: dict.practice,
    grammarT: dict.grammar,
    situationsT: dict.situations,
    vocabularyT: dict.vocabulary,
    learnT: dict.chat.learn,
    notRightT: dict.notRight,
    voiceT: dict.voice,
    disputeT: dict.play.loop,
    micT: dict.chat,
    locale,
  };
}
