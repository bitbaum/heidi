"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import { useParams } from "next/navigation";
import { createCourseStore } from "@/lib/browser/course-store";
import { useBrowserStore } from "@/lib/browser/store";
import { currentCourse } from "@/lib/course/current";
import { useCourse } from "../course/course-provider";
import {
  decodeBridgeLevel,
  learnerLanguage,
  meaningOf,
  meaningText,
  shownBridgeLevel,
  shownLine,
  shownMeaning,
  type BridgeLevel,
  type Glossary,
  type ShownMeaning,
} from "@/lib/domain/meaning/meaning";
import { glossaryOf } from "@/lib/variety/gloss";
import { glossLocales, loadGlosses } from "@/lib/variety/packs/glosses";

/**
 * The learner's answer to "how good is your German?", and the glosses it may
 * call for — the wiring around `lib/domain/meaning/meaning.ts`, which holds
 * the rule.
 *
 * THE GLOSSES ARE FETCHED ONLY WHEN THEY WILL BE SHOWN: the language the
 * learner has meanings in (their choice, else the page's) has a set AND the learner has said their German is less than
 * good. Until both are true nothing is downloaded and every meaning renders
 * as the bridge form, exactly as it did before glosses existed.
 */
export const bridgeLevelStore = createCourseStore("bridge", decodeBridgeLevel);

/**
 * Whether Standard German is shown beside the reader's own language, on a page
 * that has glosses. Off until the reader turns it on (DHE-21: the drill showed
 * «Fahrrad · велосипед» to a reader who never asked for German).
 */
export const germanBridgeStore = createCourseStore("germanBridge", (raw: string) => {
  try {
    const value: unknown = JSON.parse(raw);
    return typeof value === "boolean" ? value : null;
  } catch {
    return null;
  }
});

/**
 * The sets fetched so far, by language. More than one may be in use at once:
 * the language meanings are shown in, and a side language (`use-side.ts`).
 */
const loaded = new Map<string, Glossary>();
const loading = new Set<string>();
/** Asked for and not to be had (offline, a failed chunk): the bridge form is shown rather than nothing. */
const failed = new Set<string>();
const listeners = new Set<() => void>();

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => void listeners.delete(onChange);
}

function ensureGlossary(locale: string): void {
  if (loaded.has(locale) || loading.has(locale)) return;
  loading.add(locale);
  void loadGlosses(currentCourse().id, locale)
    .then((set) => {
      if (set) loaded.set(locale, glossaryOf(set));
      else failed.add(locale);
    })
    // Offline or a failed chunk: meanings stay in the bridge language.
    .catch(() => void failed.add(locale))
    .finally(() => {
      loading.delete(locale);
      for (const l of listeners) l();
    });
}

/**
 * One language's glosses, fetched when asked for and not before. Null while
 * they load, where the course has none, and for `null` (nothing wanted).
 */
export function useGlossary(locale: string | null): Glossary | null {
  useEffect(() => {
    if (locale) ensureGlossary(locale);
  }, [locale]);
  return useSyncExternalStore(
    subscribe,
    () => (locale ? (loaded.get(locale) ?? null) : null),
    NOTHING,
  );
}

const NOTHING = () => null;

/** The glosses that came with the page (`GlossSeed`), used from the first paint until the whole set is here. */
export const SeedContext = createContext<Glossary | null>(null);

/**
 * Whether the reader's language is still on its way. A meaning is then held
 * back rather than printed in the bridge language: on a slow line a German
 * reader of the French course read the first lines of a run in English
 * (seen 2026-12-24), and an answer in the wrong language is a wrong question.
 */
function useGlossaryPending(locale: string | null): boolean {
  return useSyncExternalStore(
    subscribe,
    () => locale !== null && !loaded.has(locale) && !failed.has(locale),
    () => locale !== null,
  );
}

/** The interface language of the page, from its route. */
function useLocale(): string {
  const { locale } = useParams<{ locale?: string }>();
  return locale ?? "";
}

/**
 * The language a gloss is shown in: the page's, and null where the course has
 * no glosses in it (`learnerLanguage`). The profile's «explain in» choice no
 * longer overrides it: it put a second language on a page whose buttons were
 * in the first.
 */
export function useExplainLanguage(): string | null {
  return learnerLanguage(useLocale(), glossLocales(useCourse().id));
}

export function useBridgeLevel(): {
  level: BridgeLevel;
  /** Whether the learner has answered at all; false on the server and before hydration. */
  answered: boolean;
  /** Whether there is a language to gloss in (the chosen one or the page's), so the question is worth asking. */
  offered: boolean;
  /**
   * Whether to ASK how good that language is. Only a course entered from a
   * related language (`Course.entry`) rests on it; a course from zero shows
   * the reader's own language, and «How good is your German?» would be a
   * question about nothing.
   */
  asked: boolean;
  set: (level: BridgeLevel) => void;
} {
  const stored = useBrowserStore(bridgeLevelStore);
  const german = useBrowserStore(germanBridgeStore);
  const language = useExplainLanguage();
  const course = useCourse();
  const set = useCallback((level: BridgeLevel) => setBridgeLevel(level), []);
  return {
    level: shownBridgeLevel(stored, german, language),
    answered: stored !== null || german !== null,
    offered: language !== null,
    asked: language !== null && course.entry === "sibling",
    set,
  };
}

/** The answer to «how good is your German», and with it whether Standard German is shown beside the reader's own language. */
export function setBridgeLevel(level: BridgeLevel): void {
  bridgeLevelStore.write(level);
  germanBridgeStore.write(level !== "none");
}

/** How to show a bridge form to this learner, plus the language a gloss is in. */
export function useMeaning(): {
  show: (bridge: string) => ShownMeaning;
  /** The same rule as one string, for a meaning that is set inside a sentence. */
  text: (bridge: string) => string;
  /** For a line that can go without a meaning (`shownLine`): the gloss, or null rather than Standard German. */
  line: (bridge: string) => ShownMeaning | null;
  locale: string;
  /** The glosses are still loading (`useGlossaryPending`): draw no meaning yet. */
  pending: boolean;
} {
  const page = useLocale();
  const language = useExplainLanguage();
  // The language the gloss is IN, for its `lang`: not the page's when the learner chose another.
  const locale = language ?? page;
  const { level } = useBridgeLevel();
  const wanted = language !== null && level !== "good";

  const seed = useContext(SeedContext);
  const whole = useGlossary(wanted ? locale : null);
  const glossary = whole ?? (wanted ? seed : null);
  const pending = useGlossaryPending(wanted ? locale : null) && !seed;
  const show = useCallback((bridge: string) => shownMeaning(meaningOf(bridge, glossary), level), [glossary, level]);
  const text = useCallback((bridge: string) => meaningText(meaningOf(bridge, glossary), level), [glossary, level]);
  const line = useCallback((bridge: string) => shownLine(meaningOf(bridge, glossary), level, language), [glossary, level, language]);
  return { show, text, line, locale, pending };
}
