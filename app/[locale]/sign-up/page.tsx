import { mailConfigured } from "@/lib/auth";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { heidiSignInMethods } from "@/lib/auth/methods";
import { authStatus, getSession } from "@/lib/auth";
import { joinedHome, safeReturn } from "@/lib/auth/paths";
import { chatAllowance } from "@/lib/domain/chat/allowance";
import { allowanceWords } from "@/lib/i18n/allowance";
import { getDictionary } from "@/lib/i18n";
import { authLabels } from "@/lib/i18n/auth-labels";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { PageHeader, Shell } from "../_components/shell/page-shell";
import { HeidiSignUp } from "../_components/auth/auth-screens";
import { pageMetadata } from "@/lib/config/seo";
import { SyncInformed } from "../_components/profile/sync-informed";
import { FunnelView } from "../_components/shared/funnel-view";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  return pageMetadata(raw, "sign-up", { title: authLabels(isLocale(raw) ? raw : DEFAULT_LOCALE).createAccount, noindex: true });
}

/** A new account in one step. No real name and no other product needed. */
export default async function SignUpPage({ params, searchParams }: Props) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  // Without a page to go back to, the new account lands on its dashboard and is greeted once.
  const next = safeReturn((await searchParams).next, joinedHome(locale));
  if (await getSession()) redirect(next);
  const dict = getDictionary(locale);
  // Somebody on a team's link came to take a seat: what an account gives a visitor is not their question, and one part of it (a daily number of answers) is not even their number.
  const forTeam = /^\/[a-z]+\/org\//.test(next);
  const labels = authLabels(locale);
  // The OrangeCat sentence promises a button; it is said only where the button is.
  const methods = heidiSignInMethods(process.env, mailConfigured());
  // The main reason to sign up since guests get two answers: said first, with the real numbers.
  const allowance = chatAllowance();
  const gains = allowance ? [allowanceWords(dict.auth, locale, allowance).gain, ...dict.auth.gains] : dict.auth.gains;
  return (
    <Shell>
      <FunnelView step="signup_view" />
      <PageHeader title={labels.createAccount} lead={methods.orangecat ? `${dict.auth.whyBody} ${dict.auth.whyShared}` : dict.auth.whyBody} />
      {/* WHY, BEFORE HOW. The lead says what an account costs (an address,
          nothing else); this says what it is for, each line a thing the
          product does for an account and not for a guest. */}
      {!forTeam && <section className="max-w-measure pt-8" aria-labelledby="gains" data-sign-up-gains>
        <h2 id="gains" className="kicker">{dict.auth.gainsTitle}</h2>
        <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
          {gains.map((gain) => (
            <li key={gain} className="flex gap-3 text-base leading-relaxed text-fg-primary">
              <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              <span className="min-w-0">{gain}</span>
            </li>
          ))}
        </ul>
      </section>}
      <div className="max-w-md py-10 sm:py-14">
        {authStatus().ready ? (
          <HeidiSignUp
            labels={labels}
            methods={methods}
            next={next}
            signUpPath={href(locale, "sign-up")}
            moreWays={dict.auth.moreWays}
            signInPath={`${href(locale, "sign-in")}?next=${encodeURIComponent(next)}`}
          />
        ) : (
          <p className="font-mono text-sm text-fg-muted">
            {dict.auth.unavailable}
          </p>
        )}
        {authStatus().ready && <p data-email-only className="mt-4 text-sm leading-relaxed text-fg-secondary">{dict.auth.emailOnly}</p>}
        {authStatus().ready && <SyncInformed line={dict.profile.sync.signIn} />}
      </div>
    </Shell>
  );
}
