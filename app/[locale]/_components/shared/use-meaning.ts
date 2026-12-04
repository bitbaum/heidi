"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useParams } from "next/navigation";
import { createCourseStore } from "@/lib/browser/course-store";
import { useBrowserStore } from "@/lib/browser/store";
import { ACTIVE_COURSE } from "@/lib/course/registry";
import {
  DEFAULT_BRIDGE_LEVEL,
  decodeBridgeLevel,
  explainIn,
  meaningOf,
  meaningText,
  shownMeaning,
  type BridgeLevel,
  type Glossary,
  type ShownMeaning,
} from "@/lib/domain/meaning/meaning";
import { glossaryOf } from "@/lib/variety/gloss";
import { glossLocales, loadGlosses } from "@/lib/variety/packs/glosses";
import { profileStore } from "../profile/profile-store";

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
 * The sets fetched so far, by language. More than one may be in use at once:
 * the language meanings are shown in, and a side language (`use-side.ts`).
 */
const loaded = new Map<string, Glossary>();
const loading = new Set<string>();
const listeners = new Set<() => void>();

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => void listeners.delete(onChange);
}

function ensureGlossary(locale: string): void {
  if (loaded.has(locale) || loading.has(locale)) return;
  loading.add(locale);
  void loadGlosses(ACTIVE_COURSE.id, locale)
    .then((set) => {
      if (set) loaded.set(locale, glossaryOf(set));
    })
    // Offline or a failed chunk: meanings stay in the bridge language.
    .catch(() => undefined)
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

/** The interface language of the page, from its route. */
function useLocale(): string {
  const { locale } = useParams<{ locale?: string }>();
  return locale ?? "";
}

/**
 * The language a gloss is shown in for this learner: the one they chose in
 * the profile, else the page's, and null where the course has glosses in
 * neither (`explainIn`). Null on the server pass for a chosen language, since
 * the choice lives in the browser.
 */
export function useExplainLanguage(): string | null {
  const chosen = useBrowserStore(profileStore)?.explain;
  return explainIn(chosen, useLocale(), glossLocales(ACTIVE_COURSE.id));
}

export function useBridgeLevel(): {
  level: BridgeLevel;
  /** Whether the learner has answered at all; false on the server and before hydration. */
  answered: boolean;
  /** Whether there is a language to gloss in (the chosen one or the page's), so the question is worth asking. */
  offered: boolean;
  set: (level: BridgeLevel) => void;
} {
  const stored = useBrowserStore(bridgeLevelStore);
  const offered = useExplainLanguage() !== null;
  const set = useCallback((level: BridgeLevel) => bridgeLevelStore.write(level), []);
  return { level: stored ?? DEFAULT_BRIDGE_LEVEL, answered: stored !== null, offered, set };
}

/** How to show a bridge form to this learner, plus the language a gloss is in. */
export function useMeaning(): {
  show: (bridge: string) => ShownMeaning;
  /** The same rule as one string, for a meaning that is set inside a sentence. */
  text: (bridge: string) => string;
  locale: string;
} {
  const page = useLocale();
  const language = useExplainLanguage();
  // The language the gloss is IN, for its `lang`: not the page's when the learner chose another.
  const locale = language ?? page;
  const { level } = useBridgeLevel();
  const wanted = language !== null && level !== DEFAULT_BRIDGE_LEVEL;

  const glossary = useGlossary(wanted ? locale : null);
  const show = useCallback((bridge: string) => shownMeaning(meaningOf(bridge, glossary), level), [glossary, level]);
  const text = useCallback((bridge: string) => meaningText(meaningOf(bridge, glossary), level), [glossary, level]);
  return { show, text, locale };
}
