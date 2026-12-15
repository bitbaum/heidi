import { caller } from "../../../../../lib/domain/groups/session.ts";
import { mayPost } from "../../../../../lib/domain/groups/rules.ts";
import { groupById, membersOf } from "../../../../../lib/domain/groups/store.ts";
import { allow, groupWrite, tooMany } from "../../../../../lib/domain/limits.ts";
import { UUID } from "../../../../../lib/http/ids.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ member, reason?, note?, block? }`: report another member of this
 * group to the team, block them, or both (`social/moderation.ts`). A report
 * goes to the owner's queue with that member's last lines here; a block
 * hides each one's messages from the other, here and at every Stammtisch.
 *
 *   200 `{ reported, blocked }` · 400 `bad` · 404 a stranger, or a member who is gone
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const allowed = await allow(groupWrite, request, "group-report");
  if (!allowed.allowed) return tooMany(allowed);
  const who = await caller();
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  const { id } = await params;
  if (!UUID.test(id)) return Response.json({ error: "No such group." }, { status: 404 });
  const group = await groupById(id);
  if (!group || !mayPost(await membersOf(group.id), who.actorId)) return Response.json({ error: "No such group." }, { status: 404 });
  const body = (await request.json().catch(() => null)) as { member?: unknown; reason?: unknown; note?: unknown; block?: unknown } | null;
  const [{ run }, { reportGroupMember }] = await Promise.all([import("../../../../../lib/db/run.ts"), import("../../../../../lib/domain/social/moderation.ts")]);
  const result = await reportGroupMember(run, { groupId: group.id, reporterId: who.actorId, member: body?.member, reason: body?.reason, note: body?.note, block: body?.block }, Date.now());
  if (!result.ok) return Response.json({ error: result.error }, { status: result.error === "gone" ? 404 : 400 });
  return Response.json({ reported: result.reported, blocked: result.blocked });
}
