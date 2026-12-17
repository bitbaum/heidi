import { AsyncLocalStorage } from "node:async_hooks";
import type { VarietyPack } from "./pack.ts";
import { setAmbientPack } from "./scope.ts";
import { packOf } from "./active.ts";
import { routeCourse } from "../course/route.ts";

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

/**
 * Run a route's work in the pack of the request's course (`routeCourse`).
 * Every route that answers with the chat engine (`respondInThread`) or
 * another `packInScope()` reader goes through this: the saved-conversation
 * and group routes once answered a Swiss French learner in Zurich German
 * because only `/api/chat` set the pack.
 */
export function inRequestCourse<T>(request: Pick<Request, "headers">, work: () => T): T {
  return withRequestPack(packOf(routeCourse(request)), work);
}
