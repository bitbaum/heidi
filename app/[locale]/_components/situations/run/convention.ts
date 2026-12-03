import type { Dictionary } from "@/lib/i18n";

/**
 * The sentence for a convention id, in the reader's language, or undefined.
 *
 * Undefined for an id the dictionaries do not have, so a stored run that
 * names a convention removed since shows the line without it instead of an
 * empty frame.
 */
export function conventionText(t: Dictionary["situationRun"], id: string | undefined): string | undefined {
  if (!id) return undefined;
  return (t.follow.conventions as Record<string, string | undefined>)[id];
}
