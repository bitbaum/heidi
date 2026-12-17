import { routeCourse } from "../../../../../lib/course/route.ts";
import { dbConfigured } from "../../../../../lib/db/index.ts";
import { run } from "../../../../../lib/db/run.ts";
import { notFound, ownerActor } from "../../../../../lib/domain/owner/session.ts";
import { knownPaths, resetRules, saveRules } from "../../../../../lib/domain/stammtisch/owner.ts";
import { changedRules, parseRulebook } from "../../../../../lib/domain/stammtisch/rulebook.ts";
import { readRules } from "../../../../../lib/domain/stammtisch/store.ts";
import { forgetRules } from "../../../../../lib/domain/stammtisch/wired.ts";

export const dynamic = "force-dynamic";

const PRIVATE = { "cache-control": "no-store" };

/**
 * The Stammtisch's rulebook (`lib/domain/stammtisch/rulebook.ts`), for the
 * owner's editor.
 *
 *   GET   `{ rules, changed }`: the rules in force, and which differ from the defaults
 *   POST  `{ changes: { "dialect.whenNot": "auto", … } }`: change those rules.
 *         All or nothing: 400 `invalid` with the paths when one value is not allowed.
 *         `{ reset: true }` puts every rule back to its default.
 *
 * A change holds for the next message at every table: a rule is read per
 * request and never copied onto a table.
 *
 * The rulebook of the owner's course (`routeCourse`): each course's tables
 * keep their own rules, and the editor edits the course its page is in.
 *
 * Owner only; anybody else gets 404. JSON only, so another site cannot make
 * the owner's browser send it with a plain form.
 */
export async function GET(request: Request) {
  if (!(await ownerActor())) return notFound();
  try {
    const rules = parseRulebook(dbConfigured() ? await readRules(run, routeCourse(request).id) : null);
    return Response.json({ rules, changed: changedRules(rules) }, { headers: PRIVATE });
  } catch (error) {
    console.error("[owner] the Stammtisch rules could not be read", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503, headers: PRIVATE });
  }
}

export async function POST(request: Request) {
  const owner = await ownerActor();
  if (!owner) return notFound();
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return Response.json({ error: "bad-request" }, { status: 415, headers: PRIVATE });
  }
  if (!dbConfigured()) return Response.json({ error: "no-database" }, { status: 503, headers: PRIVATE });
  const body = (await request.json().catch(() => null)) as { changes?: unknown; reset?: unknown } | null;
  const course = routeCourse(request).id;
  try {
    if (body?.reset === true) {
      const rules = await resetRules(run, course, owner, Date.now());
      forgetRules(course);
      return Response.json({ rules, changed: {} }, { headers: PRIVATE });
    }
    const changes = body?.changes && typeof body.changes === "object" && !Array.isArray(body.changes) ? (body.changes as Record<string, unknown>) : null;
    if (!changes || !knownPaths(changes)) return Response.json({ error: "bad-request" }, { status: 400, headers: PRIVATE });
    const result = await saveRules(run, course, changes, owner, Date.now());
    if (!result.ok) return Response.json({ error: "invalid", fields: result.invalid }, { status: 400, headers: PRIVATE });
    forgetRules(course);
    return Response.json({ rules: result.rules, changed: changedRules(result.rules) }, { headers: PRIVATE });
  } catch (error) {
    console.error("[owner] the Stammtisch rules could not be saved", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503, headers: PRIVATE });
  }
}
