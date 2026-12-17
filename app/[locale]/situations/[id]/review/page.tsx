import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { sceneById } from "@/lib/situations/display";
import { ReviewLines } from "../../../_components/review/review-lines";
import { Welcome } from "../../../_components/review/welcome";
import { PageHeader, Shell } from "../../../_components/shell/page-shell";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { defaultCourseData } from "@/lib/course/data";

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => defaultCourseData().scenes.map((scene) => ({ locale, id: scene.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  const words = dict.situations.scenes[id as keyof typeof dict.situations.scenes];
  // Not for a search engine: it is a page somebody is sent a link to.
  return pageMetadata(raw, `situations/${id}/review`, { title: `${dict.nativeReview.title} ${words?.title ?? ""}`.trim(), description: dict.nativeReview.shareText, noindex: true });
}

/**
 * One scene, read by somebody who speaks the variety (`ReviewLines`).
 *
 * The lines in the order of the pack, each with what it is meant to say, so
 * the reader judges the sentence against its meaning and not against a
 * sentence they would rather have written.
 */
export default async function SceneReviewPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const course = await pageCourseData();
  const { locale: raw, id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const scene = sceneById(id, course.scenes);
  const words = scene ? dict.situations.scenes[scene.id as keyof typeof dict.situations.scenes] : undefined;
  if (!scene || !words) notFound();

  const next = course.scenes[course.scenes.indexOf(scene) + 1];
  const base = href(locale, "situations");

  return (
    <Shell>
      <PageHeader eyebrow={dict.nativeReview.title} title={words.title} lead={words.scene} />
      <Welcome t={dict.nativeReview} />
      <ReviewLines
        scene={scene.id}
        lines={scene.phrases.map((phrase, index) => ({
          index,
          target: phrase.target,
          bridge: phrase.bridge,
          says: phrase.direction === "hear" ? dict.situations.hear : dict.situations.say,
        }))}
        tag={course.display.tag}
        bridgeTag={course.display.bridgeTag}
        nextHref={next ? `${base}/${next.id}/review` : undefined}
        indexHref={`${base}/review`}
        sharePath={`${base}/review`}
        t={dict.nativeReview}
        micT={dict.chat}
        locale={locale}
      />
    </Shell>
  );
}
