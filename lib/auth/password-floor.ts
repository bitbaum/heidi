import { APIError, createAuthMiddleware } from "better-auth/api";
import type { BetterAuthPlugin } from "better-auth";

/**
 * A new password has at least eight characters.
 *
 * WHY HERE. The fleet's account package has one password rule for every
 * product, and its floor is one character: "don't make it hard" was applied
 * all the way down, so «a» was accepted as a password. Eight characters is
 * the floor the owner set, and nothing else is asked: no character classes,
 * no expiry, no meter.
 *
 * The package has no setting for its floor. It does take a product's own
 * plugins (`createAuthRuntime({ plugins })`), and this is one: it reads the
 * password on its way IN to the three places a password is made, and refuses
 * a short one with the package's own error code, so the package's forms show
 * the message in the reader's language. The right home for the number is the
 * package itself; when its floor is raised, this file goes.
 *
 * SIGNING IN IS NOT TOUCHED. An account made with a shorter password before
 * this still signs in with it: the check is on a NEW password only (sign-up,
 * change, reset, and a first password set on an account that had none).
 */
export const MIN_NEW_PASSWORD_LENGTH = 8;

/** Where a password is made, and the field it arrives in. */
const NEW_PASSWORD_AT: Readonly<Record<string, "password" | "newPassword">> = {
  "/sign-up/email": "password",
  "/change-password": "newPassword",
  "/reset-password": "newPassword",
  "/set-password": "newPassword",
};

/** Whether a new password is too short. Counted in characters as a person counts them, not in UTF-16 units. */
export function tooShort(password: unknown): boolean {
  return typeof password === "string" && [...password].length < MIN_NEW_PASSWORD_LENGTH;
}

export function passwordFloor(): BetterAuthPlugin {
  return {
    id: "heidi-password-floor",
    hooks: {
      before: [
        {
          matcher: (context) => typeof context.path === "string" && context.path in NEW_PASSWORD_AT,
          handler: createAuthMiddleware(async (ctx) => {
            const field = NEW_PASSWORD_AT[ctx.path];
            const body = ctx.body as Record<string, unknown> | undefined;
            if (field && tooShort(body?.[field])) {
              throw new APIError("BAD_REQUEST", { code: "PASSWORD_TOO_SHORT", message: "Password too short" });
            }
          }),
        },
      ],
    },
  };
}
