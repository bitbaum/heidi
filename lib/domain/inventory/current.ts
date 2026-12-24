import { ASKED_ITEMS } from "../practice/published.ts";
import { KIND_META } from "../practice/kinds/meta.ts";
import { SHELF } from "../reading/shelf.ts";
import { LISTENING_SOURCES } from "../../listening/sources.ts";
import { DOMAINS } from "../../situations/display.ts";
import { DISPLAY } from "../../variety/display.ts";
import { VARIETY } from "../../variety/active.ts";
import { courseData } from "../../course/data.ts";
import { ACTIVE_COURSE, type CourseId } from "../../course/registry.ts";
import { inventoryOf, type Inventory } from "./inventory.ts";

/**
 * The active course, counted (`inventory.ts`).
 *
 * SERVER-SIDE ONLY, for `pool.ts`'s reason: this reads the packs and the whole
 * practice pool. A page prints figures from it; nothing ships it to a browser.
 */
export const INVENTORY: Inventory = inventoryOf({
  items: ASKED_ITEMS,
  skillOf: (kind) => KIND_META[kind].skill,
  vocabulary: VARIETY.vocabulary ?? [],
  grammar: DISPLAY.grammar,
  domains: DOMAINS,
  reading: SHELF.length,
  listening: LISTENING_SOURCES.length,
});

const counted = new Map<CourseId, Inventory>();

/** Any course, counted the same way; kept, since a course's bank takes seconds to build. */
export function inventoryFor(id: CourseId): Inventory {
  if (id === ACTIVE_COURSE.id) return INVENTORY;
  const known = counted.get(id);
  if (known) return known;
  const data = courseData(id);
  const made = inventoryOf({
    items: data.bank.asked,
    skillOf: (kind) => KIND_META[kind].skill,
    vocabulary: data.pack.vocabulary ?? [],
    grammar: data.display.grammar,
    domains: data.domains,
    reading: data.reading.shelf.length,
    // The register of programmes (`listening/sources.ts`) is the Zurich course's.
    listening: 0,
  });
  counted.set(id, made);
  return made;
}
