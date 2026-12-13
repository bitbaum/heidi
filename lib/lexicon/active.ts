import type { LadderPack } from "./ladder.ts";
import { DE_BODY } from "./packs/de-body.ts";
import { DE_HEALTH } from "./packs/de-health.ts";
import { FR_BODY } from "./packs/fr-body.ts";
import { GSW_ZH_BODY } from "./packs/gsw-zh-body.ts";

/** Every ladder pack the repo carries. A new language is one more import here. */
export const LADDER_PACKS: readonly LadderPack[] = [DE_BODY, DE_HEALTH, GSW_ZH_BODY, FR_BODY];

/** The packs written in a variety, e.g. `ladderPacksFor("de")`. */
export function ladderPacksFor(variety: string): readonly LadderPack[] {
  return LADDER_PACKS.filter((pack) => pack.variety === variety);
}

/** Every source a ladder entry or trap cites, for the registry's orphan check. */
export function ladderSources(): string[] {
  const ids = new Set<string>();
  for (const pack of LADDER_PACKS) {
    for (const ladder of pack.ladders) {
      for (const entry of ladder.entries) ids.add(entry.source);
      for (const trap of ladder.traps ?? []) ids.add(trap.source);
    }
  }
  return [...ids];
}
