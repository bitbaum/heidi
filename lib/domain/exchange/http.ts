import type { Limit } from "../limits.ts";
import { logFailure } from "./error-name.ts";

/**
 * What every language-exchange route does first: who is asking, and are they
 * within the limit. Answers are short CODES, never sentences (the screens say
 * them in the reader's language), like the Stammtisch's (`stammtisch/http.ts`).
 *
 * The account comes from the Stammtisch's own `session.ts`, so a route test
 * replaces that one module, and the imports are inside for the same reason.
 */
export const PRIVATE = { "cache-control": "no-store" };

export function refuse(code: string, status: number, extra: Record<string, unknown> = {}): Response {
  return Response.json({ error: code, ...extra }, { status, headers: PRIVATE });
}

export type Who = { actorId: string; name: string };

export async function who(request: Request, limit: Limit | null, purpose: string): Promise<Who | Response> {
  const { caller } = await import("../stammtisch/session.ts");
  const c = await caller();
  if (!c.ok) return refuse(c.status === 401 ? "sign-in" : "unavailable", c.status);
  if (limit) {
    const { allow, tooMany } = await import("../limits.ts");
    const allowed = await allow(limit, request, purpose, c.actorId);
    if (!allowed.allowed) return tooMany(allowed);
  }
  return { actorId: c.actorId, name: c.displayName };
}

/**
 * Every exchange route's door, and the writing-help route's: 404 while
 * `HEIDI_EXCHANGE_ENABLED` is off (`enabled.ts`), before the session, the
 * body or the database is read.
 */
export async function exchangeGate(): Promise<Response | null> {
  const { exchangeEnabled } = await import("./enabled.ts");
  return exchangeEnabled() ? null : new Response(null, { status: 404, headers: PRIVATE });
}

/** The tutor routes' door: 404 while `HEIDI_TUTORS_ENABLED` or the exchange's own switch is off, before anything else is read. */
export async function tutorsGate(): Promise<Response | null> {
  const { tutorsEnabled } = await import("./tutors.ts");
  return tutorsEnabled() ? null : new Response(null, { status: 404, headers: PRIVATE });
}

/** The call routes' door: 404 while `HEIDI_CALLS_ENABLED` or the exchange's own switch is off (`call.ts`). */
export async function callsGate(): Promise<Response | null> {
  const { callsEnabled } = await import("./call.ts");
  return callsEnabled() ? null : new Response(null, { status: 404, headers: PRIVATE });
}

export async function body(request: Request): Promise<Record<string, unknown>> {
  const parsed = (await request.json().catch(() => null)) as unknown;
  return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
}

/** A failure nobody planned for: logged by NAME only (no message, no stack: either can quote a private line), answered `unavailable`. */
export function failed(where: string, error: unknown): Response {
  logFailure("exchange", where, error);
  return refuse("unavailable", 503);
}
