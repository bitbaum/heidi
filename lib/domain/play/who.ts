import { dbConfigured } from "../../db/index.ts";
import { publicName } from "../public-name.ts";

const SESSION_COOKIE = /session_token=/;

/**
 * The name of a signed-in player, the one other people already see on a
 * group or a round (`publicName`: never the email). Null for somebody signed
 * out, who plays under the nickname they typed. No account is ever needed.
 *
 * Skipped without a session cookie, so a signed-out player costs no session
 * lookup at all.
 */
export async function signedInName(request: Request): Promise<string | null> {
  if (!SESSION_COOKIE.test(request.headers.get("cookie") ?? "")) return null;
  return currentName();
}

/** The same, for a page, which has no request object: `auth()` reads the cookie itself. */
export async function currentName(): Promise<string | null> {
  if (!dbConfigured()) return null;
  try {
    const { auth, authEnabled } = await import("../../auth/index.ts");
    if (!authEnabled) return null;
    const session = await auth();
    return session?.actorId ? publicName(session.user?.name, session.actorId) : null;
  } catch {
    return null;
  }
}
