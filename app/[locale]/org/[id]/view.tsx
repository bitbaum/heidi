import { notFound, redirect } from "next/navigation";
import { authEnabled } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { ASSISTANT_NAME, CONTACT_EMAIL, SITE_URL } from "@/lib/config/site";
import { isUuid } from "@/lib/http/ids";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { courseById } from "@/lib/course/registry";
import { pilotStanding } from "@/lib/domain/orgs/lead-mails";
import { capFor } from "@/lib/domain/orgs/self-start";
import { PILOT_WORDS } from "@/lib/config/pilot-words";
import { sectorLocale } from "@/lib/config/sectors";
import { orgStarts } from "@/lib/domain/orgs/start";
import { CheckFigures, LeadNow } from "../../_components/organisations/lead-now";
import { CopyText } from "../../manage/copy-text";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { AppTabs } from "../../_components/shell/phone-frame";

const BUTTON = "inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised";
const FOLD = "inline-flex min-h-11 cursor-pointer items-center text-sm text-link underline underline-offset-4 hover:text-accent";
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
 * FIRST, WHAT THE PILOT NEEDS NOW (`LeadNow`): it opened on a settings page,
 * AI costs above the results, and never said what to do next. Things that
 * take something away (a person's seat, the link in use) ask first.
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
    const { caller } = await import("@/lib/domain/admin/access");
    // Whoever opened a pilot by themselves cannot raise what it may cost (`self-start.ts`); the owner can.
    await store.setCap(id, capFor(cap, ok.org, (await caller().catch(() => null))?.role === "admin"));
    redirect(here);
  }

  async function setLeadMails(form: FormData) {
    "use server";
    const ok = await allowed(id);
    if (!ok) return;
    const { orgs: store } = await import("@/lib/domain/orgs/store");
    await store.setLeadMails(id, form.get("on") === "1");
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
  const [members, teams, checked, usage, ends] = await Promise.all([orgs.members(org.id), orgs.teams(org.id), orgs.checks(org), orgs.usage(org).catch(() => null), orgs.seatEnds(org.id)]);
  const chf = (micro: number) => new Intl.NumberFormat(LOCALE_TAGS[locale], { style: "currency", currency: "CHF" }).format(micro / 1_000_000);
  const nameOf = (c: string) => {
    const course = courseById(c);
    return course ? (course.names[locale] ?? course.names.en).name : c;
  };
  const courseNames = org.courses.map(nameOf);
  // The courses that have this sector's check; the others are taught and not measured (`orgStarts`).
  const checkedCourses = orgStarts(org).filter((start) => start.check);
  const now = pilotStanding(org, members, checked);
  const sector = dict.situations.domains[org.sector as keyof typeof dict.situations.domains]?.title;
  const joinUrl = `${SITE_URL}/${locale}/org/join/${org.joinToken}`;
  const w = orgWords(locale);
  const mails = PILOT_WORDS[sectorLocale(locale)].lead;
  const firstEnd = [...ends.values()].sort((a, b) => a.getTime() - b.getTime())[0];
  const day = (iso: string) => formatDate(iso, locale);
  const tenths = (x: number) => new Intl.NumberFormat(LOCALE_TAGS[locale], { maximumFractionDigits: 1 }).format(x);
  const signed = (x: number) => `${x > 0 ? "+" : ""}${tenths(x)}`;

  return (
    <Shell>
      <PageHeader eyebrow={sector ?? t.eyebrow} title={org.name} />

      <div className={on("team")}>
        <div className="py-6 md:py-12">
          <LeadNow
            data={{
              ...now,
              seats: org.seats,
              ends: firstEnd?.toISOString() ?? null,
              joinUrl,
              courseUrl: `${SITE_URL}/${locale}/me/course/${org.id}`,
              contact: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${ASSISTANT_NAME}: ${org.name}`)}`,
            }}
            w={w.lead}
            dict={dict}
            date={day}
          >
            <a href={href(locale, "organisations/demo")} className="inline-flex min-h-11 items-center self-start text-link underline underline-offset-4 hover:text-accent">
              {w.lead.example}
            </a>
          </LeadNow>
        </div>
      </div>

      <div className={on("invite")}>
      <Section>
        <div className="max-w-measure" data-org-join>
          <h2 className="text-xl font-semibold text-fg-primary">{t.joinLink}</h2>
          <p className="mt-2 text-base text-fg-secondary">{fill(t.joinLinkLead, { days: String(org.passDays) })}</p>
          <CopyText text={joinUrl} words={{ copy: dict.play.copy, copied: dict.play.copied }} />
          <p className="mb-0 mt-6 text-sm font-medium text-fg-primary">{w.lead.message}</p>
          <CopyText text={fill(w.lead.inviteText, { link: joinUrl })} words={{ copy: w.lead.copy, copied: dict.play.copied }} />
          <details className="mt-4">
            <summary className={FOLD}>{t.newLink}</summary>
            <p className="mb-0 mt-1 text-sm text-fg-secondary">{w.lead.renew}</p>
            <form action={rotate} className="mt-3">
              <button type="submit" className={BUTTON}>
                {t.newLink}
              </button>
            </form>
          </details>
        </div>
      </Section>
      </div>

      {checkedCourses.length > 0 && (
      <div className={on("progress")}>
      <Section>
        <div className="max-w-measure" data-org-check>
          <h2 className="text-xl font-semibold text-fg-primary">{t.check}</h2>
          <p className="mt-2 text-sm text-fg-muted">{t.checkLead}</p>
          {checkedCourses.map(({ course }) => {
            const { figures } = checked.get(course)!;
            return (
              <div key={course} className="mt-4" data-org-check-course={course}>
                {org.courses.length > 1 && <h3 className="text-base font-semibold text-fg-primary">{nameOf(course)}</h3>}
                <CheckFigures figures={figures} t={t} number={tenths} signed={signed} />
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
                    <details>
                      <summary className={FOLD}>{w.lead.really}</summary>
                      <p className="mb-0 mt-1 max-w-xs text-sm text-fg-secondary">{fill(w.lead.reallyBody, { name: m.displayName })}</p>
                      <form action={remove} className="mt-2">
                        <input type="hidden" name="actorId" value={m.actorId} />
                        <button type="submit" className={BUTTON}>
                          {t.remove}
                        </button>
                      </form>
                    </details>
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
            <button type="submit" className={BUTTON}>
              {t.createTeam}
            </button>
          </form>
        </div>
      </Section>
      </div>
      <div className={on("progress")}>
      <Section>
        <details className="max-w-measure" data-org-usage>
          <summary className={FOLD}>{w.lead.settings}: {t.usage.title}</summary>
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
        </details>
      </Section>
      </div>

      {org.fromRequest && (
        <div className={on("team")}>
          <form action={setLeadMails} lang={sectorLocale(locale)} className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-8 pt-4 text-sm text-fg-secondary" data-lead-mails={org.leadMails ? "on" : "off"}>
            <input type="hidden" name="on" value={org.leadMails ? "0" : "1"} />
            <span>{org.leadMails ? mails.settingOn : mails.settingOff}</span>
            <button type="submit" className="min-h-11 text-link underline underline-offset-4 hover:text-accent">{org.leadMails ? mails.turnOff : mails.turnOn}</button>
          </form>
        </div>
      )}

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
