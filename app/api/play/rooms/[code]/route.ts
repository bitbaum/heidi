import { dbConfigured } from "../../../../../lib/db/index.ts";
import { run } from "../../../../../lib/db/run.ts";
import { looksLikeSecret } from "../../../../../lib/domain/play/challenge.ts";
import { HOST_HEADER, PLAYER_HEADER, isRoomCode } from "../../../../../lib/domain/play/room.ts";
import { pollRoom } from "../../../../../lib/domain/play/service.ts";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

/**
 * GET `?v=<version>`: what changed in the room since the version this phone has.
 *
 *   204  nothing: the phone is up to date (one primary-key read on the server)
 *   200  `{ answered, players }`: for the host during a question, the count so far
 *   200  `{ view }`: the room as this phone should show it (`play/view.ts`)
 *   404  `gone`: no such room, or idle for two hours
 *
 * NOT RATE-LIMITED, on purpose: every phone in a room asks about once a
 * second, a class shares one address, and the answer is one indexed row. A
 * limit here would lock a full room out of its own game.
 */
export async function GET(request: Request, context: { params: Promise<{ code: string }> }) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  const { code } = await context.params;
  if (!isRoomCode(code)) return Response.json({ error: "gone" }, { status: 404, headers: NO_STORE });
  const raw = new URL(request.url).searchParams.get("v");
  const v = raw !== null && /^\d{1,9}$/.test(raw) ? Number(raw) : null;
  const host = request.headers.get(HOST_HEADER);
  const token = request.headers.get(PLAYER_HEADER);
  try {
    const outcome = await pollRoom(
      run,
      code,
      { v, host: looksLikeSecret(host) ? host : null, token: looksLikeSecret(token) ? token : null },
      Date.now(),
    );
    switch (outcome.kind) {
      case "gone":
        return Response.json({ error: "gone" }, { status: 404, headers: NO_STORE });
      case "same":
        return new Response(null, { status: 204, headers: NO_STORE });
      case "count":
        return Response.json({ answered: outcome.answered, players: outcome.players }, { headers: NO_STORE });
      case "view":
        return Response.json({ view: outcome.view, host: outcome.host }, { headers: NO_STORE });
    }
  } catch (error) {
    console.error("[play/room] poll failed", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503, headers: NO_STORE });
  }
}
