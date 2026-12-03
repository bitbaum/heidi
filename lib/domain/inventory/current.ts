import { ASKED_ITEMS } from "../practice/published.ts";
import { KIND_META } from "../practice/kinds/meta.ts";
import { SHELF } from "../reading/shelf.ts";
import { LISTENING_SOURCES } from "../../listening/sources.ts";
import { DOMAINS } from "../../situations/display.ts";
import { DISPLAY } from "../../variety/display.ts";
import { VARIETY } from "../../variety/active.ts";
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
