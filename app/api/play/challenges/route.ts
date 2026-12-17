import { dbConfigured } from "../../../../lib/db/index.ts";
import { routeCourse } from "../../../../lib/course/route.ts";
import { courseData } from "../../../../lib/course/data.ts";
import { run } from "../../../../lib/db/run.ts";
import { allow, playCreate, tooMany } from "../../../../lib/domain/limits.ts";
import { createChallenge } from "../../../../lib/domain/play/service.ts";
import { parseSubject } from "../../../../lib/domain/play/subject.ts";
import { isFormat } from "../../../../lib/domain/play/listening.ts";
import { signedInActor } from "../../../../lib/domain/play/who.ts";
import { noteActivity } from "../../../../lib/domain/metrics/activity.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ subject, format? }`: a new challenge of ten fixed questions.
 * `format: "listen"` makes a listening challenge (G02, `play/listening.ts`);
 * anything else, one to read.
 *
 *   200 `{ id, creatorSecret }`: share `/[locale]/play/c/<id>`; the maker's
 *   browser keeps the secret and hands it in with its own go
 *   (`play/device.ts`), so the others can be compared with the maker
 *   400 `unknown-subject` · 422 `too-few` (the subject has fewer than ten questions to play)
 *   429 too many · 503 no database here
 *
 * Made in the request's course (`routeCourse`): its subject is one of that
 * course's, its questions are that course's, and it plays in that course for
 * everybody who opens the link (`play/service.ts`).
 *
 * No account needed: whoever made it plays it like everybody else. A maker
 * who is signed in is remembered by their actor id, and their browsers are
 * told when somebody plays it (`play/notify.ts`).
 */
export async function POST(request: Request) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  const allowed = await allow(playCreate, request, "play-create");
  if (!allowed.allowed) return tooMany(allowed);

  const body = (await request.json().catch(() => null)) as { subject?: unknown; format?: unknown } | null;
  const data = courseData(routeCourse(request).id);
  const subject = parseSubject(body?.subject, data.domains);
  if (!subject) return Response.json({ error: "unknown-subject" }, { status: 400 });
  try {
    const format = body?.format;
    const maker = await signedInActor(request);
    const made = await createChallenge(run, data, subject, Date.now(), isFormat(format) ? format : "read", maker);
    if (!made) return Response.json({ error: "too-few" }, { status: 422 });
    noteActivity(maker, "play", data.course.id);
    return Response.json(made);
  } catch (error) {
    console.error("[play/challenges] could not be made", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
