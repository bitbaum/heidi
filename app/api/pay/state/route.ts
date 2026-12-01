import { callerHasPass } from "../../../../lib/pay/service.ts";

export const dynamic = "force-dynamic";

/**
 * GET: does whoever asks hold a pass. The model sheet reads it to say "you
 * hold a pass" instead of offering one. Nothing else: no dates, no account.
 * Without a session cookie nothing is read (`callerHasPass`).
 */
export async function GET(request: Request) {
  const pass = await callerHasPass(request).catch(() => false);
  return Response.json({ pass }, { headers: { "cache-control": "private, no-store" } });
}
