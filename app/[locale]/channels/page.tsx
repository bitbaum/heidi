import type { Metadata } from "next";
import { auth, authEnabled, signIn } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { afterSignIn } from "@/lib/domain/preferences/language";
import { hasFeed } from "@/lib/listening/feed";
import { earOf, sourcesFor } from "@/lib/listening/course";
import { pageCourseData } from "@/lib/course/request";
import { sweepFor } from "@/lib/channels/service";
import { followsFor, recentVideosFor } from "@/lib/channels/store";
import { MAX_FOLLOWS } from "@/app/api/channels/route";
import { BandHeader, Section, Shell } from "../_components/shell/page-shell";
import { ChannelsBoard, type Suggestion } from "../_components/channels/channels-board";
import { PushCard } from "../_components/channels/push-card";
import { pageMetadata } from "@/lib/config/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "channels", { title: dict.channels.title, description: dict.channels.lead, noindex: true });
}

/**
 * The channels a person follows: what is new, the list, how to add one, and
 * the register's suggestions. Personal, like the dashboard, and reached from
 * `/listen`, the dashboard and a notification rather than the menu.
 *
 * Stale feeds are read here, inline and bounded, before the lists are
 * queried — so the page is right on a box where the hourly timer was never
 * installed. On one where it was, nothing is stale and this costs nothing.
 */
export default async function ChannelsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.channels;

  if (!dbConfigured() || !authEnabled) {
    return (
      <Shell>
        <BandHeader title={t.title} lead={t.lead} />
        <Section border="top">
          <p className="max-w-measure text-base text-fg-secondary">{t.notConfigured}</p>
        </Section>
      </Shell>
    );
  }

  const session = await auth();
  const actorId = session?.actorId;
  if (!actorId) {
    return (
      <Shell>
        <BandHeader title={t.title} lead={t.lead} />
        <Section border="top">
          <div className="max-w-measure rounded-control border border-border-strong bg-surface-raised px-4 py-5">
            <p className="text-base leading-relaxed text-fg-secondary">{t.signInFirst}</p>
            <form
              className="mt-4"
              action={async () => {
                "use server";
                await signIn("orangecat", { redirectTo: afterSignIn(href(locale, "channels")) });
              }}
            >
              <button type="submit" className="inline-flex min-h-11 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90">
                {dict.auth.signInWith}
              </button>
            </form>
          </div>
        </Section>
      </Shell>
    );
  }

  try {
    await sweepFor(actorId);
  } catch (error) {
    console.warn("[heidi/channels] refresh failed:", error instanceof Error ? error.message : String(error));
  }
  const [channels, videos] = await Promise.all([followsFor(actorId), recentVideosFor(actorId)]);

  // The register's YouTube rows, as suggestions — each with what is spoken,
  // which is the one fact a learner cannot check for themselves.
  // Podcasts first — they are what most people already listen to — then the
  // YouTube channels; both are feeds the sweep can read. Radio, television
  // and film have no feed of episodes and stay on `/listen`.
  // Only the rows the learner's course lists (`listening/course.ts`): a Swiss
  // French learner is not offered Swiss German podcasts to follow.
  const suggestions: Suggestion[] = sourcesFor(earOf((await pageCourseData()).pack))
    .filter(hasFeed)
    .sort((a, b) => (a.medium === b.medium ? 0 : a.medium === "podcast" ? -1 : 1))
    .map((s) => ({ id: s.id, name: s.name, publisher: s.publisher, url: s.url, spoken: s.spoken, medium: s.medium }));

  return (
    <Shell>
      <BandHeader title={t.title} lead={t.lead} />
      <div className="border-t border-border-subtle pt-8 lg:pt-10">
        <ChannelsBoard t={t} listeningT={dict.listening} locale={locale} channels={channels} videos={videos} suggestions={suggestions} maxFollows={MAX_FOLLOWS} />
      </div>
      <Section id="notifications" title={t.notifications.title} border="top">
        <PushCard t={t.notifications} locale={locale} signedIn hasChannels={channels.length > 0} />
      </Section>
    </Shell>
  );
}
