"use client";

import type { Dictionary } from "@/lib/i18n";

/**
 * The calls the play screens make, and what each refusal says in the
 * reader's language. The server answers with a short code (`gone`, `taken` …),
 * never a sentence: a message written on the server would reach a French
 * reader in English (`lib/http/api-error.test.ts`).
 */
export type Sent<T> = { ok: true; body: T } | { ok: false; code: string };

export async function send<T>(url: string, body: unknown, headers: Record<string, string> = {}): Promise<Sent<T>> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
    });
    const parsed = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    if (response.ok) return { ok: true, body: parsed as T };
    if (response.status === 429) return { ok: false, code: "tooMany" };
    return { ok: false, code: typeof parsed?.error === "string" ? parsed.error : "network" };
  } catch {
    return { ok: false, code: "network" };
  }
}

/** A refusal code, as a sentence. An unknown code is the connection message, never the code itself. */
export function refusal(t: Dictionary["play"], code: string): string {
  const known: Record<string, string> = {
    gone: t.errors.gone,
    taken: t.errors.taken,
    full: t.errors.full,
    over: t.errors.over,
    nickname: t.errors.nickname,
    tooMany: t.errors.tooMany,
    "too-few": t.errors.tooFew,
    closed: t.tooLate,
    code: t.errors.code,
  };
  return known[code] ?? t.errors.network;
}

/** m:ss, for a challenge's time. */
export function clock(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
