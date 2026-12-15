import type { DisplayPhrase, DisplayScene } from "../../situations/display.ts";
import { tokensOf } from "../../text/words.ts";

/**
 * The sentence a word is shown in, on the word list and the word's own page.
 *
 * The pack's own example when it has one; otherwise the shortest scene line of
 * two words or more — short because the word has to be findable in it, two
 * words because a bare «Merci.» shows nothing a gloss does not.
 *
 * Pure and outside `app/`, so the test that holds every word page to two
 * languages reads the same line the page prints.
 */
export function exampleLineOf(
  word: { example?: { target: string; bridge: string } },
  said: readonly { scene: DisplayScene; phrase: DisplayPhrase }[],
): { target: string; bridge: string; sceneId?: string } | undefined {
  if (word.example) return { target: word.example.target, bridge: word.example.bridge };
  const line = said
    .filter(({ phrase }) => tokensOf(phrase.target).length >= 2)
    .sort((a, b) => a.phrase.target.length - b.phrase.target.length)[0];
  return line ? { target: line.phrase.target, bridge: line.phrase.bridge, sceneId: line.scene.id } : undefined;
}
