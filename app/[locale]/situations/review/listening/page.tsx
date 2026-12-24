import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { sceneById } from "@/lib/situations/display";
import { recordingNeeds } from "@/lib/domain/check/listening";
import { machineMayRead } from "@/lib/domain/check/listening-voices";
import { ReviewLines } from "../../../_components/review/review-lines";
import { Welcome } from "../../../_components/review/welcome";
import { PageHeader, Shell } from "../../../_components/shell/page-shell";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

/** The sector whose listening check this page records. */
const DOMAIN = "care";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.progressCheck.listen.recordTitle, noindex: true });
}

/**
 * THE LISTENING CHECK'S LINES, AND NOTHING ELSE, to read and record.
 *
 * The check opens only when every one of its lines has an approved human
 * recording (`check/listening-voices.ts`). Those lines were scattered over
 * five scenes of 20 lines each, so a helper sent to the scene pages had to
 * find 18 lines among 100. This page is the link the owner sends from the
 * people hub (`/manage/help`): the lines grouped by scene, each read, judged
 * and recorded the way every line review works (`ReviewLines`), no account.
 */
export default async function ListeningRecordPage({ params }: { params: Promise<{ locale: string }> }) {
  const course = await pageCourseData();
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const forms = course.bank.listening.get(DOMAIN);
  // Asked only of a dialect: elsewhere a machine voice reads the check, and this page promises that none does.
  if (!forms || machineMayRead(course.pack)) notFound();
  const needs = recordingNeeds(forms);
  const byScene = new Map<string, number[]>();
  for (const n of needs) byScene.set(n.scene, [...(byScene.get(n.scene) ?? []), n.line]);
  const t = dict.progressCheck.listen;
  const titles = dict.situations.scenes as Record<string, { title: string } | undefined>;

  return (
    <Shell>
      <PageHeader eyebrow={dict.nativeReview.title} title={t.recordTitle} lead={fill(t.recordLead, { needed: String(needs.length) })} />
      <Welcome t={dict.nativeReview} />
      {[...byScene].map(([id, wanted]) => {
        const scene = sceneById(id, course.scenes);
        if (!scene) return null;
        const keep = new Set(wanted);
        return (
          <section key={id} className="mt-10" data-record-scene={id}>
            <h2 className="mb-2 font-heading text-xl font-semibold text-fg-primary">{titles[id]?.title ?? id}</h2>
            <ReviewLines
              scene={id}
              lines={scene.phrases.flatMap((phrase, index) =>
                keep.has(index) ? [{ index, target: phrase.target, bridge: phrase.bridge, says: dict.situations.hear }] : [],
              )}
              tag={course.display.tag}
              bridgeTag={course.display.bridgeTag}
              t={dict.nativeReview}
              micT={dict.chat}
              indexHref={`${href(locale, "situations")}/review`}
              sharePath={`${href(locale, "situations")}/review/listening`}
              locale={locale}
            />
          </section>
        );
      })}
    </Shell>
  );
}
