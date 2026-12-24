import type { Metadata } from "next";
import { guidedFor } from "@/lib/variety/guided";
import { sceneFormHref } from "../../_components/situations/scene-flow";
import Link from "next/link";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { courseRunScene } from "@/lib/course/data";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { scenePhotos } from "@/lib/config/photos";
import { NO_MEMORY } from "@/lib/domain/practice/memory";
import { EMPTY_MODEL } from "@/lib/domain/practice/model";
import { planRun } from "@/lib/domain/situations/run";
import { outlineOf } from "@/lib/domain/situations/scene";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { Scene, leadParts } from "../../_components/shared/scene";
import { Shell } from "../../_components/shell/page-shell";
import { BriefFigures } from "../../_components/situations/run/brief-figures";
import { RunStart } from "../../_components/situations/run/run-start";
import { MasteryPanel } from "../../_components/mastery/mastery-panel";
import { topicTitles } from "@/lib/domain/mastery/titles";
import { defaultCourseData } from "@/lib/course/data";

/** Every scene, in every language, at build time. They change when a pack changes. */
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => defaultCourseData().scenes.map((scene) => ({ locale, id: scene.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  const words = dict.situations.scenes[id as keyof typeof dict.situations.scenes];
  if (!words) return pageMetadata(raw, `situations/${id}`, { title: dict.situations.title, noindex: true });
  return pageMetadata(raw, `situations/${id}`, { title: `${words.title} — ${dict.situations.title}`, description: words.scene });
}

/**
 * One situation: its opener.
 *
 * THE PAGE IS THE BRIEF OF THE GUIDED RUN (`lib/domain/situations/run.ts`):
 * the place, the situation's name, one sentence, how many lines THIS run is,
 * how long, which part of the situation — and ONE button. It was a reference list — twenty sentences with their German
 * and a «Üben» at the bottom — which told a reader everything and nothing to
 * do. The list is still there, one quiet link below (`./lines`).
 *
 * WHAT THE FIGURES ARE. A run takes one part of the situation, so the line
 * over the name counts the heard lines of the part that is next for this
 * learner (`BriefFigures`), and the minutes are that run's estimate, said as
 * "about". The whole situation's count is the sentence below.
 *
 * THE REVIEW STATE IS SAID HERE, ONCE (`sceneReviewState`): nobody who speaks
 * the variety has read these lines yet, and a learner cannot find that out
 * themselves.
 */
export default async function SituationPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.situations;
  const r = dict.situationRun;

  // The request's course (A06): its run of this scene, or 404 where it has none.
  const data = await pageCourseData();
  const scene = courseRunScene(data, id);
  const words = scene ? t.scenes[scene.id as keyof typeof t.scenes] : undefined;
  if (!scene || !words) notFound();

  const briefs = scene.parts.map((_, part) => planRun(scene, { model: EMPTY_MODEL, memory: NO_MEMORY, now: new Date(0), seed: scene.id, part }).brief);
  const brief = briefs[0]!;
  const [first, rest] = leadParts(words.scene);
  const photo = scenePhotos(scene.id, scene.domain, data.course.id);
  const base = `${href(locale, "situations")}/${scene.id}`;
  const domain = t.domains[scene.domain as keyof typeof t.domains]?.title;
  // How well this situation holds, for this learner (`docs/mastery.md`): the plan is the packs', the numbers the browser's.
  const plan = data.pool.practisable.scene.includes(scene.id) ? data.mastery.planFor(`scenes:${scene.id}`) : null;

  return (
    <>
      <Scene size="band"
        light={photo.light}
        dark={photo.dark}
        photos={dict.photos}
        creditHref={`${href(locale, "impressum")}#photos`}
        kicker={<BriefFigures outline={outlineOf(scene)} figures={briefs.map(({ follow, minutes }) => ({ follow, minutes }))} t={r.brief} />}
        title={words.title}
        lead={first}
        position={photo.position}
        night={photo.night}
      >
        <RunStart scene={scene.id} runHref={`${base}/run`} t={r.brief} />
      </Scene>

      <Shell>
        <div className="flex max-w-measure flex-col gap-5 py-12 sm:py-16">
          {plan && plan.questions > 0 && (
            <MasteryPanel
              plan={plan}
              t={dict.mastery}
              topics={topicTitles(dict, plan.topics)}
              locale={locale}
              whole={{ kind: "scene", id: scene.id }}
              practise={dict.practice.nail.entry}
            />
          )}
          {domain && <p className="kicker mb-0">{domain}</p>}
          {rest && <p className="mb-0 text-lead leading-relaxed text-fg-secondary">{rest}</p>}
          <p className="mb-0 text-base leading-relaxed text-fg-secondary">{fill(r.brief.parts, { n: String(brief.lines), hear: String(brief.hear), say: String(brief.say) })}</p>
          {/* A safety-critical scene says it plainly and first, not in the small
              print: nobody who speaks the variety has read these lines, and
              what to do in the real moment. Only while that is still true. */}
          {data.scenes.find((s) => s.id === scene.id)?.safety && brief.review.state !== "all" && (
            <p role="note" data-safety-note className="mb-0 rounded-control border border-border-strong bg-surface-raised p-4 text-base leading-relaxed text-fg-primary">
              {r.safety}
            </p>
          )}
          {/* Once, and calm: whether a speaker of the variety has read this. */}
          <p className="mb-0 text-sm leading-relaxed text-fg-muted">
            {fill(r.review[brief.review.state], { reviewed: String(brief.review.reviewed), total: String(brief.review.total) })}
          </p>
          <p className="mb-0 flex flex-wrap gap-x-6 gap-y-1">
            <Link href={`${base}/lines`} className={QUIET}>
              {r.brief.allLines}
            </Link>
            {scene.id in guidedFor(data.pack).rolePlays && (
              <Link href={sceneFormHref(locale, scene.id, "talk")} prefetch={false} className={QUIET} data-scene-role-play>
                {dict.prepare.rolePlay}
              </Link>
            )}
            {/* «Bis es sitzt» is the mastery panel's one button, above: the weakest part first. */}
            <Link href={href(locale, "situations")} className={QUIET}>
              {t.backLabel}
            </Link>
          </p>
        </div>
      </Shell>
    </>
  );
}

const QUIET = "inline-flex min-h-11 items-center text-base text-link underline underline-offset-4 hover:text-accent";
