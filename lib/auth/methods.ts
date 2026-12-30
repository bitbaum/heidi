import { signInMethods } from "@bitbaum/accountkit/auth";

/** Heidi's audience signs in with the providers relevant to a language course. */
export function heidiSignInMethods(env: Record<string, string | undefined>, mailConfigured: boolean) {
  return signInMethods(env, mailConfigured, { hiddenProviders: ["github"] });
}
