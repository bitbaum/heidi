import { dbConfigured } from "../../../../../lib/db/index.ts";
import { run } from "../../../../../lib/db/run.ts";
import { allow, playJoin, tooMany } from "../../../../../lib/domain/limits.ts";
import { isChallengeId } from "../../../../../lib/domain/play/challenge.ts";
import { cleanNickname } from "../../../../../lib/domain/play/nickname.ts";
import { challengeBoard, submitChallenge } from "../../../../../lib/domain/play/service.ts";
import { signedInName } from "../../../../../lib/domain/play/who.ts";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

/**
 * GET: the board of a challenge (`?entry=<id>` marks the asker's own line).
 * 404 `gone` when there is no such challenge or its thirty days are over.
 */
export async function GET(request: Request, context: Context) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  const { id } = await context.params;
  if (!isChallengeId(id)) return Response.json({ error: "gone" }, { status: 404 });
  const entry = new URL(request.url).searchParams.get("entry");
  const board = await challengeBoard(run, id, Date.now(), entry);
  if (!board) return Response.json({ error: "gone" }, { status: 404 });
  return Response.json({ board }, { headers: { "cache-control": "no-store" } });
}

/**
 * POST `{ nickname, picks, ms, ranked }`: one player's go. `ranked: true` puts
 * it on the board (opt-in, G03); anything else is private play. `picks` is the option
 * chosen for each question, in order (-1 for none); the server marks them.
 * A signed-in player plays under their own name, whatever was typed.
 *
 *   200 `{ entry, result, board }` · 400 `nickname` | `bad-answers`
 *   404 `gone` · 409 `full` · 429 too many
 */
export async function POST(request: Request, context: Context) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  const allowed = await allow(playJoin, request, "play-join");
  if (!allowed.allowed) return tooMany(allowed);
  const { id } = await context.params;
  if (!isChallengeId(id)) return Response.json({ error: "gone" }, { status: 404 });

  const body = (await request.json().catch(() => null)) as { nickname?: unknown; picks?: unknown; ms?: unknown; ranked?: unknown } | null;
  const nickname = (await signedInName(request)) ?? cleanNickname(body?.nickname);
  if (!nickname) return Response.json({ error: "nickname" }, { status: 400 });
  try {
    const outcome = await submitChallenge(run, id, { nickname, picks: body?.picks, ms: body?.ms, ranked: body?.ranked }, Date.now());
    if (outcome.ok) return Response.json({ entry: outcome.entry, result: outcome.result, board: outcome.board });
    const status = outcome.error === "gone" ? 404 : outcome.error === "full" ? 409 : 400;
    return Response.json({ error: outcome.error }, { status });
  } catch (error) {
    console.error("[play/challenge] could not be handed in", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
