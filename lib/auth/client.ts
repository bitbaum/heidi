"use client";

import { createAuthClient } from "better-auth/react";
import { authClientPlugins } from "@bitbaum/accountkit/auth/client";
import { REAUTH_EVENT, reauthFetchOptions } from "./reauth.ts";

/**
 * The browser half of accounts. Talks only to this origin (/api/auth).
 *
 * One hook on failed requests: a delete refused because the session is too old
 * is announced, so the account page can offer to sign in again (`reauth.ts`).
 */
export const authClient = createAuthClient({
  plugins: authClientPlugins(),
  fetchOptions: reauthFetchOptions(() => window.dispatchEvent(new Event(REAUTH_EVENT))),
});
