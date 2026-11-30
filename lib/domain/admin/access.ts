import { dbConfigured } from "../../db/index.ts";
import { claimFirstAdmin as claim, managerOf, type ManagerRole, type SessionUser } from "./people.ts";

/**
 * Who is calling, if they may enter the back office.
 *
 * THE ROLE DECIDES (`users.role`); the rule is the package's (`managerOf`,
 * `@bitbaum/accountkit/auth/managers`). Heidi's two older ways in (the env,
 * the owner mail: `isBootstrapAdmin` in `people.ts`) count ONLY WHILE NO
 * ADMIN EXISTS, which the package checks itself.
 *
 * Read-only: this runs in the header of every page. Turning the first admin's
 * old way in into the role is `claimFirstAdmin`, called from the back office.
 */
export type Caller = { userId: string; actorId: string; role: ManagerRole; name: string | null; email: string | null };

async function sessionUser(): Promise<SessionUser | null> {
  if (!dbConfigured()) return null;
  const { authEnabled, getSession } = await import("../../auth/index.ts");
  if (!authEnabled) return null;
  const session = await getSession();
  return session ? (session.user as SessionUser) : null;
}

export async function caller(): Promise<Caller | null> {
  const user = await sessionUser();
  const manager = await managerOf(user);
  if (!user || !manager) return null;
  return { userId: user.id, actorId: user.actorId, role: manager.role, name: user.name ?? null, email: user.email ?? null };
}

/** The first admin's old way in becomes the role, once. Called when they open the back office. */
export async function claimFirstAdmin(): Promise<void> {
  await claim(await sessionUser());
}
