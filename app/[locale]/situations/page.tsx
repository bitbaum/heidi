import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { Shell } from "../_components/shell/page-shell";
import { Scene, SCENE_ACTION } from "../_components/shared/scene";
import { SituationList } from "../_components/situations/situation-list";
import { situationKit } from "../_components/situations/situation-kit";
import { pageMetadata } from "@/lib/config/seo";
import { coursePhotos } from "@/lib/config/photos";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "situations", { title: dict.situations.title, description: dict.situations.lead });
}

/**
 * Where you need it — the index.
 *
 * THE ARGUMENT THIS PAGE MAKES, and it is an argument rather than a list.
 *
 * `/vocabulary` sorts words by what kind of word they are, and that sort is
 * right for its own claim: function words and the handful of constant verbs
 * are what no sound correspondence rescues, so they are the words that buy the
 * most comprehension. What that organisation cannot do is answer the question
 * somebody with a shift tomorrow actually has, which is not "what are the
 * commonest particles" but "what will be said to me at the handover".
 *
 * So this page is the same language, cut along the other axis. A scene, and
 * the lines that occur in it, in the order the moment unfolds.
 *
 * EVERY ROW SAYS WHERE YOU ARE IN IT — new, begun, followed, due again —
 * read from the learner's own answers in this browser (`SituationList`). The
 * learner's own situations come first, a run left half way is pinned above
 * them, and the one recommended next says why.
 *
 * AND THE UNREVIEWED NOTICE IS NOT IN A FOOTER. A learner buying this variety
 * cannot audit it — that is §2. It is said once per domain, where its lines
 * are listed: nobody who speaks the variety has read them yet.
 */
export default async function SituationsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.situations;
  const data = await pageCourseData();
  const photo = coursePhotos(data.course.id).situations;

  return (
    <>
      {/* The place the course is spoken in, the page's name, one line, and
          the way into the list. See `shared/scene.tsx`. */}
      <Scene size="band"
        light={photo.light}
        dark={photo.dark}
        photos={dict.photos}
        creditHref={`${href(locale, "impressum")}#photos`}
        kicker={dict.nav.situations}
        title={t.title}
        lead={t.lead}
        position={photo.position}
      >
        <a href="#list" className={`${SCENE_ACTION} max-md:hidden`}>
          {dict.shell.courseOpen}
          <span aria-hidden="true">↓</span>
        </a>
      </Scene>
      <Shell>
        <p className="mb-0 max-w-measure pt-12 text-lead leading-relaxed text-fg-secondary max-md:hidden sm:pt-16">{t.note}</p>
        <div id="list" className="scroll-mt-anchor pb-8 pt-6 md:pt-16">
          <SituationList
            kit={situationKit(locale, data)}
            linesLabel={t.linesLabel}
            changeHref={`${href(locale, "profile")}`}
            changeLabel={dict.mySituations.change}
            contentsLabel={dict.nav.contents}
          />
        </div>
      </Shell>
    </>
  );
}
