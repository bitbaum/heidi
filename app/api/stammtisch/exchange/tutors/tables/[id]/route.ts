import { stammtischWrite } from "../../../../../../../lib/domain/limits.ts";
import { body, failed, PRIVATE, refuse, tutorsGate, who } from "../../../../../../../lib/domain/exchange/http.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ action }` on a tutor's table. 404 while tutors are off.
 *   `request`                 a learner asks for a seat
 *   `accept` | `decline`      the tutor answers a learner (`learner`: their public id)
 *   `open`                    the tutor opens the private Stammtisch table: `{ stammtischId }`
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const off = await tutorsGate();
  if (off) return off;
  const { id } = await params;
  const me = await who(request, stammtischWrite, "stammtisch-write");
  if (me instanceof Response) return me;
  const { action, learner } = await body(request);
  try {
    const [{ run }, tutors] = await Promise.all([import("../../../../../../../lib/db/run.ts"), import("../../../../../../../lib/domain/exchange/tutors.ts")]);
    const now = Date.now();
    if (action === "request" || action === "accept" || action === "decline") {
      const result = action === "request" ? await tutors.requestSeat(run, me.actorId, id, now) : await tutors.decideSeat(run, me.actorId, id, learner, action === "accept", now);
      return result.ok ? Response.json({ ok: true }, { headers: PRIVATE }) : refuse(result.error, result.error === "gone" ? 404 : result.error === "suspended" ? 403 : 400);
    }
    if (action === "open") {
      const [{ currentRules }, { idleMs }, { routeCourse }] = await Promise.all([
        import("../../../../../../../lib/domain/stammtisch/wired.ts"),
        import("../../../../../../../lib/domain/stammtisch/table.ts"),
        import("../../../../../../../lib/course/route.ts"),
      ]);
      // In the tutor's course: its tables are that course's (A06).
      const course = routeCourse(request).id;
      const result = await tutors.openTable(run, me.actorId, id, now, idleMs(await currentRules(course)), course);
      return result.ok ? Response.json({ stammtischId: result.stammtischId }, { headers: PRIVATE }) : refuse(result.error, result.error === "gone" ? 404 : 400);
    }
    return refuse("bad", 400);
  } catch (error) {
    return failed("seat", error);
  }
}
