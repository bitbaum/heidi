"use client";

import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { MAX_MESSAGE } from "@/lib/domain/stammtisch/limits";

export type Sent<T> = { ok: true; body: T } | { ok: false; code: string; mutedMs?: number };

/** Send JSON (POST unless told otherwise); a refusal comes back as its code (and the seconds to wait, where the server sent them). */
export async function send<T>(url: string, body: unknown, method: "POST" | "PATCH" | "DELETE" = "POST"): Promise<Sent<T>> {
  try {
    const response = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const parsed = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    if (response.ok) return { ok: true, body: parsed as T };
    if (response.status === 429) return { ok: false, code: "tooMany" };
    return { ok: false, code: typeof parsed?.error === "string" ? parsed.error : "network", ...(typeof parsed?.mutedMs === "number" ? { mutedMs: parsed.mutedMs } : {}) };
  } catch {
    return { ok: false, code: "network" };
  }
}

type Words = Dictionary["stammtisch"];

/**
 * A refusal code from `/api/stammtisch`, as a sentence in the reader's
 * language. The server answers codes, never sentences; an unknown code is the
 * connection message, never the code itself.
 */
export function refusal(t: Words, code: string, extra: { mutedMs?: number } = {}): string {
  const e = t.errors;
  const known: Record<string, string> = {
    "sign-in": e.signIn,
    adult: e.adult,
    suspended: e.suspended,
    locked: e.locked,
    topic: e.topic,
    unchecked: e.unchecked,
    gone: e.gone,
    full: e.full,
    empty: e.empty,
    "too-long": fill(e.tooLong, { max: String(MAX_MESSAGE) }),
    spent: e.spent,
    retry: e.retry,
    refused: extra.mutedMs ? fill(e.muted, { s: String(Math.ceil(extra.mutedMs / 1000)) }) : e.refused,
    muted: fill(e.muted, { s: String(Math.ceil((extra.mutedMs ?? 0) / 1000)) }),
    tooMany: e.tooMany,
    unavailable: e.unavailable,
  };
  return known[code] ?? e.network;
}
