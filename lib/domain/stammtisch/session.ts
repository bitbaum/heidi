import { requireActor, type Caller } from "../actor.ts";

/**
 * Who is asking, for a Stammtisch route. An account is required: what is
 * said at a table needs an author the others can report and block, and a
 * person kept out for a day must not be back with a new nickname.
 *
 * Thin and on its own, like `groups/session.ts`, so a route test can stand in
 * for it by mocking this one module.
 */
export type { Caller };

export function caller(): Promise<Caller> {
  return requireActor({ name: "Stammtisch tables", toDo: "to sit down at the Stammtisch" });
}
