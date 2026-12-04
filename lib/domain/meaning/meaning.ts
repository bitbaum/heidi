/**
 * What a word or a sentence MEANS, and in which language to say so.
 *
 * Every meaning in this product was one string in the bridge language: the
 * course explains Zurich German in German. That is right for the learner it
 * was built for and useless to one who reads the site in English and has no
 * German to lean on. So a meaning is a small structure: the bridge form,
 * which always exists, and a gloss in the reader's interface language, where
 * somebody has written one.
 *
 * WHICH OF THE TWO IS SHOWN is one rule, here, and every exercise, the word
 * list and the scene pages go through it:
 *
 *   knows the bridge well   the bridge form only. This is the default, and
 *                           exactly what was shown before glosses existed.
 *   knows some              the bridge form AND the gloss.
 *   knows none              the gloss only.
 *
 * Where there is no gloss, the bridge form is shown whatever the answer was:
 * a meaning is never empty.
 *
 * Pure. Nothing here names a language; the question "how good is your
 * German?" is the dictionaries', and which bridge it asks about is the
 * course's.
 */

/** How well the learner knows the course's bridge language, by their own account. */
export type BridgeLevel = "good" | "some" | "none";

export const BRIDGE_LEVELS: readonly BridgeLevel[] = ["good", "some", "none"];

/** Until somebody says otherwise, the learner the course was built for. */
export const DEFAULT_BRIDGE_LEVEL: BridgeLevel = "good";

/** For the browser store: the stored JSON string, or null when it is not a level. */
export function decodeBridgeLevel(raw: string): BridgeLevel | null {
  try {
    const value: unknown = JSON.parse(raw);
    return BRIDGE_LEVELS.includes(value as BridgeLevel) ? (value as BridgeLevel) : null;
  } catch {
    return null;
  }
}

export type Meaning = {
  /** The meaning in the bridge language. Always present. */
  bridge: string;
  /** The same meaning in the reader's interface language, where one exists. */
  gloss?: string;
};

/** Bridge form to gloss, for one interface language. */
export type Glossary = Readonly<Record<string, string>>;

/** The meaning behind a bridge form, with its gloss when the glossary has one. */
export function meaningOf(bridge: string, glossary: Glossary | null | undefined): Meaning {
  const gloss = glossary && Object.hasOwn(glossary, bridge) ? glossary[bridge]!.trim() : "";
  return gloss ? { bridge, gloss } : { bridge };
}

/** What to print: the bridge form, the gloss, or both. Never neither. */
export type ShownMeaning =
  | { bridge: string; gloss?: undefined }
  | { bridge: string; gloss: string }
  | { bridge?: undefined; gloss: string };

/** THE RULE. See the head of this file. */
export function shownMeaning(meaning: Meaning, level: BridgeLevel): ShownMeaning {
  const gloss = meaning.gloss?.trim();
  if (level === "good" || !gloss) return { bridge: meaning.bridge };
  return level === "some" ? { bridge: meaning.bridge, gloss } : { gloss };
}

/** The same rule as one line of text, for places that can only hold a string. */
export function meaningText(meaning: Meaning, level: BridgeLevel): string {
  return shownText(shownMeaning(meaning, level));
}

/** What the rule decided, as one line: for a sentence that quotes a meaning inside itself. */
export function shownText(shown: ShownMeaning): string {
  if (shown.bridge === undefined) return shown.gloss;
  return shown.gloss === undefined ? shown.bridge : `${shown.bridge} · ${shown.gloss}`;
}

/**
 * THE LANGUAGE A GLOSS IS SHOWN IN, which is not always the page's.
 *
 * It was the interface language and nothing else, so somebody who reads the
 * site in Swiss German to practise it had no way to have a meaning in
 * Russian: that interface has no glosses, and they were given German. The
 * learner may now choose it (a row of the profile). What they chose wins
 * where the course has glosses in it; otherwise the page's language where it
 * has them; otherwise there is no gloss language and every meaning is the
 * bridge form, as before.
 *
 * `available` is the course's (`glossLocales`): nothing here names a language.
 */
export function explainIn(chosen: string | null | undefined, page: string, available: readonly string[]): string | null {
  if (chosen && available.includes(chosen)) return chosen;
  return available.includes(page) ? page : null;
}
