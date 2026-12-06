"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AccountPanel,
  SignInForm,
  SignUpForm,
  type AuthClasses,
  type AuthLabels,
} from "@bitbaum/accountkit/auth/react";
import type { SignInMethods } from "@bitbaum/accountkit/auth";
import { authClient } from "@/lib/auth/client";
import { signUpClient } from "./sign-up-client";
import { ReauthNotice } from "./reauth-notice";
import type { Dictionary } from "@/lib/i18n";
import { SignUpCode } from "./sign-up-code";

/**
 * The fleet's account screens (@bitbaum/accountkit/auth/react) in Heidi's
 * look. The words come from lib/i18n/auth-labels.ts; the logic is the
 * package's, the same in every product.
 */
const CLASSES: Partial<AuthClasses> = {
  stack: "flex flex-col gap-4",
  field: "flex flex-col gap-1.5",
  label: "text-sm font-medium text-fg-primary",
  hint: "text-sm leading-relaxed text-fg-secondary",
  input:
    "min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
  // Black, like every other primary action: red is the isogloss and an error, not a button.
  button:
    "inline-flex min-h-11 items-center justify-center rounded-control bg-action px-5 text-sm font-semibold text-on-action transition-opacity hover:opacity-90 disabled:opacity-50",
  buttonQuiet:
    "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-5 text-sm font-medium text-fg-primary transition-colors hover:bg-surface-sunk disabled:opacity-50",
  notice: "rounded-control border border-border-subtle px-4 py-3 text-sm leading-relaxed text-fg-secondary",
  error: "text-sm text-status-negative",
  divider:
    "flex items-center gap-3 font-mono text-caption uppercase tracking-caps text-fg-muted before:h-px before:flex-1 before:bg-border-subtle after:h-px after:flex-1 after:bg-border-subtle",
  section: "flex flex-col gap-4 border-t border-border-subtle pt-8",
  sectionTitle: "font-heading text-lg font-semibold text-fg-primary",
  link: "break-all text-link underline underline-offset-4",
  check: "flex min-h-11 items-center gap-3 text-sm text-fg-secondary",
};

// A 44px target, not the 17px of its words (QA, 2026-12-02, /en/sign-in at 390px).
const textLink = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";

export function HeidiSignIn(props: {
  labels: AuthLabels;
  methods: SignInMethods;
  next: string;
  signInPath: string;
  signUpPath: string;
  initialError: boolean;
}) {
  return (
    <div data-chrome="account">
      <SignInForm
        client={authClient}
        classes={CLASSES}
        labels={props.labels}
        methods={props.methods}
        next={props.next}
        signInPath={props.signInPath}
        initialError={props.initialError}
        signUpLink={
          <Link prefetch={false} href={props.signUpPath} className={textLink}>
            {props.labels.createAccount}
          </Link>
        }
      />
    </div>
  );
}

export function HeidiSignUp(props: {
  labels: AuthLabels;
  methods: SignInMethods;
  next: string;
  signUpPath: string;
  signInPath: string;
}) {
  // The address a code was mailed to, once the link request says there is one.
  const [codeFor, setCodeFor] = useState<string | null>(null);
  const client = useMemo(() => signUpClient(authClient, setCodeFor), []);
  return (
    <div data-chrome="account" className="flex flex-col gap-4">
      <SignUpForm
        client={client}
        classes={CLASSES}
        labels={props.labels}
        methods={props.methods}
        next={props.next}
        signUpPath={props.signUpPath}
        signInLink={
          <Link prefetch={false} href={props.signInPath} className={textLink}>
            {props.labels.signIn}
          </Link>
        }
      />
      {/* After sending: the same code field as Sign in, under «we sent a link». */}
      {codeFor && (
        <SignUpCode client={authClient} email={codeFor} labels={props.labels} classes={CLASSES} next={props.next} signInPath={props.signInPath} />
      )}
    </div>
  );
}

export function HeidiAccount(props: {
  labels: AuthLabels;
  methods: SignInMethods;
  user: { name: string; email: string | null; emailVerified: boolean; role: string; twoFactorEnabled: boolean };
  linked: string[];
  accountPath: string;
  homePath: string;
  /** The words for «sign in again to confirm» under the delete control (`ReauthNotice`). */
  reauth: Dictionary["auth"]["reauth"];
}) {
  const { reauth, ...panel } = props;
  return (
    <div data-chrome="account">
        <AccountPanel client={authClient} classes={CLASSES} {...panel} />
        <ReauthNotice t={reauth} accountPath={props.accountPath} />
    </div>
  );
}
