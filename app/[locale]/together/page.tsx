import type { Metadata } from "next";
import { auth, authEnabled } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { groupsFor } from "@/lib/domain/groups/store";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { GroupList } from "../_components/groups/group-list";
import { AppGroup, AppRow } from "../_components/shell/app-rows";
import { PageHeader, Shell } from "../_components/shell/page-shell";
import { AdultOnly } from "../_components/social/adult-only";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "together", { title: dict.nav.groupTogether, description: dict.home.together.lead, noindex: true });
}

/** Learning with other people, one of the phone's five buttons: a round against somebody, the table, and your groups. */
export default async function TogetherPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const session = authEnabled ? await auth() : null;
  const signedIn = Boolean(session?.actorId);
  const groups = signedIn && dbConfigured() ? await groupsFor(session!.actorId!) : [];
  return (
    <AdultOnly locale={locale} t={dict.social}>
      <Shell>
        <PageHeader title={dict.nav.groupTogether} lead={dict.home.together.lead} />
        <div className="max-w-2xl py-6 md:py-12">
          <AppGroup>
            <AppRow href={href(locale, "play/new")} icon="play" title={dict.nav.play} body={dict.nav.blurbs.play} />
            <AppRow href={`${href(locale, "play")}#join`} icon="speaking" title={dict.play.front.liveTitle} body={dict.play.front.liveLead} />
            <AppRow href={href(locale, "stammtisch")} icon="stammtisch" title={dict.nav.stammtisch} body={dict.nav.blurbs.stammtisch} />
          </AppGroup>
          <section id="groups" aria-labelledby="groups-heading" className="mt-10 scroll-mt-anchor">
            <h2 id="groups-heading" className="subhead">{dict.groups.title}</h2>
            <div className="mt-3">
              <GroupList t={dict.groups} micT={dict.chat} locale={locale} signedIn={signedIn} groups={groups} />
            </div>
          </section>
        </div>
      </Shell>
    </AdultOnly>
  );
}
