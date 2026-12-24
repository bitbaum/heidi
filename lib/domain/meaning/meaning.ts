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

import { READ_IN } from "../../i18n/locales.ts";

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

/**
 * THE SAME RULE FOR A LINE THAT CAN GO WITHOUT A MEANING: an example
 * sentence, a verb form beside its person, a quoted line under an answer.
 *
 * `shownMeaning` never returns nothing, which is right for a word (a word with
 * no meaning teaches nothing) and wrong for these. On a page with glosses
 * (`language` not null), at «none», a line with no gloss — or one whose
 * glossary is still loading — fell back to Standard German: «S Tram fahrt hüt
 * nöd.» Das Tram fährt heute nicht. on `/en`, a third language beside the
 * reader's own (QA on 9f8de40). Here it is the gloss or nothing; the Zurich
 * line above it stands alone. German comes back with the reader's own switch
 * («some», «good») and on a page with no glosses, where German IS the
 * reader's language.
 */
export function shownLine(meaning: Meaning, level: BridgeLevel, language: string | null): ShownMeaning | null {
  if (language !== null && level === "none" && !meaning.gloss?.trim()) return null;
  return shownMeaning(meaning, level);
}

/**
 * Whether an aid written in Standard German for Standard German readers (the
 * false friend «Not: Fussbodenbelag») belongs on the screen: only where German
 * is — a page with no glosses, or a reader who switched it on. A reader with
 * no German holds none of the assumptions it corrects.
 */
export function bridgeOnScreen(level: BridgeLevel, language: string | null): boolean {
  return language === null || level !== "none";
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
 * THE ONE LANGUAGE A LEARNER READS MEANINGS IN: the language of the page.
 *
 * WHY NOT THE PROFILE'S CHOICE (DHE-21, 2026-12-05). A drill showed an
 * English page, answers in Standard German, meanings in Russian and a French
 * «Like vélo» line: four languages, because four independent settings each
 * had a say — the route (the page's own words), «how good is your German»
 * (whose default was «good», so German was shown to everyone), the profile's
 * «explain in» language (Russian, chosen once) and the languages the learner
 * knows. A page cannot have its buttons in one language and its meanings in
 * another without becoming a third, so the glosses follow the page: the
 * chrome and the meanings are in the same language by construction, and a
 * learner who wants another language opens the site in it.
 *
 * Null where the course has no glosses in the page's language: the reader
 * gets the bridge form itself. `available` is the course's (`glossLocales`),
 * and `closest` the language a page's readers write (`READ_IN`): a Swiss
 * German page of a course bridged through English shows German meanings, not
 * English ones. Nothing here names a language.
 */
export function learnerLanguage(page: string, available: readonly string[], closest: Readonly<Record<string, string>> = READ_IN): string | null {
  if (available.includes(page)) return page;
  const near = closest[page];
  return near !== undefined && available.includes(near) ? near : null;
}

/**
 * The level in force: what the learner answered, else what the page implies.
 *
 * A reader of German, Swiss German or Romansh has no gloss (`learnerLanguage`
 * is null) and the bridge form is the meaning. A reader of a page that HAS
 * glosses has not said they read German until they say so, so Standard German
 * is not shown: their own language is. «Good» or «some» is the explicit
 * setting that puts German on the screen (it is the «Show Standard German»
 * switch in the warm-up and the answer to the question in the profile).
 */
export function effectiveBridgeLevel(stored: BridgeLevel | null | undefined, language: string | null): BridgeLevel {
  if (stored) return stored;
  return language === null ? DEFAULT_BRIDGE_LEVEL : "none";
}

/**
 * The level a screen shows, from both stored answers and the page's gloss
 * language. Where the page has no glosses (`language` null) the stored level
 * rules, as before. On a page WITH glosses only the explicit «Show Standard
 * German» switch (`german`) puts German beside the reader's language: a stored
 * level was once written as «some» by choosing a gloss language and says
 * nothing about it. Every surface that prints Standard German asks this:
 * drills, the word list and the chat's gloss cards.
 */
export function shownBridgeLevel(
  stored: BridgeLevel | null | undefined,
  german: boolean | null | undefined,
  language: string | null,
): BridgeLevel {
  if (language === null) return effectiveBridgeLevel(stored, null);
  if (german !== true) return "none";
  return stored === "good" ? "good" : "some";
}

/**
 * THE ONE LANGUAGE OF A DRILL: the profile's, else the page's.
 *
 * A learner who said they read their meanings in Russian and opened
 * `/en/practice/session` got English buttons and Russian glosses: two
 * languages around the Zurich German, for no reason they chose. The drill
 * follows the profile: when the profile's language is one the course has
 * glosses in (`available`) and is not the page's, the drill is shown on that
 * language's route, so the buttons, the help and the meanings come from ONE
 * dictionary. Nothing is translated on the fly: the route IS the language.
 * Null when the page already is it, or the profile names none the course can
 * serve.
 */
export function drillRedirect(page: string, chosen: string | null | undefined, available: readonly string[]): string | null {
  return chosen && chosen !== page && available.includes(chosen) ? chosen : null;
}
