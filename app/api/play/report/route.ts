import { dbConfigured } from "../../../../lib/db/index.ts";
import { run } from "../../../../lib/db/run.ts";
import { allow, stammtischWrite, tooMany } from "../../../../lib/domain/limits.ts";
import { reportPlayer } from "../../../../lib/domain/social/moderation.ts";

export const dynamic = "force-dynamic";

/** The account behind the request, if any: a game needs none, so a report needs none either. */
async function reporter(request: Request): Promise<string> {
  if (!/session_token=/.test(request.headers.get("cookie") ?? "")) return "anonymous";
  try {
    const { auth, authEnabled } = await import("../../../../lib/auth/index.ts");
    if (!authEnabled) return "anonymous";
    return (await auth())?.actorId ?? "anonymous";
  } catch {
    return "anonymous";
  }
}

/**
 * POST `{ kind: "challenge" | "room", id, nickname, reason }`: report a name
 * on a challenge's board or in a live room to the team
 * (`social/moderation.ts`, `reportPlayer`). Hiding a name is the reader's own
 * device's and never reaches us. Limited by address, like every game route.
 *
 *   200 `{ ok }` · 400 `bad` · 404 `gone` (no such name in that game)
 */
export async function POST(request: Request) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  const allowed = await allow(stammtischWrite, request, "play-report");
  if (!allowed.allowed) return tooMany(allowed);
  const body = (await request.json().catch(() => null)) as { kind?: unknown; id?: unknown; nickname?: unknown; reason?: unknown } | null;
  try {
    const result = await reportPlayer(run, { kind: body?.kind, id: body?.id, nickname: body?.nickname, reason: body?.reason, reporterId: await reporter(request) }, Date.now());
    return result.ok ? Response.json({ ok: true }) : Response.json({ error: result.error }, { status: result.error === "gone" ? 404 : 400 });
  } catch (error) {
    console.error("[play/report] could not be stored", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
