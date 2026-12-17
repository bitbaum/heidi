import { logFailure } from "../exchange/error-name.ts";
import type { Limit } from "../limits.ts";
import type { Rulebook } from "./rulebook.ts";
import type { Deps, Who } from "./service.ts";

/**
 * What every Stammtisch route does first, once: who is asking, are they
 * within the limit, which rules hold, and the `Deps` for their tier.
 *
 * The answer to a refusal is a short CODE (`adult`, `gone`, `spent` …), never
 * a sentence: a sentence written on the server would reach a French reader
 * in English. The screens turn the code into words (`stammtisch/api.ts`).
 *
 * The imports are inside, so a route test can replace `session.ts` and
 * `wired.ts` before anything reads the database or the environment.
 */
export type Ready = { who: Who; rules: Rulebook; deps: Deps };

export const PRIVATE = { "cache-control": "no-store" };

export function refuse(code: string, status: number, extra: Record<string, unknown> = {}): Response {
  return Response.json({ error: code, ...extra }, { status, headers: PRIVATE });
}

export async function ready(request: Request, limit: Limit | null, purpose: string): Promise<Ready | Response> {
  const { caller } = await import("./session.ts");
  const who = await caller();
  if (!who.ok) return refuse(who.status === 401 ? "sign-in" : "unavailable", who.status);
  if (limit) {
    const { allow, tooMany } = await import("../limits.ts");
    const allowed = await allow(limit, request, purpose, who.actorId);
    if (!allowed.allowed) return tooMany(allowed);
  }
  const [{ currentRules, depsOf }, { routeCourse }, { courseData }] = await Promise.all([import("./wired.ts"), import("../../course/route.ts"), import("../../course/data.ts")]);
  // The request's course: its tables, its rules, its pack (A06).
  const data = courseData(routeCourse(request).id);
  const [rules, deps] = await Promise.all([currentRules(data.course.id), depsOf(who.actorId, data, request.signal)]);
  return { who: { actorId: who.actorId, name: who.displayName }, rules, deps };
}

export async function body(request: Request): Promise<Record<string, unknown>> {
  const parsed = (await request.json().catch(() => null)) as unknown;
  return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
}

/** A failure nobody planned for: logged by name, answered `unavailable`. */
export function failed(where: string, error: unknown): Response {
  logFailure("stammtisch", where, error);
  return refuse("unavailable", 503);
}
