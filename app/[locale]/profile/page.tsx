import type { Metadata } from "next";
import { auth, authEnabled } from "@/lib/auth";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { BACK_PARAM, closeTarget } from "@/lib/domain/practice/sitting";
import { profileKit } from "../_components/profile/profile-kit";
import { ProfileSetup } from "../_components/profile/setup";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "profile", { title: dict.profile.setupTitle, noindex: true });
}

/**
 * «Dein Profil einrichten» — the setup, full screen like an exercise.
 *
 * Personal and out of the menu: it opens by itself once after a first sitting
 * and is reached from the profile card on the personal page. It works signed
 * out — everything it asks is kept in the browser — and closes to wherever it
 * was opened from (`back`), else to the locale root.
 */
export default async function ProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const session = authEnabled ? await auth() : null;
  const kit = profileKit(locale, {
    signedIn: Boolean(session?.actorId),
    canMail: Boolean(session?.user?.email),
    accounts: authEnabled,
  }, await pageCourseData());

  return <ProfileSetup kit={kit} sessionT={dict.session} closeHref={closeTarget((await searchParams)[BACK_PARAM], href(locale, ""))} />;
}
