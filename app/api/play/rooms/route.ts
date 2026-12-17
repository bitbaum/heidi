import { dbConfigured } from "../../../../lib/db/index.ts";
import { routeCourse } from "../../../../lib/course/route.ts";
import { noteActivity } from "../../../../lib/domain/metrics/activity.ts";
import { signedInActor } from "../../../../lib/domain/play/who.ts";
import { courseData } from "../../../../lib/course/data.ts";
import { run } from "../../../../lib/db/run.ts";
import { allow, playCreate, tooMany } from "../../../../lib/domain/limits.ts";
import { createRoom } from "../../../../lib/domain/play/service.ts";
import { parseSubject } from "../../../../lib/domain/play/subject.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ subject, size }`: a live room, with a six-digit code.
 *
 *   200 `{ code, hostSecret }`: the secret is the host's alone; the browser
 *       keeps it and sends it with every host action. Only its hash is stored.
 *   400 `unknown-subject` | `too-few` (a size not offered, or a subject without that many questions)
 *   429 too many · 503 no database here
 *
 * The room is in the request's course (`routeCourse`): every phone that joins
 * plays that course's questions (`play/service.ts`).
 *
 * Making a room also sweeps every room idle for two hours.
 */
export async function POST(request: Request) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  const allowed = await allow(playCreate, request, "play-create");
  if (!allowed.allowed) return tooMany(allowed);

  const body = (await request.json().catch(() => null)) as { subject?: unknown; size?: unknown } | null;
  const data = courseData(routeCourse(request).id);
  const subject = parseSubject(body?.subject, data.domains);
  if (!subject) return Response.json({ error: "unknown-subject" }, { status: 400 });
  try {
    const room = await createRoom(run, data, subject, body?.size, Date.now());
    if (!room) return Response.json({ error: "too-few" }, { status: 400 });
    // The host's day of play, when they are signed in; the players join by code and have no account here.
    noteActivity(await signedInActor(request), "play", data.course.id);
    return Response.json(room);
  } catch (error) {
    console.error("[play/rooms] could not be made", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
