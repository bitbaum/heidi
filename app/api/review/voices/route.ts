import { dbConfigured } from "../../../../lib/db/index.ts";
import { namedCourse } from "../../../../lib/course/route.ts";
import { courseData } from "../../../../lib/course/data.ts";
import { run } from "../../../../lib/db/run.ts";
import { voicesOf } from "../../../../lib/domain/review/recordings.ts";
import { sceneById } from "../../../../lib/situations/display.ts";

export const dynamic = "force-dynamic";

/**
 * GET /api/review/voices?scene=<id>[&course=<id>]: which lines of a scene a person has said
 * and somebody here has approved (`voicesOf`): ids to play, the line each
 * belongs to, and where the speaker said their dialect is from.
 *
 * Asked by the page after it has loaded, because a scene's page is built
 * ahead of time and a recording approved this afternoon is not in it. An
 * empty list is the answer for a scene nobody has said yet, for a scene that
 * does not exist and for a deployment without a database: the page then
 * shows the lines as it always has. The scene is the request's course's, or
 * the course the screen names (`namedCourse`: a challenge played in its own
 * course).
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const course = namedCourse(request, params.get("course"));
  const data = courseData(course.id);
  const none = () => Response.json({ voices: [] }, { headers: { "cache-control": "no-store" } });
  const scene = sceneById(params.get("scene") ?? "", data.scenes);
  if (!scene || !dbConfigured()) return none();
  try {
    const voices = await voicesOf(run, course.id, scene.id, scene.phrases.map((phrase) => phrase.target));
    return Response.json({ voices }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("[review] the voices of a scene could not be read", error instanceof Error ? error.name : "unknown");
    return none();
  }
}
