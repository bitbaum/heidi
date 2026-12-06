import { safeNext } from "../preferences/language.ts";
import type { Flow, Mode } from "./mode.ts";
import { ALL, scopeQuery, type Scope } from "./scope.ts";
import type { Order } from "./order.ts";

/**
 * What the sitting is FOR: a round of questions (the default), or «Nail it»
 * (`?goal=nail`, `nail.ts`): the scope until every question in it is known.
 *
 * `mix` (`?goal=mix`) is the drill a grammar page opens: a fresh sample of
 * the topic's questions each time, each asked ONCE, a miss coming back
 * (`nail.ts`, «A FRESH MIX»). `nail` keeps its meaning, so every `goal=nail`
 * link given out before, with or without named subjects, opens what it did.
 */
export type Goal = "round" | "nail" | "mix";

export function parseGoal(params: Record<string, string | string[] | undefined>): Goal {
  const raw = params.goal;
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim();
  return value === "nail" || value === "mix" ? value : "round";
}

/**
 * What a sitting is, as a URL: its scope, its mode and its flow.
 *
 * The same three values build the chooser's links on `/practice` and the
 * session screen's address, so the rules live here once — above all that a
 * test carries no mode (see `practice-chooser.tsx`: a test may only ask what
 * can be marked outright, so `?mode=write&flow=test` would select nothing).
 */
export function sittingQuery({ scope, mode, flow, goal = "round", order = "shuffled" }: { scope: Scope; mode: Mode; flow: Flow; goal?: Goal; order?: Order }): string {
  const params = new URLSearchParams(scopeQuery(scope).replace(/^\?/, ""));
  const m = flow === "test" ? "mixed" : mode;
  if (m !== "mixed") params.set("mode", m);
  if (flow !== "practice") params.set("flow", flow);
  // A test asks what it asks, in its own order, once.
  if (flow === "practice" && goal !== "round") params.set("goal", goal);
  if (flow === "practice" && order === "hard") params.set("order", "hard");
  return params.toString();
}

/**
 * Which sitting a saved one belongs to — see `resume.ts`. A drill and a round
 * on the same scope are two sittings: half a drill does not resume as a round.
 */
export function sittingKey({ scope, mode, goal = "round", order = "shuffled" }: { scope: Scope; mode: Mode; goal?: Goal; order?: Order }): string {
  const base = `${mode}|${scope.kind === "all" ? "all" : `${scope.kind}:${scope.id}`}`;
  return `${base}${goal === "round" ? "" : `|${goal}`}${order === "hard" ? "|hard" : ""}`;
}

/** The query parameter naming the page a session screen closes to. */
export const BACK_PARAM = "back";

/**
 * Where closing the session screen goes: the page it was opened from, if that
 * is a path on this site, else the fallback. The same guard the sign-in
 * redirect uses — a `back` that could point off-site is an open redirect.
 */
export function closeTarget(raw: string | string[] | undefined, fallback: string): string {
  return safeNext(Array.isArray(raw) ? raw[0] : raw) ?? fallback;
}

/**
 * The session screen's address for a sitting, opened FROM `back`.
 *
 * Every "practise this" goes here directly rather than to `/practice` first:
 * the practice page asked for a second tap on a button below the fold, and
 * the choices it offers are one tap away inside the session anyway.
 */
export function sessionPath(
  locale: string,
  sitting: { scope: Scope; mode?: Mode; flow?: Flow; goal?: Goal; order?: Order },
  back?: string,
): string {
  const params = new URLSearchParams(
    sittingQuery({ scope: sitting.scope, mode: sitting.mode ?? "mixed", flow: sitting.flow ?? "practice", goal: sitting.goal, order: sitting.order }),
  );
  if (back) params.set(BACK_PARAM, back);
  const query = params.toString();
  return `/${locale}/practice/session${query ? `?${query}` : ""}`;
}

/**
 * What "Üben" means on the page the learner is reading: the scene on a scene
 * page, the topic on a topic page, and everything anywhere else — where
 * "everything" puts due words first and the weak areas next (`session.ts`).
 *
 * `practisable` is the list of scenes and topics that have questions
 * (`pool.ts`), so a page without any opens the general drill rather than an
 * empty one.
 */
export function quickScope(
  pathname: string,
  practisable: { scene: readonly string[]; topic: readonly string[] },
): Scope {
  const [, , section, id, ...rest] = pathname.split("/");
  if (!id || rest.length > 0) return ALL;
  const decoded = decodeURIComponent(id);
  if (section === "situations" && practisable.scene.includes(decoded)) return { kind: "scene", id: decoded };
  if (section === "grammar" && practisable.topic.includes(decoded)) return { kind: "topic", id: decoded };
  return ALL;
}
