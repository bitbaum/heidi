/**
 * Deleting an account needs a session that is still fresh. With an older one
 * the server answers 400 `SESSION_EXPIRED`, and the person was left at that:
 * a sentence about safety and no way on (QA, 2026-12-06). The way on is to
 * sign in again and come back to the same step, so this names that case, once,
 * for the client that sees the answer and the page that offers the way.
 *
 * Only the delete request. The other things a fresh session guards (a new
 * password, a new address) keep the account screens' own sentence: coming
 * back from sign-in they have no single step to come back to.
 */

/** Announced on `window` when a delete was refused for an old session. */
export const REAUTH_EVENT = "heidi:sign-in-again";

/** `?confirm=delete` on the account page: the person is back from signing in again. */
export const REAUTH_PARAM = "confirm";
export const REAUTH_DELETE = "delete";

export type AuthFailure = { url?: string | null; status?: number | null; code?: string | null };

/** Is this the delete request refused because the session is no longer fresh? */
export function needsSignInAgain(failure: AuthFailure): boolean {
  if (failure.code !== "SESSION_EXPIRED") return false;
  if (failure.status !== undefined && failure.status !== null && failure.status !== 400 && failure.status !== 401) return false;
  let path = failure.url ?? "";
  try {
    path = new URL(path, "https://x.invalid").pathname;
  } catch {
    // keep it as written
  }
  return /\/delete-user\/?$/.test(path);
}

/** Where sign-in leads back to: the account page, at the delete step. */
export function reauthReturn(accountPath: string): string {
  return `${accountPath}${accountPath.includes("?") ? "&" : "?"}${REAUTH_PARAM}=${REAUTH_DELETE}`;
}

/** Did the person just come back from signing in again to delete? */
export function cameBackToDelete(search: string): boolean {
  return new URLSearchParams(search).get(REAUTH_PARAM) === REAUTH_DELETE;
}

/**
 * The auth client's own error hook (`createAuthClient({ fetchOptions })`): it
 * sees every failed request and changes none. The caller still gets its error;
 * this only says "sign in again" when that is what the failure means. A hook,
 * not a wrapper: the client is a chain of proxies over functions and wrapping
 * it has broken it before (DHE-20).
 */
export function reauthFetchOptions(announce: () => void) {
  return {
    onError: (context: { request?: { url?: unknown }; response?: { url?: string; status?: number }; error?: { code?: unknown; status?: number } }) => {
      const code = typeof context.error?.code === "string" ? context.error.code : null;
      const url = context.request?.url ? String(context.request.url) : (context.response?.url ?? null);
      if (needsSignInAgain({ url, status: context.error?.status ?? context.response?.status ?? null, code })) announce();
    },
  };
}
