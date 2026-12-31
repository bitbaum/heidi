import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import type { CourseData } from "@/lib/course/data";
import { href } from "@/lib/i18n/routes";
import { linesSayingWord } from "@/lib/situations/display";
import { rankWords } from "@/lib/domain/vocabulary/rank";
import { exampleLineOf } from "@/lib/domain/vocabulary/example";
import type { SceneLink, VocabRow } from "../_components/vocabulary/vocabulary-browser";

/**
 * Every word of the course as the list and the word pages show it, ranked.
 * Server only: the joins need the situation packs and the practice pool.
 */
export function vocabRows(locale: Locale, dict: Dictionary, data: CourseData): VocabRow[] {
  const { display: DISPLAY } = data;
  /**
   * The joins, resolved HERE rather than in the browser: they need the
   * situation packs and the practice pool, and shipping either to the client
   * to print a sentence and a count per word would send the whole corpus.
   */
  const lines = new Map(DISPLAY.vocabulary.map((word) => [word.target, linesSayingWord(word.target, data.scenes)]));
  const practisable = new Set(data.bank.items.flatMap((item) => (item.source.kind === "word" ? [item.source.word] : [])));
  // The word's own level is its easiest question's (`practice/levels.ts`).
  const levels = new Map<string, 1 | 2 | 3>();
  for (const { source } of data.bank.items) {
    if (source.kind !== "word" || !source.level) continue;
    levels.set(source.word, Math.min(levels.get(source.word) ?? 3, source.level) as 1 | 2 | 3);
  }
  const sceneTitle = (id: string) => dict.situations.scenes[id as keyof typeof dict.situations.scenes]?.title;

  const ranked = rankWords(DISPLAY.vocabulary, {
    heard: (target) => lines.get(target)?.length ?? 0,
    by: DISPLAY.yardstick,
    groupOrder: DISPLAY.vocabularyGroups,
  });

  const rows: VocabRow[] = ranked.map(({ word, heard, guessable }) => {
    const said = lines.get(word.target) ?? [];
    const scenes: SceneLink[] = [];
    for (const { scene } of said) {
      const title = sceneTitle(scene.id);
      if (title && !scenes.some((s) => s.id === scene.id)) {
        scenes.push({ id: scene.id, title, href: `${href(locale, "situations")}/${scene.id}` });
      }
    }
    /** A sentence for every word that is said anywhere (`exampleLineOf`). */
    const line = exampleLineOf(word, said);
    const lineScene = line?.sceneId ? scenes.find((s) => s.id === line.sceneId) : undefined;
    const example = line ? { target: line.target, bridge: line.bridge, ...(lineScene ? { scene: lineScene } : {}) } : undefined;

    return {
      target: word.target,
      bridge: word.bridge,
      group: word.group,
      ...(word.article ? { article: word.article } : {}),
      ...(word.mistakenFor ? { mistakenFor: word.mistakenFor } : {}),
      ...(word.register ? { register: word.register } : {}),
      ...(word.wordClass ? { wordClass: word.wordClass } : {}),
      ...(word.forms ? { forms: word.forms } : {}),
      ...(example ? { example } : {}),
      heard,
      scenes,
      guessable,
      practisable: practisable.has(word.target),
      ...(levels.has(word.target) ? { level: levels.get(word.target)! } : {}),
    };
  });
  return rows;
}
