import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { DISPLAY } from "@/lib/variety/display";
import { href } from "@/lib/i18n/routes";
import { linesSayingWord } from "@/lib/situations/display";
import { PACK_ITEMS } from "@/lib/domain/practice/published";
import { rankWords } from "@/lib/domain/vocabulary/rank";
import type { SceneLink, VocabRow } from "../_components/vocabulary/vocabulary-browser";

/**
 * Every word of the course as the list and the word pages show it, ranked.
 * Server only: the joins need the situation packs and the practice pool.
 */
export function vocabRows(locale: Locale, dict: Dictionary): VocabRow[] {
  /**
   * The joins, resolved HERE rather than in the browser: they need the
   * situation packs and the practice pool, and shipping either to the client
   * to print a sentence and a count per word would send the whole corpus.
   */
  const lines = new Map(DISPLAY.vocabulary.map((word) => [word.target, linesSayingWord(word.target)]));
  const practisable = new Set(PACK_ITEMS.flatMap((item) => (item.source.kind === "word" ? [item.source.word] : [])));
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
    /**
     * A sentence for every word that is said anywhere. The pack's own example
     * when it has one; otherwise the shortest scene line of two words or more
     * — short because the word has to be findable in it, two words because a
     * bare «Merci.» shows nothing a gloss does not.
     */
    const line = said
      .filter(({ phrase }) => phrase.target.trim().split(/\s+/).length >= 2)
      .sort((a, b) => a.phrase.target.length - b.phrase.target.length)[0];
    const lineScene = line && scenes.find((s) => s.id === line.scene.id);
    const example = word.example
      ? { target: word.example.target, bridge: word.example.bridge }
      : line
        ? { target: line.phrase.target, bridge: line.phrase.bridge, ...(lineScene ? { scene: lineScene } : {}) }
        : undefined;

    return {
      target: word.target,
      bridge: word.bridge,
      group: word.group,
      ...(word.article ? { article: word.article } : {}),
      ...(word.mistakenFor ? { mistakenFor: word.mistakenFor } : {}),
      ...(word.register ? { register: word.register } : {}),
      ...(word.forms ? { forms: word.forms } : {}),
      ...(example ? { example } : {}),
      heard,
      scenes,
      guessable,
      practisable: practisable.has(word.target),
    };
  });
  return rows;
}
