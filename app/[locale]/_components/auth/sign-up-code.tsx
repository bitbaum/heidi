"use client";

import { useState, type FormEvent } from "react";
import { authErrorText, DEFAULT_AUTH_LABELS, type AuthClasses, type AuthLabels } from "@bitbaum/accountkit/auth/react";

/**
 * The six-digit code of the sign-in mail, on the page that follows
 * «Create account → send me a link».
 *
 * The mail of a created account carries the same code as a sign-in one, and
 * the code works on another device, but `SignUpForm` (accountkit) ignores the
 * `{ code: true }` the link request answers and shows only «we sent a link».
 * This puts the field `SignInForm` shows (same id, same labels, same
 * `signIn.emailOtp` call, so the same server-side limits) under that notice.
 * It is a stop-gap for the package's own gap: when accountkit's `SignUpForm`
 * shows the field itself, this file and `sign-up-client.ts` go.
 */

type Result = { data?: unknown; error?: { status?: number; code?: string; message?: string } | null };

/** The slice of the auth client the field needs; the real one satisfies it. */
export type CodeClient = {
  signIn: {
    emailOtp?: (args: { email: string; otp: string }) => Promise<Result>;
  };
};

export function SignUpCode({
  client,
  email,
  labels,
  classes,
  next,
  signInPath,
}: {
  client: CodeClient;
  email: string;
  labels: AuthLabels;
  classes: Partial<AuthClasses>;
  next: string;
  signInPath: string;
}) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!client.signIn.emailOtp) return null;

  async function verify(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const { data, error: e } = await client.signIn.emailOtp!({ email, otp: code.replace(/\s+/g, "") });
    if (e) {
      setError(authErrorText(labels, e as never));
      setBusy(false);
      return;
    }
    // An existing account with a second factor finishes on sign-in, as the package's own sign-up does for Lightning.
    if (data && typeof data === "object" && (data as { twoFactorRedirect?: unknown }).twoFactorRedirect) {
      window.location.assign(`${signInPath}${signInPath.includes("?") ? "&" : "?"}twoFactor=1&next=${encodeURIComponent(next)}`);
      return;
    }
    window.location.assign(next);
  }

  return (
    <form onSubmit={verify} className={classes.stack}>
      <div className={classes.field}>
        <label htmlFor="acct-sign-in-code" className={classes.label}>
          {labels.codePrompt ?? DEFAULT_AUTH_LABELS.codePrompt}
        </label>
        <input
          id="acct-sign-in-code"
          className={classes.input}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]*"
          maxLength={7}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
        />
      </div>
      {error && (
        <p role="alert" className={classes.error}>
          {error}
        </p>
      )}
      <button type="submit" className={classes.button} disabled={busy}>
        {labels.signInWithCode ?? DEFAULT_AUTH_LABELS.signInWithCode}
      </button>
    </form>
  );
}
