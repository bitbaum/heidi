import { notFound, ownerActor } from "../../../../../lib/domain/owner/session.ts";
import { tryMessage } from "../../../../../lib/domain/stammtisch/owner.ts";
import { parseRulebook, withRule } from "../../../../../lib/domain/stammtisch/rulebook.ts";
import { VARIETY } from "../../../../../lib/variety/active.ts";

export const dynamic = "force-dynamic";

const PRIVATE = { "cache-control": "no-store" };

/**
 * POST `{ text, changes, flag?, mouth?, readersFiltered?, alone?, heidiDown? }`:
 * what would happen to this message under the rulebook AS EDITED (`changes`
 * on top of the defaults the editor holds), before anything is saved.
 *
 * No table, no model, no row: the gate reads the message, and what Heidi
 * would have said is the owner's to pick (`stammtisch/owner.ts`).
 *
 * Owner only; anybody else gets 404.
 */
export async function POST(request: Request) {
  if (!(await ownerActor())) return notFound();
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "bad-request" }, { status: 400, headers: PRIVATE });
  let rules = parseRulebook(body.rules);
  const changes = body.changes && typeof body.changes === "object" && !Array.isArray(body.changes) ? (body.changes as Record<string, unknown>) : {};
  for (const [path, value] of Object.entries(changes)) rules = withRule(rules, path, value) ?? rules;
  return Response.json(tryMessage(rules, VARIETY, body), { headers: PRIVATE });
}
