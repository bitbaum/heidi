import { routeCourse } from "../../../../lib/course/route.ts";
import { courseData } from "../../../../lib/course/data.ts";
import { dbConfigured } from "../../../../lib/db/index.ts";
import { run } from "../../../../lib/db/run.ts";
import { requireActor } from "../../../../lib/domain/actor.ts";
import { isCheckForm, markCheck } from "../../../../lib/domain/check/forms.ts";
import { checksOf, saveCheck } from "../../../../lib/domain/check/store.ts";
import { allow, progressSync, tooMany } from "../../../../lib/domain/limits.ts";
import { answerOf } from "../../../../lib/domain/play/questions.ts";

// Relative `.ts` imports: node's test runner exercises these handlers directly.

export const dynamic = "force-dynamic";

const feature = { name: "The check", toDo: "to keep your result" };

/**
 * POST `{ form, picks }`: one form of a sector's check, handed in. The server
 * marks it (`markCheck`), keeps the score the FIRST time that form is sat,
 * and sends back the score and the right answers so the page can show them.
 *
 *   200 `{ score, total, correct, answers, counted }` — `counted` is false
 *       when this form was sat before and the first score stands
 *   400 bad form · 404 no check for this sector · 401 not signed in
 */
export async function POST(request: Request, context: { params: Promise<{ domain: string }> }) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  const allowed = await allow(progressSync, request, "check");
  if (!allowed.allowed) return tooMany(allowed);
  const who = await requireActor(feature);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });

  const { domain } = await context.params;
  // The request's course (A06): its own sector checks, stored under its id.
  const course = routeCourse(request);
  const forms = courseData(course.id).bank.checks.get(domain);
  if (!forms) return Response.json({ error: "no check for this sector" }, { status: 404 });
  const body = (await request.json().catch(() => null)) as { form?: unknown; picks?: unknown } | null;
  if (!isCheckForm(body?.form) || !Array.isArray(body?.picks) || body.picks.length > 50) return Response.json({ error: "bad form" }, { status: 400 });

  const items = forms[body.form];
  const marked = markCheck(items, body.picks);
  const before = (await checksOf(run, course.id, [who.actorId], domain)).get(who.actorId) ?? [];
  const counted = !before.some((s) => s.kind === "read" && s.form === body.form);
  if (counted) await saveCheck(run, { actorId: who.actorId, course: course.id, domain, form: body.form, score: marked.right, total: marked.total });
  return Response.json({ score: marked.right, total: marked.total, correct: marked.correct, answers: items.map(answerOf), counted });
}
