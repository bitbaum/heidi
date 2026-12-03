import { dbConfigured } from "../../../../../../lib/db/index.ts";
import { run } from "../../../../../../lib/db/run.ts";
import { looksLikeSecret } from "../../../../../../lib/domain/play/challenge.ts";
import { PLAYER_HEADER, isRoomCode } from "../../../../../../lib/domain/play/room.ts";
import { answerRoom } from "../../../../../../lib/domain/play/service.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ q, choice }`: a player's answer to question `q` (the one on screen).
 * The player's secret travels in `x-play-token`. Marked and timed here.
 *
 *   200 `{ counted }`: false for a second tap, which counts nothing
 *   400 `bad-choice` · 403 `forbidden` · 404 `gone` · 409 `closed` (time is up)
 *
 * Not rate-limited: one answer per player per question is the primary key,
 * so a flood adds nothing, and a whole class shares one address.
 */
export async function POST(request: Request, context: { params: Promise<{ code: string }> }) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  const { code } = await context.params;
  if (!isRoomCode(code)) return Response.json({ error: "gone" }, { status: 404 });
  const token = request.headers.get(PLAYER_HEADER);
  if (!looksLikeSecret(token)) return Response.json({ error: "forbidden" }, { status: 403 });
  const body = (await request.json().catch(() => null)) as { q?: unknown; choice?: unknown } | null;
  try {
    const result = await answerRoom(run, code, token, body?.q, body?.choice, Date.now());
    if (result.ok) return Response.json({ counted: result.counted });
    const status = { gone: 404, forbidden: 403, closed: 409, "bad-choice": 400 }[result.error];
    return Response.json({ error: result.error }, { status });
  } catch (error) {
    console.error("[play/answer] failed", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
