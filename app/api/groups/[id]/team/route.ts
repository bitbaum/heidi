import { caller } from "../../../../../lib/domain/groups/session.ts";
import { organiserGroup } from "../../../../../lib/domain/groups/store.ts";
import { setFocus, teamInputs } from "../../../../../lib/domain/teams/store.ts";
import { teamCheck, teamOverview } from "../../../../../lib/domain/teams/overview.ts";
import { askableLines } from "../../../../../lib/domain/practice/situation-strength.ts";
import { routeCourse } from "../../../../../lib/course/route.ts";
import { courseData } from "../../../../../lib/course/data.ts";
import { allow, groupWrite, tooMany } from "../../../../../lib/domain/limits.ts";

// Relative `.ts` imports, not the `@/*` alias: node's test runner exercises
// these handlers directly, and the alias only resolves inside Next's build.

export const dynamic = "force-dynamic";

/**
 * The team overview — for the ORGANISER only, and only of members who chose
 * to share. Everyone else gets the same 404 as a group that does not exist.
 *
 * In the organiser's course (`routeCourse`, A06): the focus is one of its
 * areas, and readiness is counted against its questions, its checks and the
 * progress members keep in it.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const who = await caller();
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  const { id } = await params;
  const group = await organiserGroup(id, who.actorId);
  if (!group) return Response.json({ error: "No such group." }, { status: 404 });

  const data = courseData(routeCourse(request).id);
  const domain = data.domains.find((d) => d.id === group.focus);
  if (!domain) return Response.json({ focus: null, members: [] });
  const focus = domain.scenes.map((s) => s.id);
  const members = teamOverview(await teamInputs(group.id, who.actorId, data.course.id), focus, askableLines(data.bank.items), domain.id);
  return Response.json({ focus: domain.id, scenes: focus, members, check: teamCheck(members), hasCheck: data.bank.checks.has(domain.id) });
}

/** Make the group a team with a focus, or back into a study group (`null`). */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const allowed = await allow(groupWrite, request, "team-focus");
  if (!allowed.allowed) return tooMany(allowed);
  const who = await caller();
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  const { id } = await params;
  const group = await organiserGroup(id, who.actorId);
  if (!group) return Response.json({ error: "No such group." }, { status: 404 });

  let focus: unknown;
  try {
    focus = ((await request.json()) as { focus?: unknown })?.focus;
  } catch {
    return Response.json({ error: "Body must be valid JSON" }, { status: 400 });
  }
  if (focus !== null && !(typeof focus === "string" && courseData(routeCourse(request).id).domains.some((d) => d.id === focus))) {
    return Response.json({ error: "unknown focus" }, { status: 400 });
  }
  await setFocus(group.id, focus);
  return Response.json({ focus });
}
