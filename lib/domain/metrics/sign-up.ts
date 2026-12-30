import type { Run } from "../../db/run.ts";
import { appRun } from "./app-run.ts";
import { countFunnel } from "./funnel.ts";

/**
 * THE `signup_done` STEP, from accountkit's account hook.
 *
 * The hook fires as a sign-in method is attached, JUST BEFORE it is stored,
 * a first sign-up included; and once, with `none`, for a person created
 * without any method (an email sign-in link). It fires again when somebody
 * adds a password or a provider later. Only the first is a sign-up: the
 * person has no stored method yet, and was created in this very request.
 * A method added later meets either a stored one or a person who is older
 * than a request.
 */

/** The person and their first method are written by one request, milliseconds apart. */
const SAME_REQUEST_MS = 5_000;

export function isFirstSignUp(found: { userCreatedAt: Date | null; storedMethods: number; now: Date }): boolean {
  if (!found.userCreatedAt || found.storedMethods > 0) return false;
  const age = found.now.getTime() - found.userCreatedAt.getTime();
  return age >= -SAME_REQUEST_MS && age <= SAME_REQUEST_MS;
}

/**
 * Count a new account as `signup_done`, in the course it was made in. The
 * audience is `guest`: who the visitor was until this step, so it divides
 * by the guests' `signup_view`. Never throws: a sign-in never waits on a count.
 */
export async function countSignUp(account: { userId: string }, course: string, deps: { run?: Run; now?: Date } = {}): Promise<void> {
  try {
    const run = deps.run ?? (await appRun());
    if (!run) return;
    const [user] = await run(`select created_at from users where id = $1`, [account.userId]);
    const [stored] = await run(`select count(*)::int as n from accounts where user_id = $1`, [account.userId]);
    const first = isFirstSignUp({
      userCreatedAt: user ? new Date(user.created_at as string) : null,
      storedMethods: Number(stored?.n ?? 0),
      now: deps.now ?? new Date(),
    });
    if (first) {
      await countFunnel("signup_done", course, "guest", { run });
      const { notifyNewRegistration } = await import("../../mail/registration-alert.ts");
      await notifyNewRegistration(account.userId);
    }
  } catch (error) {
    console.error("[heidi/funnel] a sign-up could not be counted", { error: (error as Error).name });
  }
}
