import Link from "next/link";
import { connection } from "next/server";
import { auth, authStatus, signIn, signOut } from "@/lib/auth";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { accountMenu, href } from "@/lib/i18n/routes";
import { afterSignIn } from "@/lib/domain/preferences/language";
import { planWordsOf } from "@/lib/pay/plan-badge";
import { planFactsOf } from "@/lib/pay/plan-standing";
import { PlanBadgeLive } from "../plan-badge/plan-badge-live";
import { AccountMenu } from "./account-menu";

/**
 * Sign in, or a way into your own space.
 *
 * A server component using server actions, so signing in and out need no
 * client JavaScript at all — which matters here because this is the one
 * control that must work on a bad phone connection on a tram. Signed in, the
 * menu around it is a client component and the sign-out form is passed into it
 * as a slot: a client component cannot render a server component as a child,
 * but it can render one it was handed.
 *
 * When OrangeCat is not configured the control renders nothing rather than a
 * button that dead-ends at the code exchange.
 *
 * WHERE IT RENDERS: the top-right corner of the bar, at every width, signed
 * in or out. "Log out" and "sign in" are the controls people look for without
 * being told where they are. The settings link a signed-out phone has no room
 * for in the bar is an entry of the menu itself (`OWN_MENU` in `routes.ts`),
 * so this control has one slot and the dropdown exists once in the document.
 */
export async function AccountControl({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  /*
    REQUEST TIME, ALWAYS — the bug `app/[locale]/page.tsx` fixed for itself,
    fixed here for every page, because this control is in the layout.

    `authEnabled` is a constant read when the module loads. A build without
    BETTER_AUTH_SECRET (CI, a laptop) therefore skipped `auth()`, touched no
    request API, and Next PRERENDERED every page with no sign-in control in
    the bar at all. The box builds with the secret, so production was dynamic
    and correct — and every browser audit measured a header production does
    not serve. That is how a signed-out French header 10px too wide shipped
    (see `site-header.tsx`). Waiting for the request makes the page the same
    in every build, and reading the status here makes it the server's answer,
    not the build's.
  */
  await connection();
  if (!authStatus().ready) return null;

  const session = await auth();

  // Signed out: sign-in is in the bar at every width — see `SignInCorner`.
  if (!session?.actorId) return <SignInCorner locale={locale} dict={dict} />;

  const { caller } = await import("@/lib/domain/admin/access");
  const [manager, planFacts] = await Promise.all([caller().catch(() => null), planFactsOf(session.actorId)]);

  return (
    <AccountMenu
      name={session.user?.name}
      email={session.user?.email}
      image={session.user?.image}
      t={{ account: dict.auth.account, signedInAs: dict.auth.signedInAs, nameAsk: dict.auth.nameAsk, nameSave: dict.auth.nameSave }}
      themeT={dict.settings.theme}
      items={[
        ...accountMenu().map((entry) => ({
          key: entry.key,
          href: href(locale, entry.segment),
          label: dict.nav[entry.key],
          description: dict.auth.menu[entry.key],
        })),
        // The way into the back office is in the product (fleet AGENTS.md,
        // "The back office"): whoever may manage sees it here, nobody else does.
        ...(manager ? [{ key: "manage", href: `/${locale}/manage`, label: dict.auth.manage, description: dict.auth.manageHint }] : []),
      ]}
      signOutSlot={<SignOutButton locale={locale} dict={dict} />}
      planSlot={<PlanBadgeLive facts={planFacts} words={planWordsOf(dict)} locale={locale} upgradeHref={href(locale, "plans")} layout="stack" />}
    />
  );
}

/**
 * Sign-in, in the corner, at every width.
 *
 * IT USED TO VANISH BELOW 1024px. Signed out, the bar showed sign-in only from
 * `lg` up; on every phone AND every tablet it lived inside the menu sheet, one
 * tap and a scroll away from anyone looking for it — while a signed-in reader
 * had their avatar in the corner at every width. Reported from a phone: "log in
 * log out should be easier on the mobile version".
 *
 * The old reason was a real measurement — a gear plus a labelled button plus
 * the wordmark, the language switcher and the menu do not fit in 320px — and
 * the answer was a SMALLER control, not a hidden one. Below `lg` this is a
 * 44px person icon in exactly the slot the avatar takes once you are signed in:
 * the universal account affordance, and the same place either way. From `lg`
 * it is the labelled button beside the settings gear, as before.
 *
 * The icon carries its name (`aria-label`, and `title` for a pointer), so it is
 * never announced as just "button".
 */
function SignInCorner({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <div className="flex items-center gap-2">
      <Link
        prefetch={false}
        href={href(locale, "settings")}
        aria-label={dict.nav.settings}
        title={dict.nav.settings}
        // shrink-0: in French the header's longer words squeezed it to 39px wide (header audit, 2026-12-14).
        className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-control text-fg-secondary transition-colors hover:text-fg-primary lg:inline-flex"
      >
        <GearIcon />
      </Link>
      <form
        action={async () => {
          "use server";
          await signIn("orangecat", { redirectTo: afterSignIn(href(locale, "portal")) });
        }}
      >
        <button
          type="submit"
          aria-label={dict.auth.signIn}
          title={dict.auth.signIn}
          className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-control text-sm font-medium text-fg-primary transition-colors hover:bg-surface-sunk lg:border lg:border-border-subtle lg:px-3 lg:hover:border-border-strong"
        >
          {/* No box on a phone: a plain glyph in the slot the avatar takes once
              you are signed in. From `lg` it is the labelled button. */}
          <PersonIcon />
          {/* At most 4.5rem, never narrower than its longest word (min-width
              wins over max-width): «Se connecter» takes two lines, as it does
              live, so the French bar keeps all but one entry; «Anmelden» and
              a one-word label like «S'annunziar» stay on one line with the
              padding whole (measured 2026-12-18, real fonts). */}
          <span className="sr-only lg:not-sr-only lg:max-w-18 lg:min-w-min">{dict.auth.signIn}</span>
        </button>
      </form>
    </div>
  );
}

function PersonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 4.6 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 11.5 4a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9 2 2 0 1 1 0 4z" />
    </svg>
  );
}

/** The sign-out button. In the account menu, and on the portal page itself. */
export async function SignOutButton({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  await connection();
  if (!authStatus().ready) return null;
  return (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: href(locale, "") });
      }}
    >
      <button
        type="submit"
        className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent"
      >
        {dict.auth.signOut}
      </button>
    </form>
  );
}
