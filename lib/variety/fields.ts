import type { Interest } from "../listening/interests.ts";
import type { WordField } from "../domain/interests/fields.ts";
import type { VarietyPack } from "./pack.ts";
import { contentFor } from "./content.ts";

/**
 * Which pack's interest fields are whose: the seam, like `authored.ts`, read from `content.ts`. A
 * pack with none has empty fields, and the page says each one is still small.
 */
export function fieldsFor(pack: Pick<VarietyPack, "tag">): Partial<Record<Interest, WordField>> {
  return contentFor(pack).fields ?? {};
}
