import type { Metadata } from "next";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { pageMetadata } from "@/lib/config/seo";
import { activeGuided } from "@/lib/variety/guided";
import { sceneWordsFor } from "@/lib/domain/prepare/scenes";
import { PageHeader, Shell } from "../_components/shell/page-shell";
import { PreparePanel } from "../_components/prepare/prepare-panel";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const t = (await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE)).prepare;
  // Personal, like `/progress`: what someone prepares is theirs, not a page to find.
  return pageMetadata(raw, "prepare", { title: t.title, description: t.lead, noindex: true });
}

/**
 * «Bald steht etwas an» (L09): describe it, get an activity from the scenes
 * that fit and a role-play to rehearse it; afterwards, say how it went. The
 * rules (no model, nothing kept unless kept, goals only by choice) are in
 * `lib/domain/prepare/prepare.ts`. The server sends only what the match needs:
 * each scene's words, titles, and which scenes have a role-play.
 */
export default async function PreparePage({ params }: { params: Promise<{ locale: string }> }) {
  const course = await pageCourseData();
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const guided = activeGuided();
  const scenes = dict.situations.scenes as Readonly<Record<string, { title?: string }>>;
  return (
    <Shell>
      <PageHeader eyebrow={dict.nav.prepare} title={dict.prepare.title} lead={dict.prepare.lead} measure="24ch" />
      <div className="pb-16 pt-8">
        <PreparePanel
          locale={locale}
          t={dict.prepare}
          kinds={dict.placement.goal.options}
          micT={dict.chat}
          scenes={sceneWordsFor(locale)}
          titles={Object.fromEntries(course.scenes.map((s) => [s.id, scenes[s.id]?.title ?? s.id]))}
          paths={guided.paths}
          rolePlays={Object.keys(guided.rolePlays)}
        />
      </div>
    </Shell>
  );
}
