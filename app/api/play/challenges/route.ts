import { dbConfigured } from "../../../../lib/db/index.ts";
import { run } from "../../../../lib/db/run.ts";
import { allow, playCreate, tooMany } from "../../../../lib/domain/limits.ts";
import { createChallenge } from "../../../../lib/domain/play/service.ts";
import { parseSubject } from "../../../../lib/domain/play/subject.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ subject }`: a new challenge of ten fixed questions.
 *
 *   200 `{ id }`: share `/[locale]/play/c/<id>`
 *   400 `unknown-subject` · 422 `too-few` (the subject has fewer than ten questions to play)
 *   429 too many · 503 no database here
 *
 * No account: whoever made it plays it like everybody else.
 */
export async function POST(request: Request) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  const allowed = await allow(playCreate, request, "play-create");
  if (!allowed.allowed) return tooMany(allowed);

  const body = (await request.json().catch(() => null)) as { subject?: unknown } | null;
  const subject = parseSubject(body?.subject);
  if (!subject) return Response.json({ error: "unknown-subject" }, { status: 400 });
  try {
    const made = await createChallenge(run, subject, Date.now());
    if (!made) return Response.json({ error: "too-few" }, { status: 422 });
    return Response.json(made);
  } catch (error) {
    console.error("[play/challenges] could not be made", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
