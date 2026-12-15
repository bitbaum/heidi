import { caller } from "../../../../../lib/domain/groups/session.ts";
import { mayPost } from "../../../../../lib/domain/groups/rules.ts";
import { groupById, membersOf, removeMember } from "../../../../../lib/domain/groups/store.ts";
import { allow, groupWrite, tooMany } from "../../../../../lib/domain/limits.ts";
import { UUID } from "../../../../../lib/http/ids.ts";

// Relative `.ts` imports, not the `@/*` alias: node's test runner exercises
// these handlers directly, and the alias only resolves inside Next's build.

export const dynamic = "force-dynamic";

/**
 * POST: the caller leaves the group (PRD T01). Their row stays with `left_at`
 * set (`removeMember`), so the thread still knows who wrote what, and the
 * invite link brings them back (`addMember` clears it and keeps `joined_at`,
 * so they read again from where they first joined).
 *
 * The organiser may leave too; the group goes on without anybody who can
 * hand out its link, which is the organiser's own choice to make.
 *
 *   200 `{ left: true }` · 404 for a stranger, as for a group that does not exist
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const allowed = await allow(groupWrite, request, "group-leave");
  if (!allowed.allowed) return tooMany(allowed);
  const who = await caller();
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  const { id } = await params;
  if (!UUID.test(id)) return Response.json({ error: "No such group." }, { status: 404 });
  const group = await groupById(id);
  if (!group || !mayPost(await membersOf(group.id), who.actorId)) return Response.json({ error: "No such group." }, { status: 404 });
  await removeMember(group.id, who.actorId);
  return Response.json({ left: true });
}
