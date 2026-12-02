import type { Interest } from "../listening/interests.ts";
import type { WordField } from "../domain/interests/fields.ts";
import type { VarietyPack } from "./pack.ts";
import { ZURICH_GERMAN } from "./packs/gsw-zh.ts";
import { ZURICH_FIELDS } from "./packs/gsw-zh-fields.ts";

/**
 * Which pack's interest fields are whose: the seam, like `authored.ts`. A
 * pack with none has empty fields, and the page says each one is still small.
 */
const BY_PACK: ReadonlyMap<string, Record<Interest, WordField>> = new Map([[ZURICH_GERMAN.tag, ZURICH_FIELDS]]);

export function fieldsFor(pack: Pick<VarietyPack, "tag">): Partial<Record<Interest, WordField>> {
  return BY_PACK.get(pack.tag) ?? {};
}
