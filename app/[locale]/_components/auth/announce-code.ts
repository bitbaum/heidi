/** The client of the sign-up page, told when a link request also sent a code (see `sign-up-code.tsx`). */

export type Result = { data?: unknown; error?: { status?: number; code?: string; message?: string } | null };

/** The slice of the auth client this needs; the real one satisfies it. */
export type CodeClient = {
  signIn: {
    magicLink: (args: { email: string; callbackURL?: string; errorCallbackURL?: string }) => Promise<Result>;
    emailOtp?: (args: { email: string; otp: string }) => Promise<Result>;
  };
};

/**
 * The client, with one difference: a link request that answers `{ code: true }`
 * tells `onCode` which address the code was sent to. Everything else is the
 * client itself.
 */
export function announceCode<C extends object>(client: C, onCode: (email: string) => void): C {
  return new Proxy(client, {
    get(target, key, receiver) {
      const value = Reflect.get(target, key, receiver);
      if (key !== "signIn" || typeof value !== "object" || value === null) return value;
      return new Proxy(value, {
        get(signIn, name, r) {
          const inner = Reflect.get(signIn, name, r);
          if (name !== "magicLink" || typeof inner !== "function") return inner;
          return async (args: { email: string }) => {
            const result = (await inner.call(signIn, args)) as Result;
            const data = result?.data;
            if (!result?.error && data && typeof data === "object" && (data as { code?: unknown }).code === true) onCode(args.email);
            return result;
          };
        },
      });
    },
  });
}

