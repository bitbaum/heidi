import { notFound, redirect } from "next/navigation";
import { authEnabled } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { SITE_URL } from "@/lib/config/site";
import { isUuid } from "@/lib/http/ids";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { courseById } from "@/lib/course/registry";
import { orgStarts } from "@/lib/domain/orgs/start";
import { CourseStartLink } from "../../_components/course/course-row-link";
import { CopyText } from "../../manage/copy-text";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { AppTabs } from "../../_components/shell/phone-frame";

const PRIMARY = "inline-flex min-h-11 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90";
const BUTTON = "inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised";
const MAX_TEAM_NAME = 60;

/** The phone's three screens of this page. */
export type OrgViewId = "team" | "progress" | "invite";

/**
 * Who may open an organisation's page: its admin, or the product's owner.
 * Everybody else gets a 404, so the page does not even say the organisation
 * exists.
 */
async function allowed(orgId: string) {
  if (!isUuid(orgId) || !dbConfigured() || !authEnabled) return null;
  const { requireActor } = await import("@/lib/domain/actor");
  const who = await requireActor({ name: "Organisations", toDo: "to open an organisation" });
  if (!who.ok) return null;
  const { orgs } = await import("@/lib/domain/orgs/store");
  const org = await orgs.asAdmin(orgId, who.actorId);
  if (org) return { org, who };
  const { caller } = await import("@/lib/domain/admin/access");
  const owner = await caller().catch(() => null);
  if (owner?.role !== "admin") return null;
  const all = await orgs.list();
  const found = all.find((o) => o.id === orgId);
  return found ? { org: found, who } : null;
}

/**
 * The page of the person who looks after Heidi in an organisation
 * (`lib/domain/orgs/store.ts`).
 *
 * What it shows is what the join page told each person it would show: name,
 * when they joined, whether they did the check before and after. Results only
 * as averages, from three people up. Never answers or practice.
 *
 * On a phone it is three screens (`view`), each with its button at the foot;
 * from 48rem every section is on the one page, whichever address opened it.
 */
export async function OrgView({ params, view }: { params: Promise<{ locale: string; id: string }>; view: OrgViewId }) {
  const { locale: raw, id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.org;
  const base = href(locale, `org/${id}`);
  const at = (v: OrgViewId) => (v === "team" ? base : `${base}/${v}`);
  const here = at(view);
  const on = (v: OrgViewId) => (v === view ? undefined : "max-md:hidden");

  const access = await allowed(id);
  if (!access) notFound();
  const { org } = access;

  async function rotate() {
    "use server";
    const ok = await allowed(id);
    if (!ok) return;
    const { orgs: store } = await import("@/lib/domain/orgs/store");
    await store.rotateJoin(id);
    redirect(here);
  }

  async function remove(form: FormData) {
    "use server";
    const ok = await allowed(id);
    if (!ok) return;
    const actorId = String(form.get("actorId") ?? "");
    if (!actorId) return;
    const { orgs: store } = await import("@/lib/domain/orgs/store");
    await store.leave(id, actorId);
    redirect(here);
  }

  /** AI07: the admin's usage control. Only the admin or the owner reaches it (`allowed`); the meter enforces it. */
  async function setCap(form: FormData) {
    "use server";
    const ok = await allowed(id);
    if (!ok) return;
    const { orgs: store, readOrgCap } = await import("@/lib/domain/orgs/store");
    const cap = readOrgCap(form.get("cap"));
    if (cap === undefined) return;
    await store.setCap(id, cap);
    redirect(here);
  }

  async function createTeam(form: FormData) {
    "use server";
    const ok = await allowed(id);
    if (!ok) return;
    const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ").slice(0, MAX_TEAM_NAME);
    if (!name) return;
    const { allow, groupWrite } = await import("@/lib/domain/limits");
    if (!(await allow(groupWrite, null, "org-team", ok.who.actorId)).allowed) return;
    const { createGroup } = await import("@/lib/domain/groups/store");
    const { orgs: store } = await import("@/lib/domain/orgs/store");
    const group = await createGroup({ name, actorId: ok.who.actorId, displayName: ok.who.displayName });
    await store.attachTeam(group.id, ok.org.id, ok.org.sector);
    redirect(href(locale, `groups/${group.id}`));
  }

  const { orgs } = await import("@/lib/domain/orgs/store");
  const [members, teams, checked, usage] = await Promise.all([orgs.members(org.id), orgs.teams(org.id), orgs.checks(org), orgs.usage(org).catch(() => null)]);
  const chf = (micro: number) => new Intl.NumberFormat(LOCALE_TAGS[locale], { style: "currency", currency: "CHF" }).format(micro / 1_000_000);
  const nameOf = (c: string) => {
    const course = courseById(c);
    return course ? (course.names[locale] ?? course.names.en).name : c;
  };
  const courseNames = org.courses.map(nameOf);
  // The courses that have this sector's check; the others are taught and not measured (`orgStarts`).
  const checkedCourses = orgStarts(org).filter((start) => start.check);
  const taken = members.filter((m) => m.role === "member").length;
  const sector = dict.situations.domains[org.sector as keyof typeof dict.situations.domains]?.title;
  const joinUrl = `${SITE_URL}/${locale}/org/join/${org.joinToken}`;
  const tenths = (x: number) => new Intl.NumberFormat(LOCALE_TAGS[locale], { maximumFractionDigits: 1 }).format(x);
  const signed = (x: number) => `${x > 0 ? "+" : ""}${tenths(x)}`;

  return (
    <Shell>
      <PageHeader eyebrow={sector ?? t.eyebrow} title={org.name} lead={fill(t.seats, { taken: String(taken), seats: String(org.seats) })} />

      <div className={on("invite")}>
      <Section>
        <div className="max-w-measure" data-org-join>
          <h2 className="text-xl font-semibold text-fg-primary">{t.joinLink}</h2>
          <p className="mt-2 text-base text-fg-secondary">{fill(t.joinLinkLead, { days: String(org.passDays) })}</p>
          <CopyText text={joinUrl} words={{ copy: dict.play.copy, copied: dict.play.copied }} />
          <form action={rotate} className="mt-3">
            <button type="submit" className={BUTTON}>
              {t.newLink}
            </button>
          </form>
        </div>
      </Section>
      </div>

      <div className={on("progress")}>
      <Section>
        <div className="max-w-measure" data-org-usage>
          <h2 className="text-xl font-semibold text-fg-primary">{t.usage.title}</h2>
          <p className="mt-2 text-base text-fg-secondary">{t.usage.lead}</p>
          <p className="mt-2 text-sm text-fg-muted">{fill(t.usage.courses, { list: courseNames.join(", ") })}</p>
          {usage ? (
            <p className="mt-3 text-base font-medium text-fg-primary">
              {usage.capMicro === null ? fill(t.usage.usedNoCap, { spent: chf(usage.spentMicro) }) : fill(t.usage.used, { spent: chf(usage.spentMicro), cap: chf(usage.capMicro) })}
            </p>
          ) : (
            <p className="mt-3 text-sm text-fg-muted">{t.usage.tooFew}</p>
          )}
          <form action={setCap} className="mt-4 flex flex-wrap items-end gap-3">
            <label className="flex flex-col text-sm text-fg-secondary">
              {t.usage.capLabel}
              <input
                name="cap"
                inputMode="decimal"
                defaultValue={org.monthlyCapMicro === null ? "" : String(org.monthlyCapMicro / 1_000_000)}
                className="mt-1 min-h-11 rounded-control border border-border-strong bg-surface px-3 text-base text-fg-primary"
              />
            </label>
            <button type="submit" className={BUTTON}>
              {t.usage.save}
            </button>
          </form>
        </div>
      </Section>
      </div>

      {checkedCourses.length > 0 && (
      <div className={on("progress")}>
      <Section>
        <div className="max-w-measure" data-org-check>
          <h2 className="text-xl font-semibold text-fg-primary">{t.check}</h2>
          <p className="mt-2 text-sm text-fg-muted">{t.checkLead}</p>
          {checkedCourses.map(({ course, path }) => {
            const { figures } = checked.get(course)!;
            return (
              <div key={course} className="mt-4" data-org-check-course={course}>
                {org.courses.length > 1 && <h3 className="text-base font-semibold text-fg-primary">{nameOf(course)}</h3>}
                {figures.before || figures.after ? (
                  <ul className="mt-3 space-y-1 text-base text-fg-primary">
                    {figures.before && <li>{fill(t.before, { mean: tenths(figures.before.mean), n: String(figures.before.n) })}</li>}
                    {figures.after && <li>{fill(t.after, { mean: tenths(figures.after.mean), n: String(figures.after.n) })}</li>}
                    {figures.change && <li className="font-medium">{fill(t.change, { change: signed(figures.change.mean), n: String(figures.change.n) })}</li>}
                  </ul>
                ) : (
                  <p className="mt-3 text-base text-fg-secondary">{t.tooFew}</p>
                )}
                <CourseStartLink course={course} href={href(locale, path)} className={`${BUTTON} mt-4`}>
                  {t.openCheck}
                </CourseStartLink>
              </div>
            );
          })}
        </div>
      </Section>
      </div>
      )}

      <div className={on("team")}>
      <Section>
        <div className="max-w-measure" data-org-people>
          <h2 className="text-xl font-semibold text-fg-primary">{t.people}</h2>
          <ul className="mt-3 divide-y divide-border-subtle">
            {members.map((m) => {
              const status = checkedCourses
                .map(({ course }) => {
                  const d = checked.get(course)?.done.get(m.actorId);
                  const words = d?.after ? t.checkAfter : d?.before ? t.checkBefore : t.checkNone;
                  return checkedCourses.length > 1 ? `${nameOf(course)}: ${words}` : words;
                })
                .join(" · ");
              return (
                <li key={m.actorId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="mb-0 text-base font-medium text-fg-primary">
                      {m.displayName}
                      {m.role === "admin" && <span className="ml-2 text-sm font-normal text-fg-muted">{t.admin}</span>}
                    </p>
                    <p className="mb-0 text-sm text-fg-muted">
                      {fill(t.joinedOn, { date: formatDate(m.joinedAt, locale) })}
                      {m.role === "member" && status && ` · ${status}`}
                    </p>
                  </div>
                  {m.role === "member" && (
                    <form action={remove}>
                      <input type="hidden" name="actorId" value={m.actorId} />
                      <button type="submit" className={BUTTON}>
                        {t.remove}
                      </button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </Section>
      </div>

      <div className={on("team")}>
      <Section>
        <div className="max-w-measure" data-org-teams>
          <h2 className="text-xl font-semibold text-fg-primary">{t.teams}</h2>
          <p className="mt-2 text-base text-fg-secondary">{t.teamsLead}</p>
          {teams.length === 0 ? (
            <p className="mt-3 text-sm text-fg-muted">{t.noTeams}</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {teams.map((g) => (
                <li key={g.id}>
                  <a href={href(locale, `groups/${g.id}`)} className="text-base font-medium text-fg-primary underline">
                    {g.name}
                  </a>
                  <span className="ml-2 text-sm text-fg-muted">{fill(t.teamMembers, { n: String(g.members) })}</span>
                </li>
              ))}
            </ul>
          )}
          <form action={createTeam} className="mt-4 flex flex-wrap items-end gap-3">
            <label className="flex flex-col text-sm text-fg-secondary">
              {t.teamName}
              <input name="name" required maxLength={MAX_TEAM_NAME} className="mt-1 min-h-11 rounded-control border border-border-strong bg-surface px-3 text-base text-fg-primary" />
            </label>
            <button type="submit" className={PRIMARY}>
              {t.createTeam}
            </button>
          </form>
        </div>
      </Section>
      </div>
      <AppTabs
        label={t.eyebrow}
        items={[
          { href: at("team"), label: dict.phone.team, icon: "stammtisch", current: view === "team" },
          { href: at("progress"), label: dict.phone.progress, icon: "roadmap", current: view === "progress" },
          { href: at("invite"), label: dict.phone.invite, icon: "contribute", current: view === "invite" },
          { href: href(locale, "me"), label: dict.phone.me, icon: "about", current: false },
        ]}
      />
    </Shell>
  );
}
