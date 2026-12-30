import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuthRuntime } from "@bitbaum/accountkit/auth/next";
import { isDeliverable } from "@bitbaum/accountkit/auth";
import { dbConfigured, getDb } from "../db/index.ts";
import { run } from "../db/run.ts";
import { authSite, heidiAuthMailer } from "./mail.ts";
import { publicName } from "../domain/public-name.ts";
import { signInPath } from "./paths.ts";
import { PREVIEW_COOKIE } from "../course/preview-pass.ts";
import { ACTIVE_COURSE } from "../course/registry.ts";
import { routeCourse } from "../course/route.ts";

/**
 * Accounts for Heidi — the same account system as every fleet product
 * (@bitbaum/accountkit/auth). A learner registers here with an email and a
 * password, a sign-in link or a passkey; "Continue with OrangeCat" is one
 * button among them, never a requirement.
 *
 * Heidi's rows were keyed on the OrangeCat actor id before it had accounts.
 * `legacyIdentityProvider` keeps it that way for everyone whose first way in
 * was OrangeCat, so their groups, conversations and progress stay theirs with
 * no data migration. Everyone else is their account id.
 */
export { authSite };
export const authMail = heidiAuthMailer();
export const mailConfigured = () => authMail.configured;

export const { GET, POST, getSession, requireUser, authStatus, getAuth } =
  createAuthRuntime({
    site: authSite,
    mail: authMail,
    isDatabaseConfigured: () => dbConfigured(),
    getDatabase: () => getDb(),
    legacyIdentityProvider: "orangecat",
    identify: "clear",
    heteronyms: { run },
    onAuthEvent: async (event) => {
      const { recordAccessEvent } = await import("./access-events.ts");
      await recordAccessEvent(event, await signUpCourse());
    },
    // A care team joins together, on one Wi-Fi: five an hour stopped it at the sixth person.
    arrivalsPerHour: 40,
    // The funnel's `signup_done` (`domain/metrics/sign-up.ts`): counted once per person, never blocking the sign-in.
    onAccountCreated: async (account) => {
      const { countSignUp } = await import("../domain/metrics/sign-up.ts");
      await countSignUp(account, await signUpCourse());
    },
  });

/** The course the account was made in: the sign-up request's own, as any route reads it (`routeCourse`). */
async function signUpCourse(): Promise<string> {
  try {
    return routeCourse({ headers: await headers() }).id;
  } catch {
    return ACTIVE_COURSE.id;
  }
}

/** Kept for the route file: `export const { GET, POST } = handlers`. */
export const handlers = { GET, POST };

/**
 * False when this deployment has no database or no session secret. The UI
 * then hides the sign-in control rather than offering one that cannot work.
 */
export const authEnabled = authStatus().ready;

/**
 * The signed-in person as the rest of Heidi reads them. `actorId` is the id
 * every row uses. An address that cannot receive mail (one invented for a
 * person who came in through OrangeCat) is never passed on as an email.
 */
type Signed = {
  actorId: string;
  /** `verified`: the address is deliverable and was confirmed (a tutor needs it, `exchange/tutors.ts`). */
  user: { name: string | null; email: string | null; image: string | null; verified: boolean };
};

/**
 * ONE SESSION READ PER REQUEST. A route asks who is calling more than once
 * (the rate limit, then the handler; the pass, then the handler), and each
 * ask was a query. Next hands every `headers()` call of one request the same
 * object, so the answer is kept against that object: no clock, no token, and
 * nothing that outlives the request, so a sign-out is seen by the very next
 * one.
 */
const SESSIONS = new WeakMap<object, Promise<Signed | null>>();

export async function auth(): Promise<Signed | null> {
  const request = await headers();
  let found = SESSIONS.get(request);
  if (!found) {
    found = readSession();
    SESSIONS.set(request, found);
  }
  return found;
}

async function readSession(): Promise<Signed | null> {
  const session = await getSession();
  if (!session) return null;
  const { user } = session;
  return {
    actorId: user.actorId,
    user: {
      name: user.name || null,
      email: isDeliverable(user.email) ? user.email : null,
      image: user.image ?? null,
      verified: isDeliverable(user.email) && (user as { emailVerified?: unknown }).emailVerified === true,
    },
  };
}

/** Whether somebody already signs in with this address. */
export async function hasAccount(email: string): Promise<boolean> {
  return Boolean(await (await getAuth().$context).internalAdapter.findUserByEmail(email.toLowerCase()));
}

/**
 * An account for somebody who has just shown that an address is theirs (they
 * opened the link we mailed to it), and signed in: what the email sign-in
 * link does, without a second mail. ONLY A NEW ACCOUNT: a mailed link that
 * works for two weeks and may be forwarded must never open one that exists,
 * so that answers null and the caller sends them to the sign-in page.
 *
 * For a server action: the session cookie is set on its answer.
 */
export async function signInProven(who: { email: string; name: string }): Promise<{ actorId: string; displayName: string } | null> {
  const email = who.email.toLowerCase();
  if (await hasAccount(email)) return null;
  const { internalAdapter } = await getAuth().$context;
  const token = randomBytes(24).toString("base64url");
  // The record the magic-link plugin writes itself; spent in the next line.
  await internalAdapter.createVerificationValue({ identifier: `magic-link:${token}`, value: JSON.stringify({ type: "magic-link", email, name: who.name }), expiresAt: new Date(Date.now() + 60_000) });
  const api = getAuth().api as unknown as { magicLinkVerify(input: { query: { token: string }; headers: Headers }): Promise<{ user: { id: string } }> };
  const { user } = await api.magicLinkVerify({ query: { token }, headers: new Headers(await headers()) });
  return { actorId: user.id, displayName: publicName(who.name, user.id) };
}

export async function signIn(
  _provider: string,
  options: { redirectTo: string },
): Promise<never> {
  redirect(signInPath(options.redirectTo));
}

/**
 * End the session and go where the caller asked. An admin's preview pass
 * (`course/preview-pass.ts`) ends with it: the next person on this device
 * sees the site everybody sees.
 */
export async function signOut(options: { redirectTo: string }): Promise<never> {
  try {
    await getAuth().api.signOut({ headers: await headers() });
  } catch {
    // Already signed out, or accounts unavailable: either way, go on.
  }
  (await cookies()).delete({ name: PREVIEW_COOKIE, path: "/" });
  redirect(options.redirectTo);
}
