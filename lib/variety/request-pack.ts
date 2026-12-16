import { AsyncLocalStorage } from "node:async_hooks";
import type { VarietyPack } from "./pack.ts";
import { setAmbientPack } from "./scope.ts";

/**
 * The pack of the request being answered, across its awaits (A06).
 *
 * SERVER ONLY. `scope.ts`'s `inPack` covers a synchronous build; a chat turn
 * awaits a model and keeps reading the pack after, so its route runs the
 * turn inside `withRequestPack` and every `packInScope()` below it — however
 * deep, however late — reads that course's pack. Outside one, nothing
 * changes: the build's own course.
 */
const store = new AsyncLocalStorage<VarietyPack>();
setAmbientPack(() => store.getStore());

export function withRequestPack<T>(pack: VarietyPack, work: () => T): T {
  return store.run(pack, work);
}
