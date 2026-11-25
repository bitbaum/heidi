import { focusScope, type Focus } from "./focus.ts";
import type { Flow } from "./mode.ts";
import type { Scope } from "./scope.ts";

/**
 * What the start button on `/practice` starts, and why.
 *
 * - `url`    the page was opened on one thing (a topic, a scene, some words):
 *            that is the sitting, and the page already names it.
 * - `focus`  nothing was asked for and the learner has chosen their
 *            situations: practice draws from those.
 * - `all`    nothing was asked for and nothing chosen: everything.
 *
 * A TEST IS NEVER NARROWED HERE. Whether a scope can be tested at all is
 * decided on the server from its pool (`testable`); narrowing it in the
 * browser could hand the learner a test of three questions, or of none.
 */
export type Start = { scope: Scope; from: "url" | "focus" | "all" };

export function startScope(scope: Scope, flow: Flow, focus: Focus | null): Start {
  if (scope.kind !== "all") return { scope, from: "url" };
  if (flow === "test") return { scope, from: "all" };
  const own = focusScope(focus);
  return own.kind === "all" ? { scope, from: "all" } : { scope: own, from: "focus" };
}
