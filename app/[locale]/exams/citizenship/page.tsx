import type { Metadata } from "next";
import Link from "next/link";
import { orgLocale, type OrgLocale } from "@/lib/config/sectors";
import { pageMetadata } from "@/lib/config/seo";
import { courseData } from "@/lib/course/data";
import { courseById, offered } from "@/lib/course/registry";
import { pageCourseData } from "@/lib/course/request";
import { CANTON_TESTS, type CantonTest } from "@/lib/exams/citizenship/cantons";
import { TOPICS, type Question } from "@/lib/exams/citizenship/question";
import { QUESTIONS } from "@/lib/exams/citizenship/questions";
import type { QuizText } from "@/lib/exams/citizenship/round";
import { REQUIREMENTS } from "@/lib/exams/recognition";
import { examWords } from "@/lib/exams/view";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, LOCALE_NAMES, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { momentById } from "@/lib/situations/moments";
import { CourseRowLink } from "../../_components/course/course-row-link";
import { CitizenshipQuiz } from "../../_components/exams/quiz";
import { RowList } from "../../_components/shared/rows";
import { SectionHeading } from "../../_components/shared/section-heading";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";

const TALK = "citizenship-interview";
const LINK = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const t = examWords(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "exams/citizenship", { title: `${t.cit.title}: ${t.cit.quiz}`, description: t.cit.quizLead });
}

const inLanguage = (q: Question, lang: OrgLocale): QuizText => ({ ask: q.ask[lang], right: q.right[lang], wrong: q.wrong.map((w) => w[lang]), why: q.why[lang] });

/** The language a canton asks in, for the course a reader is in: a national one, or their own where the course is English. */
function testLanguage(tag: string, reader: OrgLocale): OrgLocale {
  const language = tag.split("-")[0]!.toLowerCase();
  if (language === "gsw") return "de";
  return language === "fr" || language === "it" || language === "rm" || language === "de" ? language : reader;
}

/** Citizenship: the questions first, because that is what somebody comes to try; then the talk, then what each canton asks. */
export default async function CitizenshipPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const t = examWords(locale);
  const reader = orgLocale(locale);
  const data = await pageCourseData();
  const asked = testLanguage(data.course.pack, reader);
  const need = REQUIREMENTS.find((r) => r.id === "citizenship")!;
  const talks = [data.course.id, "de-ch", "fr-ch", "it-ch"].filter((id, i, all) => all.indexOf(id) === i && offered(courseById(id)!) && courseData(id).situations.some((pack) => pack.situations.some((scene) => scene.id === TALK)));
  const talk = talks[0];
  const talkWords = momentById(TALK)?.words[locale];
  const pass = (canton: CantonTest) => (!canton.pass ? undefined : "percent" in canton.pass ? fill(t.cit.pass, { n: String(canton.pass.percent) }) : fill(t.cit.passOf, { need: String(canton.pass.need), of: String(canton.pass.of) }));

  return (
    <Shell>
      <div className="pt-6" data-page-back>
        <Link href={href(locale, "exams")} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
          ← {t.title}
        </Link>
      </div>
      <PageHeader title={t.cit.title} lead={t.cit.lead} />
      <Section>
        <SectionHeading title={t.cit.quiz} lead={t.cit.quizLead} />
        <div className="mt-6">
          <CitizenshipQuiz
            questions={QUESTIONS.map((q) => ({ id: q.id, topic: q.topic, source: q.source, ...inLanguage(q, asked), ...(asked === reader ? {} : { own: inLanguage(q, reader) }) }))}
            topics={Object.fromEntries(TOPICS.map((topic) => [topic, t.topics[topic]]))}
            lang={asked}
            ownLang={asked === reader ? undefined : reader}
            t={{ start: t.cit.start, next: t.cit.next, right: t.cit.right, wrong: t.cit.wrong, source: t.cit.source, score: t.cit.score, again: t.cit.again, finish: t.cit.finish, show: fill(t.cit.show, { language: LOCALE_NAMES[reader] }), hide: t.cit.hide }}
          />
        </div>
        <p className="mb-0 mt-6 max-w-measure text-sm leading-relaxed text-fg-muted">{t.cit.own}</p>
      </Section>

      <Section>
        <SectionHeading title={t.need} />
        <p className="mb-0 mt-4 max-w-measure text-base leading-relaxed text-fg-secondary">
          <strong className="font-semibold text-fg-primary">{[fill(t.spoken, { level: need.spoken }), fill(t.written, { level: need.written! })].join(" · ")}.</strong> {t.national}
        </p>
        {talk && talkWords && (
          <RowList className="mt-6">
            <CourseRowLink course={talk} href={`${href(locale, "situations")}/${TALK}`} title={t.cit.talk} body={talkWords.scene} />
          </RowList>
        )}
      </Section>

      <Section>
        <SectionHeading title={t.cit.cantons} lead={t.cit.cantonsLead} />
        <ul className="m-0 mt-6 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" data-cantons>
          {CANTON_TESTS.map((canton) => (
            <li key={canton.id} className="grid grid-cols-safe gap-1 py-4 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] sm:gap-6">
              <h3 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{canton.name[reader]}</h3>
              <div className="min-w-0 text-base leading-relaxed text-fg-secondary">
                <p className="m-0 font-medium text-fg-primary">{t.form[canton.form]}</p>
                <p className="m-0">
                  {[canton.questions && fill(t.cit.questions, { n: String(canton.questions) }), canton.minutes && fill(t.minutes, { n: String(canton.minutes) }), pass(canton)].filter(Boolean).join(" · ") || (canton.form === "talk" ? "" : t.cit.ask)}
                </p>
                <p className="m-0 flex flex-wrap gap-x-6 text-sm">
                  <a href={canton.source} target="_blank" rel="noopener noreferrer" className={LINK}>{t.cit.rules}</a>
                  {canton.practice && canton.practice !== canton.source && <a href={canton.practice} target="_blank" rel="noopener noreferrer" className={LINK}>{t.cit.material}</a>}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </Shell>
  );
}
