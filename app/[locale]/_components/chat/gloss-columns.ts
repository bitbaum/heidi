import type { BridgeLevel } from "@/lib/domain/meaning/meaning";

/**
 * Which columns one gloss row of a chat answer shows.
 *
 * WHY THIS EXISTS (DHE-21, live QA 5 Dec 20:56). On `/ru` the gloss card read
 * «Hoi · Hallo · привет»: Zurich German, Standard German and Russian — three
 * languages on one row, for a reader who never said they read German. The rule
 * is the drills' (two languages per screen, `effectiveBridgeLevel`): the
 * Standard German column is shown only when the reader's level puts German on
 * the screen — a German reader, a page with no glosses, or the explicit «Show
 * Standard German» switch. Otherwise the row is the form and the reader's
 * own language.
 *
 * For a German reader the reader's-language gloss often IS the German
 * («hüt Abig · heute Abend · heute Abend»): said once.
 */
export function glossColumns(
  gloss: { standard?: string; english?: string },
  level: BridgeLevel,
  bridgeTag: string,
): { standard?: string; reader?: string } {
  const standard = level !== "none" ? gloss.standard?.trim() || undefined : undefined;
  const reader = gloss.english?.trim() || undefined;
  const same = (a?: string, b?: string) => a !== undefined && b !== undefined && a.toLocaleLowerCase(bridgeTag) === b.toLocaleLowerCase(bridgeTag);
  return { standard, reader: same(reader, standard) ? undefined : reader };
}
