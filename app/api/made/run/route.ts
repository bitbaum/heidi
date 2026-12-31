import { courseData } from "../../../../lib/course/data.ts";
import { routeCourse } from "../../../../lib/course/route.ts";
import { allow, sceneRun, tooMany } from "../../../../lib/domain/limits.ts";
import { decodeMadeScene } from "../../../../lib/domain/made/made.ts";
import { madeRun } from "../../../../lib/domain/made/run.ts";
import { learnerLanguage } from "../../../../lib/domain/meaning/meaning.ts";
import { glossaryOf } from "../../../../lib/variety/gloss.ts";
import { glossLocales, loadGlosses } from "../../../../lib/variety/packs/glosses/index.ts";

export const dynamic = "force-dynamic";

/**
 * POST: the exercises of a conversation the learner has
 * (`lib/domain/made/run.ts`): `{ run, glosses }`. No model and nothing kept:
 * the engine and the course's word list are on the server, the conversation
 * is in the learner's record, and here the two meet.
 */
export async function POST(request: Request) {
  const allowed = await allow(sceneRun, request, "scene-run");
  if (!allowed.allowed) return tooMany(allowed);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const scene = decodeMadeScene(body?.scene);
  if (!scene?.written) return Response.json({ error: "bad-request" }, { status: 400 });
  const data = courseData(routeCourse(request).id);
  // The course's own words in it, in the language the conversation was explained in.
  const language = learnerLanguage(scene.locale, glossLocales(data.course.id));
  const glosses = language ? await loadGlosses(data.course.id, language).catch(() => null) : null;
  const made = madeRun(scene, data, glosses ? glossaryOf(glosses) : null);
  return made ? Response.json(made) : Response.json({ error: "bad-request" }, { status: 400 });
}
