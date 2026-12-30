import { mailConfigured } from "@/lib/auth";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isDeliverable } from "@bitbaum/accountkit/auth";
import { heidiSignInMethods } from "@/lib/auth/methods";
import { getAuth, getSession } from "@/lib/auth";
import { signInPath } from "@/lib/auth/paths";
import { getDictionary } from "@/lib/i18n";
import { authLabels } from "@/lib/i18n/auth-labels";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { PageHeader, Shell } from "../_components/shell/page-shell";
import { HeidiAccount } from "../_components/auth/auth-screens";
import { pageMetadata } from "@/lib/config/seo";
import { planWordsOf } from "@/lib/pay/plan-badge";
import { planFactsOf } from "@/lib/pay/plan-standing";
import { PlanBadgeLive } from "../_components/plan-badge/plan-badge-live";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  return pageMetadata(raw, "account", { title: getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE).auth.account, noindex: true });
}

/** Everything about one's own account: name, ways in, passkeys, two-step codes, leaving. */
export default async function AccountPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const session = await getSession();
  if (!session) redirect(signInPath(href(locale, "account")));
  const dict = getDictionary(locale);
  const accounts = await getAuth()
    .api.listUserAccounts({ headers: await headers() })
    .catch(() => [] as { providerId: string }[]);
  const user = session.user;
  const planFacts = await planFactsOf(user.actorId);
  return (
    <Shell>
      <PageHeader title={dict.auth.account} />
      <div className="max-w-xl py-10 sm:py-14">
        <section data-account="plan" className="mb-8 border-b border-border-subtle pb-6">
          <PlanBadgeLive facts={planFacts} words={planWordsOf(dict)} locale={locale} upgradeHref={href(locale, "plans")} />
        </section>
        <HeidiAccount
          locale={locale}
          // One sentence, not two: the panel's own line for an old session is
          // the page's «sign in again to confirm», and the button is under it.
          labels={{ ...authLabels(locale), errors: { ...authLabels(locale).errors, SESSION_EXPIRED: dict.auth.reauth.again } }}
          methods={heidiSignInMethods(process.env, mailConfigured())}
          user={{
            name: user.name ?? "",
            email: isDeliverable(user.email) ? user.email : null,
            emailVerified: Boolean(user.emailVerified),
            role: user.role ?? "customer",
            twoFactorEnabled: Boolean(user.twoFactorEnabled),
          }}
          linked={(accounts as { providerId: string }[]).map(
            (a) => a.providerId,
          )}
          reauth={dict.auth.reauth}
          accountPath={href(locale, "account")}
          signInPath={href(locale, "sign-in")}
          homePath={href(locale, "")}
        />
      </div>
    </Shell>
  );
}
