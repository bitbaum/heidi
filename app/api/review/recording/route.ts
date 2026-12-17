import { randomUUID } from "node:crypto";
import { routeCourse } from "../../../../lib/course/route.ts";
import { courseData } from "../../../../lib/course/data.ts";
import { dbConfigured } from "../../../../lib/db/index.ts";
import { run } from "../../../../lib/db/run.ts";
import { allow, lineRecording } from "../../../../lib/domain/limits.ts";
import { readReader } from "../../../../lib/domain/review/lines.ts";
import { MAX_RECORDING_BYTES, pendingBytes, readRecording, removeRecording, roomFor, saveRecording, sizeAllowed } from "../../../../lib/domain/review/recordings.ts";
import { reportServerError } from "../../../../lib/domain/errors/report.ts";
import { readAudioUpload } from "../../../../lib/http/audio-upload.ts";
import { sceneById } from "../../../../lib/situations/display.ts";

export const dynamic = "force-dynamic";

const json = (body: unknown, status: number) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/**
 * POST /api/review/recording: a native speaker said one line and sends it
 * (`lib/domain/review/recordings.ts` for the rules; this is the HTTP around
 * them). A form, because it carries a file: `reader`, `scene`, `line`,
 * `durationMs`, `consent`, and `audio`.
 *
 * Answers honestly, like `/api/review`: the reader pressed a button about
 * their own voice and is owed "kept" or "that did not get through". What is
 * kept is `new`: nobody hears it until a person has approved it.
 */
export async function POST(request: Request) {
  const course = routeCourse(request);
  const data = courseData(course.id);
  if (!dbConfigured()) return json({ error: "unavailable" }, 503);
  if (!(await allow(lineRecording, request, "line-recording")).allowed) return json({ error: "slow-down" }, 429);
  // Bounded before and after it is read (`readAudioUpload`): this route takes uploads from people with no account.
  const upload = await readAudioUpload(request, MAX_RECORDING_BYTES);
  if (!upload.ok) return json({ error: upload.status === 413 ? "too-large" : "invalid" }, upload.status);
  const { audio, form } = upload;
  const reader = readReader(form.get("reader"));
  if (!reader || !sizeAllowed(audio.size)) return json({ error: "invalid" }, 400);

  const input = readRecording(
    {
      scene: form.get("scene"),
      line: form.get("line"),
      // The type of the file itself, not a field somebody can type.
      mime: audio.type,
      durationMs: form.get("durationMs"),
      consent: form.get("consent"),
      origin: form.get("origin"),
      via: form.get("via"),
    },
    (scene, line) => sceneById(scene, data.scenes)?.phrases[line]?.target,
  );
  if (!input) return json({ error: "invalid" }, 400);

  try {
    // A full review queue refuses rather than fills the shared disk
    // (`PENDING_BYTES_CEILING`). Filed in the owner's error list, which mails
    // the owner the first time: the cure is to review, or to raise the ceiling.
    if (!roomFor(await pendingBytes(run), audio.size)) {
      const full = new Error("the review queue is at its ceiling");
      full.name = "RecordingQueueFull";
      await reportServerError("/api/review/recording", full);
      return json({ error: "unavailable" }, 503);
    }
    const id = await saveRecording(run, course.id, randomUUID(), reader, input, new Uint8Array(await audio.arrayBuffer()), new Date());
    return json({ ok: true, id }, 200);
  } catch (error) {
    console.error("[review] a recording could not be written", error instanceof Error ? error.name : "unknown");
    return json({ error: "unavailable" }, 503);
  }
}

/** DELETE /api/review/recording: the reader takes theirs back. `{ reader, scene, line }`. */
export async function DELETE(request: Request) {
  const course = routeCourse(request);
  if (!dbConfigured()) return json({ error: "unavailable" }, 503);
  if (!(await allow(lineRecording, request, "line-recording")).allowed) return json({ error: "slow-down" }, 429);
  let body: { reader?: unknown; scene?: unknown; line?: unknown } | null;
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return json({ error: "invalid" }, 400);
  }
  const reader = readReader(body?.reader);
  if (!reader || typeof body?.scene !== "string" || typeof body.line !== "number" || !Number.isInteger(body.line)) return json({ error: "invalid" }, 400);
  try {
    // 200 either way: "it is gone" is true whether or not there was one.
    await removeRecording(run, course.id, reader, body.scene, body.line);
    return json({ ok: true }, 200);
  } catch (error) {
    console.error("[review] a recording could not be removed", error instanceof Error ? error.name : "unknown");
    return json({ error: "unavailable" }, 503);
  }
}
