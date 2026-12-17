import { sessionSecret } from "../../../../lib/auth/secret.ts";
import { SITE_URL } from "../../../../lib/config/site.ts";
import { passCookieLine, passFor } from "../../../../lib/course/preview-pass.ts";
import { caller } from "../../../../lib/domain/admin/access.ts";

// Relative `.ts` imports, not the `@/*` alias: node's test runner exercises
// these handlers directly, and the alias only resolves inside Next's build.

export const dynamic = "force-dynamic";

/**
 * «Preview courses being written» (settings, admins only): this device may
 * choose every registered course, building ones included, for 30 days
 * (`lib/course/preview-pass.ts`). Nobody else's site changes.
 *
 * The role is checked HERE, on the server, from the session: the settings
 * page hides the switch from everybody else, but hiding is not the check.
 */

/** `Secure` on the live site; a local run on http keeps the cookie. */
const secure = () => SITE_URL.startsWith("https://");

const NOTHING = { "cache-control": "no-store" };

/** Turn the preview on: a new pass, for an admin only. Anybody else: 404, as if the route were not here. */
export async function POST() {
  const who = await caller().catch(() => null);
  if (who?.role !== "admin") return Response.json({ error: "Not found" }, { status: 404, headers: NOTHING });
  const pass = passFor(sessionSecret(), who.userId, Date.now());
  // No session secret long enough to sign with: no pass, rather than a forgeable one.
  if (!pass) return Response.json({ error: "Preview unavailable" }, { status: 503, headers: NOTHING });
  return new Response(null, {
    status: 204,
    headers: {
      ...NOTHING,
      "set-cookie": passCookieLine(pass, secure()),
      // The browser may hold a shared answer of the one-course site, kept
      // without regard to cookies (`/api/mastery/all`, public for an hour):
      // dropped now, so the first course chosen is not read from it.
      "clear-site-data": '"cache"',
    },
  });
}

/** Turn it off. Anybody may: clearing the cookie grants nothing, and a pass whose role is gone must still end. */
export async function DELETE() {
  return new Response(null, { status: 204, headers: { ...NOTHING, "set-cookie": passCookieLine(null, secure()) } });
}
