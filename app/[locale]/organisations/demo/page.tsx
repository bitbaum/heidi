import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/config/seo";
import { DEFAULT_COURSE } from "@/lib/course/registry";
import { courseName } from "@/lib/course/choice";
import { EXAMPLE_FIGURES, exampleCourse, exampleLead, exampleMatch, examplePeople, exampleWeek } from "@/lib/domain/orgs/example";
import { runPath } from "@/lib/domain/progress/links";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { PILOT_WORDS } from "@/lib/config/pilot-words";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { CourseCard } from "../../_components/organisations/course-card";
import { sectorLocale } from "@/lib/config/sectors";
import { TeamWeek } from "../../_components/organisations/team-week";
import { TeamMatchBoard } from "../../_components/organisations/team-match";
import { PassOn } from "../../_components/organisations/pass-on";
import { CheckFigures, LeadNow } from "../../_components/organisations/lead-now";
import { CountView } from "../../_components/shared/count-view";
import { CTA } from "../../_components/shared/cta";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const w = orgWords(locale).demo;
  return pageMetadata(locale, "organisations/demo", { title: w.title, description: w.lead });
}

/**
 * What a team gets, before anybody asks for a pilot and in a first meeting:
 * the lead's page and a person's page with an invented team.
 *
 * THE SAME COMPONENTS as the real pages (`LeadNow`, `CourseCard`), so the
 * example cannot show something a customer does not get. No account, nothing
 * stored, and every part says that people and numbers are invented.
 */
export default async function OrgDemo({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const w = orgWords(locale);
  const lang = sectorLocale(locale);
  const now = new Date();
  const date = (iso: string) => formatDate(iso, locale);
  const number = (x: number) => new Intl.NumberFormat(LOCALE_TAGS[locale], { maximumFractionDigits: 1 }).format(x);
  const course = exampleCourse(now);
  const heading = "m-0 font-heading text-section font-semibold leading-tight tracking-display text-fg-primary";
  const note = <p className="m-0 mt-2 text-sm text-fg-muted" data-example-note>{w.demo.note}</p>;

  return (
    <Shell>
      <CountView step="org:demo" />
      <PageHeader eyebrow={dict.organisations.title} title={w.demo.title} lead={w.demo.lead} measure="24ch">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href={`${href(locale, "organisations")}#pilot`} className={CTA}>{dict.organisations.pilotCta}</Link>
          <Link href={runPath(locale, course.scenes[0]!.id, href(locale, "organisations/demo"))} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">{w.demo.tryScene}</Link>
        </div>
      </PageHeader>
      <Section>
        <h2 className={heading}>{w.demo.forLead}</h2>
        {note}
        <p className="m-0 mb-6 mt-6 text-lg font-medium text-fg-primary">{w.demo.org}</p>
        <LeadNow data={exampleLead(now, locale, w.demo.org)} w={orgWords(lang).lead} p={PILOT_WORDS[lang].page} say={w.lead} dict={dict} date={date} number={number}>
          <div>
            <h3 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{dict.org.check}</h3>
            <p className="m-0 mt-1 text-sm text-fg-muted">{dict.org.checkLead}</p>
            <CheckFigures figures={EXAMPLE_FIGURES} t={dict.org} number={number} signed={(x) => `${x > 0 ? "+" : ""}${number(x)}`} />
          </div>
          <div>
            <h3 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{dict.org.people}</h3>
            <ul className="m-0 mt-2 list-none divide-y divide-border-subtle p-0">
              {examplePeople(now).map((p) => (
                <li key={p.name} className="py-3">
                  <p className="m-0 text-base font-medium text-fg-primary">{p.name}</p>
                  <p className="m-0 text-sm text-fg-muted">{fill(dict.org.joinedOn, { date: date(p.joinedAt) })} · {p.after ? dict.org.checkAfter : dict.org.checkBefore}</p>
                </li>
              ))}
            </ul>
          </div>
        </LeadNow>
      </Section>
      <Section>
        <h2 className={heading}>{w.demo.forStaff}</h2>
        {note}
        <div className="mt-6 max-w-4xl">
          <CourseCard data={{ ...course, name: courseName(DEFAULT_COURSE, locale) }} links={null} w={w.course} dict={dict} date={date} titled />
          <div className="mt-14">
            <TeamWeek week={exampleWeek()} w={w.week} />
          </div>
          <div className="mt-14 max-w-measure" data-demo-match>
            <h3 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{w.match.title}</h3>
            <p className="m-0 mb-4 mt-2 text-base leading-relaxed text-fg-secondary">{w.match.lead}</p>
            <TeamMatchBoard view={exampleMatch(now, { mine: w.demo.org, other: w.match.demoRival })} w={w.match} number={(x) => new Intl.NumberFormat(LOCALE_TAGS[locale], { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(x)} date={date} />
            <p className="m-0 mt-3 text-sm text-fg-secondary">{w.match.who}</p>
          </div>
        </div>
      </Section>
      <Section>
        <PassOn sector="care" locale={locale} lang={lang} dict={dict} />
      </Section>
    </Shell>
  );
}
