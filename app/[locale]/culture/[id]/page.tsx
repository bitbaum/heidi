import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { formatDate } from "@/lib/i18n/dates";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { pageCourseData } from "@/lib/course/request";
import { courseOffers } from "@/lib/course/offers";
import { CULTURE_RECORDS, cultureRecord, lessonRefusal } from "@/lib/culture/records";
import { placed } from "@/lib/domain/reading/questions";
import { SOURCES, shortCitation, type SourceId } from "@/lib/research/sources";
import { SCENES } from "@/lib/situations/display";
import { DISPLAY } from "@/lib/variety/display";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { RowLink, RowList } from "../../_components/shared/rows";
import { Meaning } from "../../_components/shared/meaning";
import { AppropriateQuestion } from "../../_components/culture/appropriate-question";

export function generateStaticParams() {
  return CULTURE_RECORDS.map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, `culture/${id}`, { title: dict.cultureLesson.title, noindex: true });
}

/**
 * One culture lesson (S07), the template every culture record is shown
 * through: the material with its region and register labels, the course
 * lines it lives on, «when is this appropriate?», and under it where it comes
 * from, on what permission it is reused and who reviewed it.
 *
 * A record that may not be a lesson (`lessonRefusal`: no permission, no
 * editorial review, no source) is shown as what it is — recorded and waiting,
 * with the reason — and never as a lesson. That is the contract
 * `lib/culture/records.test.ts` holds.
 */
export default async function CultureLessonPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const record = cultureRecord(id);
  // The records are the default course's: a course without its own has no lesson here (`course/offers.ts`).
  if (!record || !courseOffers(await pageCourseData()).culture) notFound();
  const dict = getDictionary(locale);
  const t = dict.cultureLesson;
  const culture = href(locale, "culture");
  const situations = href(locale, "situations");
  const refusal = lessonRefusal(record);
  const src = record.source;
  const sceneTitle = (scene: string) => (dict.situations.scenes as Record<string, { title: string } | undefined>)[scene]?.title ?? scene;
  const item = (t.items as Record<string, { ask: string; options: readonly string[] } | undefined>)[record.id];
  const why = src.kind === "convention" ? (dict.situationRun.follow.conventions as Record<string, string | undefined>)[src.convention] : undefined;
  const lines = src.kind === "convention" ? SCENES.flatMap((scene) => scene.phrases.filter((p) => p.convention === src.convention).map((phrase) => ({ scene: scene.id, phrase }))) : [];
  const cites = src.kind === "convention" ? (src.cites as readonly string[]).filter((s): s is SourceId => s in SOURCES) : [];
  const review = record.review;
  const options = item ? placed(item.options, record.id, (o) => o) : [];

  const labels = (
    <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3" data-culture-labels>
      {[
        [t.labels.region, record.region ? ((t.regions as Record<string, string | undefined>)[record.region] ?? record.region) : t.labels.unknown],
        [t.labels.register, record.register ? dict.situationRun.registers[record.register] : t.labels.unknown],
        [t.labels.context, record.context ? sceneTitle(record.context) : t.labels.unknown],
      ].map(([term, value]) => (
        <div key={term} className="min-w-0">
          <dt className="kicker">{term}</dt>
          <dd className="m-0 mt-1 text-base text-fg-primary">{value}</dd>
        </div>
      ))}
    </dl>
  );

  return (
    <Shell>
      <PageHeader eyebrow={t.eyebrow} title={src.kind === "to-identify" ? t.toIdentify.title : t.title} lead={src.kind === "to-identify" ? t.toIdentify.lead : t.lead} />
      {labels}

      {refusal ? (
        <Section id="waiting" title={t.waiting.title} lead={t.waiting.reasons[refusal]}>
          <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{t.waiting.lead}</p>
        </Section>
      ) : (
        item &&
        why && (
          <Section id="lesson" title={t.ask}>
            <AppropriateQuestion
              ask={item.ask}
              options={options}
              answer={options.indexOf(item.options[0]!)}
              why={why}
              labels={{ right: t.right, wrong: t.wrong, whyTitle: t.why, again: t.again }}
            />
          </Section>
        )
      )}

      {lines.length > 0 && (
        <Section id="lines" title={t.lines}>
          <RowList>
            {lines.map(({ scene, phrase }) => (
              <RowLink
                key={`${scene}:${phrase.target}`}
                href={`${situations}/${scene}`}
                lang={DISPLAY.tag}
                title={<span lang={DISPLAY.tag} className="text-dialect">{phrase.target}</span>}
                body={<Meaning text={phrase.bridge} />}
                meta={fill(t.inScene, { scene: sceneTitle(scene) })}
              />
            ))}
          </RowList>
        </Section>
      )}

      <Section id="record" title={t.record.title} border="top">
        <dl className="flex flex-col gap-4 text-sm leading-relaxed text-fg-secondary">
          <div>
            <dt className="kicker">{t.record.source}</dt>
            <dd className="m-0 mt-1">
              {cites.length > 0
                ? cites.map((s, n) => (
                    <span key={s}>
                      {n > 0 && ", "}
                      <a href={SOURCES[s].url} rel="noreferrer" className="text-link underline underline-offset-4 hover:text-accent">
                        {shortCitation(s)}
                      </a>
                    </span>
                  ))
                : t.record.noSource}
            </dd>
          </div>
          <div>
            <dt className="kicker">{t.record.permission}</dt>
            <dd className="m-0 mt-1">
              {record.permission.kind === "licensed" ? (
                <a href={record.permission.url} rel="noreferrer" className="text-link underline underline-offset-4 hover:text-accent">
                  {fill(t.permissions.licensed, { licence: record.permission.licence })}
                </a>
              ) : (
                t.permissions[record.permission.kind]
              )}
            </dd>
          </div>
          <div>
            <dt className="kicker">{t.record.review}</dt>
            <dd className="m-0 mt-1">
              {review.status === "unreviewed" ? t.reviews.unreviewed : fill(t.reviews[review.status], { by: review.by, date: formatDate(review.at, locale) })}
            </dd>
          </div>
        </dl>
        <p className="mt-8">
          <Link href={culture} className="inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4 hover:text-accent">
            ← {t.back}
          </Link>
        </p>
      </Section>
    </Shell>
  );
}
