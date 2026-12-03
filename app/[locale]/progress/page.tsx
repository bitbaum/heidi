import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { pageMetadata } from "@/lib/config/seo";
import { PageHeader, Shell } from "../_components/shell/page-shell";
import { situationKit } from "../_components/situations/situation-kit";
import { knowledgeKit } from "../_components/knowledge/knowledge-kit";
import { KnowledgeView } from "../_components/knowledge/knowledge-view";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const t = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE).knowledge;
  return pageMetadata(raw, "progress", { title: t.title, description: t.lead, noindex: true });
}

/**
 * «Was du kannst» — every situation, grammar topic and word group of the
 * course on one map, each coloured by the learner's own answers, with the
 * few lines worth acting on above it.
 *
 * Personal and noindex, like settings: the page is the same for everybody
 * until the browser reads its own records. Signed out it reads this device;
 * signed in, the other devices' records are added (`sync-stores.ts`). With
 * no records at all it is the whole course, not started, and where to begin.
 */
export default async function ProgressPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const kit = knowledgeKit(locale, { ids: true });
  const { outlines, warmupScenes } = situationKit(locale);

  return (
    <Shell>
      <PageHeader title={kit.t.title} lead={kit.t.lead} />
      <div className="py-10 sm:py-14">
        <KnowledgeView kit={kit} situations={{ outlines, warmupScenes }} />
      </div>
    </Shell>
  );
}
