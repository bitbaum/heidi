import { secretFrom } from "@bitbaum/accountkit/auth/server";

/**
 * The session secret, read the way the sign-in itself reads it:
 * `BETTER_AUTH_SECRET`, or `AUTH_SECRET` where a deployment still has the
 * older name.
 *
 * WHY ONE PLACE. The owner link and the unsubscribe token read
 * `BETTER_AUTH_SECRET` alone. The live server has `AUTH_SECRET`, so both
 * signed with nothing: every owner link was refused the minute it was opened
 * (2026-11-30, from the owner's phone), and every reminder mail failed before
 * it was sent, because the mail kit will not make an unsubscribe link without
 * a secret. Sign-in worked all along, because it reads both names.
 */
export function sessionSecret(env: NodeJS.ProcessEnv = process.env): string {
  return secretFrom(env);
}
