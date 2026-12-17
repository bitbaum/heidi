import { dbConfigured } from "../../../../../lib/db/index.ts";
import { run } from "../../../../../lib/db/run.ts";
import { removeForGood } from "../../../../../lib/domain/exchange/service.ts";
import { removeReported } from "../../../../../lib/domain/social/moderation.ts";
import { notFound, ownerActor } from "../../../../../lib/domain/owner/session.ts";
import { decideReport } from "../../../../../lib/domain/stammtisch/owner.ts";
import { currentRules } from "../../../../../lib/domain/stammtisch/wired.ts";
import { routeCourse } from "../../../../../lib/course/route.ts";
import { UUID } from "../../../../../lib/http/ids.ts";

export const dynamic = "force-dynamic";

const PRIVATE = { "cache-control": "no-store" };

/**
 * POST `{ id, resolution: "dismissed" | "suspended" | "removed" }`: decide a
 * report. `suspended` keeps the reported person out of the Stammtisch for the
 * rulebook's hours. `removed` is the answer to a report from the language
 * exchange: the person is taken out of the exchange for good
 * (`exchange/service.ts`, `removeForGood`); from a study group or a game, the
 * person leaves that group or the name leaves that game
 * (`social/moderation.ts`, `removeReported`); 404 for a report that is neither.
 *
 * Owner only; anybody else gets 404. JSON only.
 */
export async function POST(request: Request) {
  const owner = await ownerActor();
  if (!owner) return notFound();
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return Response.json({ error: "bad-request" }, { status: 415, headers: PRIVATE });
  }
  if (!dbConfigured()) return Response.json({ error: "no-database" }, { status: 503, headers: PRIVATE });
  const body = (await request.json().catch(() => null)) as { id?: unknown; resolution?: unknown } | null;
  const resolution = body?.resolution === "dismissed" || body?.resolution === "suspended" || body?.resolution === "removed" ? body.resolution : null;
  if (typeof body?.id !== "string" || !UUID.test(body.id) || !resolution) return Response.json({ error: "bad-request" }, { status: 400, headers: PRIVATE });
  try {
    const done =
      resolution === "removed"
        ? (await removeForGood(run, body.id, owner, Date.now())) || (await removeReported(run, body.id, owner, Date.now()))
        : await decideReport(run, await currentRules(routeCourse(request).id), body.id, resolution, Date.now());
    return done ? Response.json({ ok: true }, { headers: PRIVATE }) : Response.json({ error: "gone" }, { status: 404, headers: PRIVATE });
  } catch (error) {
    console.error("[owner] a Stammtisch report could not be decided", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503, headers: PRIVATE });
  }
}
