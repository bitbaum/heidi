import { routeCourse } from "../../../../../lib/course/route.ts";
import { courseData } from "../../../../../lib/course/data.ts";
import { dbConfigured } from "../../../../../lib/db/index.ts";
import { run } from "../../../../../lib/db/run.ts";
import { requireActor } from "../../../../../lib/domain/actor.ts";
import { isCheckForm, type CheckForm } from "../../../../../lib/domain/check/forms.ts";
import { markListening, setFor, voicedSet } from "../../../../../lib/domain/check/listening.ts";
import { checksOf, saveCheck } from "../../../../../lib/domain/check/store.ts";
import { allow, progressSync, tooMany } from "../../../../../lib/domain/limits.ts";
import { listeningStatus, machineMayRead } from "../../../../../lib/domain/check/listening-voices.ts";

/**
 * THE LISTENING CHECK OF ONE SECTOR (`lib/domain/check/listening.ts`).
 *
 * GET says whether it can be heard: how many of its lines have an approved
 * recording in their current wording. Only when every line of the person's
 * set has one does it send the set — the recordings to play and three
 * options per line, never the line written out and never the key. Where the
 * course's machine voice reads the lines, `say` is what the device's own
 * voice is handed; the screen does not write it out before the answer.
 *
 * POST marks a set on the server. Only the first sitting of each form
 * counts; right or wrong per line is kept only if the person said yes
 * (`share`), never which option was tapped.
 */
export const dynamic = "force-dynamic";

const feature = { name: "The listening check", toDo: "to keep your result" };
const noStore = { "cache-control": "no-store" };

export async function GET(request: Request, context: { params: Promise<{ domain: string }> }) {
  const { domain } = await context.params;
  // The request's course (A06): its own sector checks, stored under its id.
  const course = routeCourse(request);
  const forms = courseData(course.id).bank.listening.get(domain);
  if (!forms) return Response.json({ available: false }, { status: 404, headers: noStore });
  const needed = forms.A.length + forms.B.length;
  if (!dbConfigured()) return Response.json({ available: true, ready: false, recorded: 0, needed }, { headers: noStore });
  const status = await listeningStatus(run, course.id, forms, machineMayRead(courseData(course.id).pack)).catch(() => null);
  if (!status) return Response.json({ available: true, ready: false, recorded: 0, needed }, { headers: noStore });
  const { ready: both, machine, recorded, voices } = status;
  const form = new URL(request.url).searchParams.get("form");
  // Both sets heard or neither: a «before» that could not be followed by its «after» measures nothing.
  if (!both || !isCheckForm(form)) return Response.json({ available: true, ready: both, recorded, needed, size: forms.A.length }, { headers: noStore });

  const who = await requireActor(feature);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status, headers: noStore });
  const set = setFor(who.actorId, form);
  if (machine)
    return Response.json({ available: true, ready: true, form, size: forms[set].length, lines: forms[set].map((item) => ({ say: item.said, options: item.options })) }, { headers: noStore });
  const voiced = voicedSet(forms[set], voices);
  if (!voiced.ready) return Response.json({ available: true, ready: false, recorded, needed }, { headers: noStore });
  return Response.json(
    {
      available: true,
      ready: true,
      form,
      size: forms[set].length,
      lines: forms[set].map((item, i) => ({ audio: `/api/review/recording/${voiced.audio[i]}`, options: item.options })),
    },
    { headers: noStore },
  );
}

export async function POST(request: Request, context: { params: Promise<{ domain: string }> }) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503, headers: noStore });
  const allowed = await allow(progressSync, request, "check");
  if (!allowed.allowed) return tooMany(allowed);
  const who = await requireActor(feature);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status, headers: noStore });

  const { domain } = await context.params;
  // The request's course (A06): its own sector checks, stored under its id.
  const course = routeCourse(request);
  const forms = courseData(course.id).bank.listening.get(domain);
  if (!forms) return Response.json({ error: "no listening check for this sector" }, { status: 404, headers: noStore });
  const body = (await request.json().catch(() => null)) as { form?: unknown; picks?: unknown; replays?: unknown; share?: unknown } | null;
  if (!isCheckForm(body?.form) || !Array.isArray(body?.picks) || body.picks.length > 50) return Response.json({ error: "bad form" }, { status: 400, headers: noStore });
  const form: CheckForm = body.form;
  const set = setFor(who.actorId, form);
  const items = forms[set];
  const marked = markListening(items, body.picks);
  const replays = typeof body.replays === "number" && Number.isInteger(body.replays) ? Math.max(0, Math.min(items.length, body.replays)) : 0;

  const before = (await checksOf(run, course.id, [who.actorId], domain)).get(who.actorId) ?? [];
  const counted = !before.some((s) => s.kind === "listen" && s.form === form);
  if (counted)
    await saveCheck(run, {
      actorId: who.actorId,
      course: course.id,
      domain,
      form,
      score: marked.right,
      total: marked.total,
      kind: "listen",
      variant: set,
      replays,
      ...(body.share === true ? { correct: marked.correct } : {}),
    });
  // Now, and only now, the lines as they were said: the answers, to learn from.
  return Response.json(
    { score: marked.right, total: marked.total, correct: marked.correct, answers: items.map((i) => i.answer), said: items.map((i) => i.said), counted },
    { headers: noStore },
  );
}
