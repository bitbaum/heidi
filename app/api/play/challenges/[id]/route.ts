import { dbConfigured } from "../../../../../lib/db/index.ts";
import { run } from "../../../../../lib/db/run.ts";
import { allow, playJoin, tooMany } from "../../../../../lib/domain/limits.ts";
import { isChallengeId } from "../../../../../lib/domain/play/challenge.ts";
import { cleanNickname } from "../../../../../lib/domain/play/nickname.ts";
import { after } from "next/server";
import { challengeBoard, challengePlayers, submitChallenge } from "../../../../../lib/domain/play/service.ts";
import { tellCreator } from "../../../../../lib/domain/play/notify.ts";
import { sendPush } from "../../../../../lib/push/send.ts";
import { signedInActor, signedInName } from "../../../../../lib/domain/play/who.ts";
import { routeCourse } from "../../../../../lib/course/route.ts";
import { noteActivity } from "../../../../../lib/domain/metrics/activity.ts";
import { orgs } from "../../../../../lib/domain/orgs/store.ts";
import { sideOf, teamMatches } from "../../../../../lib/domain/orgs/team-match.ts";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

/**
 * GET: the board of a challenge (`?entry=<id>` marks the asker's own line),
 * and how many have played it, on the board or not (`players`: what the
 * maker's browser compares with what it saw last). 404 `gone` when there is
 * no such challenge or its thirty days are over.
 */
export async function GET(request: Request, context: Context) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  const { id } = await context.params;
  if (!isChallengeId(id)) return Response.json({ error: "gone" }, { status: 404 });
  const entry = new URL(request.url).searchParams.get("entry");
  const now = Date.now();
  const board = await challengeBoard(run, id, now, entry);
  if (!board) return Response.json({ error: "gone" }, { status: 404 });
  const players = (await challengePlayers(run, id, now)) ?? 0;
  return Response.json({ board, players }, { headers: { "cache-control": "no-store" } });
}

/**
 * POST `{ nickname, picks, ms, ranked, creatorSecret? }`: one player's go. `ranked: true` puts
 * it on the board (opt-in, G03); anything else is private play. `picks` is the option
 * chosen for each question, in order (-1 for none); the server marks them.
 * A signed-in player plays under their own name, whatever was typed.
 * `creatorSecret`, from the maker's browser, marks the maker's own go.
 * IN A TEAM GAME (`orgs/team-match.ts`) a go is never on a board of names,
 * whatever was asked, and a signed-in player's first go counts for their team.
 * After the answer is sent, the maker's browsers are told (`play/notify.ts`);
 * nothing there can delay or fail the hand-in.
 *
 *   200 `{ entry, result, board, rival }` · 400 `nickname` | `bad-answers`
 *   404 `gone` · 409 `full` · 429 too many
 */
export async function POST(request: Request, context: Context) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  const allowed = await allow(playJoin, request, "play-join");
  if (!allowed.allowed) return tooMany(allowed);
  const { id } = await context.params;
  if (!isChallengeId(id)) return Response.json({ error: "gone" }, { status: 404 });

  const body = (await request.json().catch(() => null)) as { nickname?: unknown; picks?: unknown; ms?: unknown; ranked?: unknown; creatorSecret?: unknown } | null;
  const nickname = (await signedInName(request)) ?? cleanNickname(body?.nickname);
  if (!nickname) return Response.json({ error: "nickname" }, { status: 400 });
  try {
    const match = await teamMatches.read(id);
    const outcome = await submitChallenge(run, id, { nickname, picks: body?.picks, ms: body?.ms, ranked: match ? false : body?.ranked, creatorSecret: body?.creatorSecret }, Date.now());
    if (outcome.ok) {
      const played = outcome.played;
      const actor = await signedInActor(request);
      if (match && actor) {
        // The hand-in stands whether or not it could be counted for the team.
        try {
          const side = sideOf(match, await orgs.of(actor));
          if (side) await teamMatches.record(match, { orgId: side, actorId: actor, right: outcome.result.right });
        } catch (error) {
          console.error("[play/team] a go could not be counted", error instanceof Error ? error.name : "unknown");
        }
      }
      // A signed-in player's day of play (`metrics/activity.ts`); someone playing under a nickname has no row.
      noteActivity(actor, "play", routeCourse(request).id);
      after(() => tellCreator(run, played, sendPush, Date.now()));
      return Response.json({ entry: outcome.entry, result: outcome.result, board: outcome.board, rival: outcome.rival });
    }
    const status = outcome.error === "gone" ? 404 : outcome.error === "full" ? 409 : 400;
    return Response.json({ error: outcome.error }, { status });
  } catch (error) {
    console.error("[play/challenge] could not be handed in", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
