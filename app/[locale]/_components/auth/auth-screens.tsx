"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AccountPanel,
  OidcButtons,
  SignInForm,
  SignUpForm,
  authErrorText,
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
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-border-strong px-5 text-sm font-medium text-fg-primary transition-colors hover:bg-surface-sunk disabled:opacity-50",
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

/**
 * The way in for somebody new, in the order a newcomer reaches for:
 *
 *   1. an email address and a password (the package's form, with the OIDC
 *      buttons and Lightning taken out of it);
 *   2. Google, through the shared sign-in;
 *   3. OrangeCat, in view after them (a fold hid it from the people who use it);
 *   4. a Lightning wallet, folded under «More ways».
 *
 * The package's `SignUpForm` puts OrangeCat, the shared sign-in and Lightning
 * above the email form, and live that read «Continue with OrangeCat» first: a
 * word that means nothing to a care assistant, with email fourth (content
 * audit, 2026-12-17). It takes no order, so the order is composed here from
 * its own parts (`OidcButtons`). Lightning's own screen is not exported: it is
 * reached on the sign-in page, whose Lightning sign-in also makes an account,
 * exactly as the sign-up form's did. Upstream wish: an `order` on
 * `SignUpForm`, after which this goes back to one component.
 */
export function HeidiSignUp(props: {
  labels: AuthLabels;
  methods: SignInMethods;
  next: string;
  signUpPath: string;
  /** The sign-in page, with `?next=` already on it: the «Sign in» link. */
  signInPath: string;
  /** What the fold over the less common ways is called. */
  moreWays: string;
}) {
  // The address a code was mailed to, once the link request says there is one.
  const [codeFor, setCodeFor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const client = useMemo(() => signUpClient(authClient, setCodeFor), []);
  const { methods, labels } = props;
  const emailOnly: SignInMethods = { ...methods, orangecat: false, signin: false, github: false, lightning: false };
  const quick: SignInMethods = { ...emailOnly, signin: methods.signin, github: methods.github };
  const others: SignInMethods = { ...emailOnly, orangecat: methods.orangecat };
  // Where a failed OIDC round trip comes back to: the sign-in page itself, as the package sends it.
  const errorCallbackURL = `${props.signInPath.split("?")[0]}?error=oidc&next=${encodeURIComponent(props.next)}`;
  const onError = (e: Parameters<typeof authErrorText>[1]) => setError(authErrorText(labels, e) ?? labels.errors.generic);
  const oidc = (which: SignInMethods) => (
    <OidcButtons client={authClient} classes={CLASSES} labels={labels} methods={which} callbackURL={props.next} errorCallbackURL={errorCallbackURL} onError={onError} />
  );
  return (
    <div data-chrome="account" className="flex flex-col gap-4">
      <SignUpForm
        client={client}
        classes={CLASSES}
        labels={labels}
        methods={emailOnly}
        next={props.next}
        signUpPath={props.signUpPath}
        signInLink={
          <Link prefetch={false} href={props.signInPath} className={textLink}>
            {labels.signIn}
          </Link>
        }
      />
      {/* After sending: the same code field as Sign in, under «we sent a link». */}
      {codeFor && (
        <SignUpCode client={authClient} email={codeFor} labels={labels} classes={CLASSES} next={props.next} signInPath={props.signInPath} />
      )}
      {/* Every sign-in button stays in view, Google before OrangeCat:
          folded under «More ways», OrangeCat was a button the account journey
          (CI, 2026-12-17) and a returning OrangeCat member could not see. */}
      {(methods.signin || methods.github || methods.orangecat) && (
        <div className="flex flex-col gap-4" data-sign-up="quick">
          <p className={`m-0 ${CLASSES.divider}`}>{labels.listOr}</p>
          {(methods.signin || methods.github) && oidc(quick)}
          {methods.orangecat && oidc(others)}
        </div>
      )}
      {methods.lightning && (
        <details className="group" data-sign-up="more">
          <summary className={`${textLink} cursor-pointer list-none text-sm [&::-webkit-details-marker]:hidden`}>{props.moreWays}</summary>
          <div className="mt-3 flex flex-col gap-4">
            <Link prefetch={false} href={props.signInPath} className={CLASSES.buttonQuiet}>
              {labels.lightning?.withLightning}
            </Link>
          </div>
        </details>
      )}
      {error && <p className={`m-0 ${CLASSES.error}`} role="alert">{error}</p>}
    </div>
  );
}

export function HeidiAccount(props: {
  locale?: string;
  labels: AuthLabels;
  methods: SignInMethods;
  user: { name: string; email: string | null; emailVerified: boolean; role: string; twoFactorEnabled: boolean };
  linked: string[];
  accountPath: string;
  homePath: string;
  signInPath: string;
  /** The words for «sign in again to confirm» under the delete control (`ReauthNotice`). */
  reauth: Dictionary["auth"]["reauth"];
}) {
  const { reauth, locale, ...panel } = props;
  return (
    <div data-chrome="account">
        <AccountPanel
          client={authClient}
          classes={CLASSES}
          locale={locale}
          heteronyms={{ informal: true }}
          {...panel}
        />
        <ReauthNotice t={reauth} accountPath={props.accountPath} />
    </div>
  );
}
