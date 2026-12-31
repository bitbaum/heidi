import type { Dictionary } from "./dictionaries/de.ts";

/**
 * THE WORDS THE BROWSER NEEDS ON EVERY PAGE: the header, its menu, the chat.
 *
 * They were handed the whole dictionary. A Client Component's props travel
 * with the page, so every page carried every sentence of the site: 350 KB of
 * the 480 a nearly empty page weighed (measured live, 2026-12-31), on every
 * phone, privacy policy included. The server picks these out instead.
 *
 * A component that needs another word adds it here, and the type says so
 * before anybody opens the page. `chrome-words.test.ts` holds the size, and
 * that no Client Component asks for the whole dictionary again.
 */
export type Titles = Readonly<Record<string, { title: string } | undefined>>;

/** What a round of practice is called (`practice/scope-name.ts`). */
export type ScopeWords = {
  grammar: { topics: Titles };
  situations: { scenes: Titles; domains: Titles };
  vocabulary: Pick<Dictionary["vocabulary"], "groups" | "wordsScope">;
  progressBy: Pick<Dictionary["progressBy"], "skills">;
  practice: { builder: { kinds: Pick<Dictionary["practice"]["builder"]["kinds"], "weak"> } };
};

export type ChromeWords = Pick<Dictionary, "nav" | "shell" | "footer" | "chat" | "model" | "voice" | "focus"> & {
  settings: Pick<Dictionary["settings"], "course" | "theme">;
  learningPath: Pick<Dictionary["learningPath"], "made">;
  dialect: Pick<Dictionary["dialect"], "areasTitle" | "taught">;
  practice: Pick<Dictionary["practice"], "roundWhy">;
} & ScopeWords;

const titles = (entries: Titles): Titles => Object.fromEntries(Object.entries(entries).flatMap(([id, entry]) => (entry ? [[id, { title: entry.title }]] : [])));

/** One object per dictionary, so the layout and the page send it once between them. */
const made = new WeakMap<Dictionary, ChromeWords>();

export function chromeWords(dict: Dictionary): ChromeWords {
  const known = made.get(dict);
  if (known) return known;
  const { nav, shell, footer, chat, model, voice, focus, settings, learningPath, dialect, practice, grammar, situations, vocabulary, progressBy } = dict;
  const words: ChromeWords = {
    nav,
    shell,
    footer,
    chat,
    model,
    voice,
    focus,
    settings: { course: settings.course, theme: settings.theme },
    learningPath: { made: learningPath.made },
    dialect: { areasTitle: dialect.areasTitle, taught: dialect.taught },
    practice: { roundWhy: practice.roundWhy, builder: { kinds: { weak: practice.builder.kinds.weak } } },
    grammar: { topics: titles(grammar.topics) },
    situations: { scenes: titles(situations.scenes), domains: titles(situations.domains) },
    vocabulary: { groups: vocabulary.groups, wordsScope: vocabulary.wordsScope },
    progressBy: { skills: progressBy.skills },
  };
  made.set(dict, words);
  return words;
}
