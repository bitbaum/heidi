/**
 * What OpenRouter says about the key this deployment uses.
 *
 * WHY. Measured 2026-11-26: every OpenRouter link was skipped with a DAILY
 * refusal, which ai-kit reads as "this vendor is done for today" — the shape
 * of an account that has never bought credit (50 free-model requests a day).
 * The owner said the account has $10 on it. Only the key itself can settle
 * which: OpenRouter's `GET /api/v1/key` answers for the key that asks.
 *
 * Owner page only. Returns the account's own figures and nothing that
 * identifies the key; the key never leaves the server except to OpenRouter.
 */
export type OpenRouterKeyStatus =
  | { state: "unset" }
  | { state: "error"; message: string }
  | {
      state: "ok";
      label: string;
      /** OpenRouter's own flag: true while the account has never bought credit. */
      freeTier: boolean | null;
      usage: number | null;
      limit: number | null;
      limitRemaining: number | null;
    };

type Env = Record<string, string | undefined>;

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

export async function openRouterKeyStatus(env: Env = process.env, fetchImpl: typeof fetch = fetch): Promise<OpenRouterKeyStatus> {
  // The same name ai-kit reads for the chat (`keyEnv`), and only that one.
  const key = env.OPENROUTER_API_KEY?.trim();
  if (!key) return { state: "unset" };
  try {
    const res = await fetchImpl("https://openrouter.ai/api/v1/key", {
      headers: { authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { state: "error", message: `OpenRouter answered ${res.status}` };
    const body = (await res.json()) as { data?: Record<string, unknown> };
    const d = body.data ?? {};
    return {
      state: "ok",
      // A label is the name the owner gave the key on OpenRouter, not the key.
      label: typeof d.label === "string" ? d.label.replace(/sk-[\w-]+/g, "sk-…") : "",
      freeTier: typeof d.is_free_tier === "boolean" ? d.is_free_tier : null,
      usage: num(d.usage),
      limit: num(d.limit),
      limitRemaining: num(d.limit_remaining),
    };
  } catch {
    return { state: "error", message: "OpenRouter could not be reached" };
  }
}
