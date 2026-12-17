"use client";

import { useBrowserStore } from "@/lib/browser/store";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { knowing, type Knowing } from "@/lib/domain/vocabulary/distance";
import type { DisplayVariety } from "@/lib/variety/display";
import { useDisplay } from "../course/use-display";
import { profileStore } from "../profile/profile-store";

/** The languages the learner said they know besides the course's own; empty until they say. */
export function useKnownLanguages(): readonly string[] {
  return useBrowserStore(profileStore)?.known ?? NONE;
}

const NONE: readonly string[] = [];

/** What the learner's known languages say about one word of the vocabulary. */
export function knownAbout(target: string, known: readonly string[], kin: DisplayVariety["kin"]): Pick<Knowing, "like" | "unlike"> {
  const { like, unlike } = knowing(undefined, kin[target], known);
  return { ...(like ? { like } : {}), ...(unlike ? { unlike } : {}) };
}

/**
 * «Wie «vélo» (Französisch).» under a word the learner already has from a
 * language they said they know, and the warning where that language leads
 * the wrong way. Nothing at all for a learner who named no language, or for a
 * word without kin: the one place both the answer's explanation and the word
 * list say it, so they cannot say it differently.
 */
export function KnownLine({ target, t, className, as: Tag = "p" }: { target: string; t: Dictionary["vocabulary"]["known"]; className?: string; as?: "p" | "span" }) {
  const known = useKnownLanguages();
  const { kin } = useDisplay();
  const { like, unlike } = knownAbout(target, known, kin);
  if (!like && !unlike) return null;
  const names: Readonly<Record<string, string>> = t.names;
  const line = (template: string, lead: { language: string; word: string }) => fill(template, { word: lead.word, language: names[lead.language] ?? lead.language });
  return (
    <Tag className={className}>
      {like && line(t.like, like)}
      {like && unlike && " "}
      {unlike && line(t.unlike, unlike)}
    </Tag>
  );
}
