import { dbConfigured } from "../../../../../lib/db/index.ts";
import { routeCourse } from "../../../../../lib/course/route.ts";
import { courseData } from "../../../../../lib/course/data.ts";
import { run } from "../../../../../lib/db/run.ts";
import { callerIsOwner } from "../../../../../lib/domain/owner/session.ts";
import { readRecordingId, recordingAudio } from "../../../../../lib/domain/review/recordings.ts";

export const dynamic = "force-dynamic";

const gone = () => new Response(null, { status: 404, headers: { "cache-control": "no-store" } });

/**
 * GET /api/review/recording/<id>: one line, said by a person.
 *
 * Only an APPROVED recording, to anybody; the back office hears the others
 * too, which is how one gets approved. Everything else is a 404 with no
 * body: an id that waits and an id that never existed look the same.
 *
 * Never cached by a shared cache: a reader can take theirs back, and a copy
 * at the edge would outlive that.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const course = routeCourse(request);
  if (!dbConfigured()) return gone();
  const id = readRecordingId((await params).id);
  if (!id) return gone();
  try {
    const found = (await recordingAudio(run, course.id, id)) ?? ((await callerIsOwner()) ? await recordingAudio(run, course.id, id, true) : null);
    if (!found) return gone();
    return new Response(Buffer.from(found.audio), {
      status: 200,
      headers: {
        "content-type": found.mime,
        "content-length": String(found.audio.byteLength),
        "cache-control": "private, max-age=300",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[review] a recording could not be read", error instanceof Error ? error.name : "unknown");
    return gone();
  }
}
