import { dbConfigured } from "../../../../../../lib/db/index.ts";
import { run } from "../../../../../../lib/db/run.ts";
import { allow, playJoin, tooMany } from "../../../../../../lib/domain/limits.ts";
import { cleanNickname } from "../../../../../../lib/domain/play/nickname.ts";
import { isRoomCode } from "../../../../../../lib/domain/play/room.ts";
import { joinRoom } from "../../../../../../lib/domain/play/service.ts";
import { signedInName } from "../../../../../../lib/domain/play/who.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ nickname }`: join a live room. No account; a signed-in player joins
 * under their own name.
 *
 *   200 `{ token, nickname }`: the player's secret, kept by their browser
 *   400 `nickname` · 404 `gone` · 409 `taken` | `full` | `over` · 429 too many
 */
export async function POST(request: Request, context: { params: Promise<{ code: string }> }) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  const allowed = await allow(playJoin, request, "play-join");
  if (!allowed.allowed) return tooMany(allowed);
  const { code } = await context.params;
  if (!isRoomCode(code)) return Response.json({ error: "gone" }, { status: 404 });

  const body = (await request.json().catch(() => null)) as { nickname?: unknown } | null;
  const nickname = (await signedInName(request)) ?? cleanNickname(body?.nickname);
  if (!nickname) return Response.json({ error: "nickname" }, { status: 400 });
  try {
    const joined = await joinRoom(run, code, nickname, Date.now());
    if (joined.ok) return Response.json({ token: joined.token, nickname });
    return Response.json({ error: joined.error }, { status: joined.error === "gone" ? 404 : 409 });
  } catch (error) {
    console.error("[play/join] failed", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
