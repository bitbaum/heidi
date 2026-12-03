import { dbConfigured } from "../../../../../../lib/db/index.ts";
import { run } from "../../../../../../lib/db/run.ts";
import { looksLikeSecret } from "../../../../../../lib/domain/play/challenge.ts";
import { HOST_ACTIONS, HOST_HEADER, isRoomCode, type HostAction } from "../../../../../../lib/domain/play/room.ts";
import { hostAction } from "../../../../../../lib/domain/play/service.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ action }`: the host moves the room: `start`, `reveal` (close the
 * question now) or `next` (the next question, or the podium after the last).
 * The host's secret travels in `x-play-host`; the host need not be signed in.
 *
 *   200 `{ ok: true }` · 400 `action` · 403 `forbidden` · 404 `gone`
 *   409 `not-now`: the room is not where that button applies (a double press)
 */
export async function POST(request: Request, context: { params: Promise<{ code: string }> }) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  const { code } = await context.params;
  if (!isRoomCode(code)) return Response.json({ error: "gone" }, { status: 404 });
  const secret = request.headers.get(HOST_HEADER);
  if (!looksLikeSecret(secret)) return Response.json({ error: "forbidden" }, { status: 403 });
  const body = (await request.json().catch(() => null)) as { action?: unknown } | null;
  const action = body?.action;
  if (typeof action !== "string" || !(HOST_ACTIONS as readonly string[]).includes(action)) {
    return Response.json({ error: "action" }, { status: 400 });
  }
  try {
    const result = await hostAction(run, code, secret, action as HostAction, Date.now());
    if (result.ok) return Response.json({ ok: true });
    const status = result.error === "gone" ? 404 : result.error === "forbidden" ? 403 : 409;
    return Response.json({ error: result.error }, { status });
  } catch (error) {
    console.error("[play/host] failed", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
