import type { AuthClientLike } from "@bitbaum/accountkit/auth/react";

/**
 * What `SignUpForm` (accountkit) is handed on the create-account page: the
 * calls it makes, each reaching the real auth client when it is called, and
 * one difference: a link request that answers `{ code: true }` tells `onCode`
 * which address the code was sent to (see `sign-up-code.tsx`).
 *
 * A plain object, on purpose. better-auth's client is a chain of proxies over
 * functions (`typeof client.signIn` is "function"); wrapping it in a `Proxy`
 * of our own sent `fetch` a path proxy as its method, and «Email me a link»
 * failed live. Nothing here wraps, binds or `.call`s a member of the client.
 */
type SignIn = AuthClientLike["signIn"];

export function signUpClient(client: AuthClientLike, onCode: (email: string) => void): AuthClientLike {
  return {
    signIn: {
      email: (input: Parameters<SignIn["email"]>[0]) => client.signIn.email(input),
      social: (input: Parameters<SignIn["social"]>[0]) => client.signIn.social(input),
      magicLink: async (input: Parameters<SignIn["magicLink"]>[0]) => {
        const result = await client.signIn.magicLink(input);
        const data = result?.data as { code?: unknown } | null | undefined;
        if (!result?.error && data && typeof data === "object" && data.code === true) onCode(input.email);
        return result;
      },
    },
    signUp: { email: (input: Parameters<AuthClientLike["signUp"]["email"]>[0]) => client.signUp.email(input) },
    lightning: client.lightning,
  } as unknown as AuthClientLike;
}
