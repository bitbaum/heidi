import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/i18n/dates";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { requireActor } from "@/lib/domain/actor";
import { organiserGroup } from "@/lib/domain/groups/store";
import { askableLines } from "@/lib/domain/practice/situation-strength";
import { teamCheck, teamOverview, teamScenes } from "@/lib/domain/teams/overview";
import { teamInputs } from "@/lib/domain/teams/store";
import { PageHeader, Shell } from "../../../_components/shell/page-shell";
import { PrintButton } from "../../../_components/groups/print-button";
import { TeamFigures } from "../../../_components/groups/team-panel";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.teamReport.eyebrow, noindex: true });
}

/**
 * The team's report, for the lead to print or save as a PDF and hand on: the
 * pilot's end report. TEAM FIGURES ONLY (`teamCheck`, `teamScenes`), never a
 * name: a member agreed to show the lead their standing on the group page,
 * not to appear in a document that travels. The per-person view stays where
 * that consent was given.
 */
export default async function TeamReport({ params }: Params) {
  const course = await pageCourseData();
  const { locale: raw, id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const who = await requireActor({ name: "Study groups", toDo: "to see the report" });
  if (!who.ok) notFound();
  const group = await organiserGroup(id, who.actorId);
  if (!group) notFound();
  const dict = await pageDictionary(locale);
  const t = dict.teamReport;
  const domain = course.domains.find((d) => d.id === group.focus);
  const sceneTitle = (scene: string) => dict.situations.scenes[scene as keyof typeof dict.situations.scenes]?.title ?? scene;

  const inputs = await teamInputs(group.id, who.actorId, course.course.id);
  const rows = domain ? teamOverview(inputs, domain.scenes.map((s) => s.id), askableLines(course.bank.items), domain.id) : [];
  const shared = rows.filter((r) => r.state === "shared").length;
  const table = teamScenes(rows);

  return (
    <Shell>
      <PageHeader eyebrow={t.eyebrow} title={fill(t.title, { team: group.name })} lead={fill(t.lead, { date: formatDate(new Date().toISOString(), locale) })} />
      <div className="max-w-2xl pb-12" data-team-report>
        <p className="text-base text-fg-primary">{fill(t.members, { n: String(inputs.length), shared: String(shared) })}</p>
        {domain && (
          <p className="text-base text-fg-primary">
            {fill(t.focus, { sector: dict.situations.domains[domain.id as keyof typeof dict.situations.domains]?.title ?? domain.id })}
          </p>
        )}

        {domain && course.bank.checks.has(domain.id) && (
          <section className="mt-8">
            <h2 className="mb-0 font-heading text-xl font-semibold text-fg-primary">{dict.team.checkTitle}</h2>
            <TeamFigures t={dict.team} check={teamCheck(rows)} />
          </section>
        )}

        {domain && (
          <section className="mt-8">
            <h2 className="mb-0 font-heading text-xl font-semibold text-fg-primary">{t.situations}</h2>
            {table ? (
              <table className="mt-3 w-full border-collapse text-sm">
                <tbody>
                  {table.map((row) => (
                    <tr key={row.scene} className="border-b border-border-subtle">
                      <th scope="row" className="py-2 pr-4 text-left font-medium text-fg-primary">
                        {sceneTitle(row.scene)}
                      </th>
                      <td className="py-2 tabular-nums text-fg-secondary">
                        {fill(t.scene, { sure: String(row.counts.sure), steady: String(row.counts.steady), met: String(row.counts.met), new: String(row.counts.new) })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="mt-3 text-sm text-fg-muted">{t.tooFew}</p>
            )}
          </section>
        )}

        <p className="mt-8 max-w-measure text-sm leading-relaxed text-fg-muted">{t.method}</p>
        <div className="mt-6 flex flex-wrap items-center gap-6 print:hidden">
          <PrintButton label={t.print} />
          <Link href={href(locale, `groups/${group.id}`)} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {t.back}
          </Link>
        </div>
      </div>
    </Shell>
  );
}
