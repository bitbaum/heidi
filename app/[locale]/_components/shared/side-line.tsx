"use client";

import { useBrowserStore } from "@/lib/browser/store";
import { useCourse } from "../course/course-provider";
import { fill } from "@/lib/i18n/fill";
import { languageName } from "@/lib/i18n/locales";
import { sideGloss, sideLanguage, sideReady } from "@/lib/domain/meaning/side";
import { sideLocales } from "@/lib/variety/packs/glosses";
import { profileStore } from "../profile/profile-store";
import { useMemoryView } from "../sync/sync-stores";
import { useGlossary } from "./use-meaning";

/**
 * «Nebenbei auf Français: «vélo»»: the side language's word for a meaning,
 * under it, for a learner who switched a side language on and only on a
 * question whose card already holds (`lib/domain/meaning/side.ts`).
 *
 * Nothing is fetched and nothing is drawn for a learner with no side
 * language: the glossary is asked for only once one is chosen.
 */
export function SideLine({
  itemId,
  bridge,
  template,
  missed = false,
  className,
}: {
  itemId: string;
  bridge: string;
  /** With `{language}` and `{word}`. */
  template: string;
  /** The answer just given was wrong: the card under the verdict is still the one from before it. */
  missed?: boolean;
  className?: string;
}) {
  const course = useCourse();
  const language = sideLanguage(useBrowserStore(profileStore)?.side, sideLocales(course.id));
  const glossary = useGlossary(language);
  const memory = useMemoryView();
  if (!language) return null;
  const word = sideGloss(bridge, glossary, sideReady(memory[itemId], missed));
  if (!word) return null;
  const [before, after] = fill(template, { language: languageName(language), word: "\u0000" }).split("\u0000");
  return (
    <p className={className} data-side-language={language}>
      {before}
      <span lang={language}>{word}</span>
      {after}
    </p>
  );
}
