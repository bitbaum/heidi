import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { SITE_URL } from "@/lib/config/site";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { formatDate } from "@/lib/i18n/dates";
import { isUuid } from "@/lib/http/ids";
import { LEAD_LETTER, operatorWords, wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { SITUATIONS } from "@/lib/situations/active";
import { COURSES, DEFAULT_COURSE, courseById, offered } from "@/lib/course/registry";
import { courseName } from "@/lib/course/choice";
import { CopyText } from "../copy-text";
import { BUTTON, Frame, PRIMARY } from "../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

const FIELD = "min-h-11 w-full rounded-control border border-border-strong bg-surface-base px-3 text-base text-fg-primary";

/**
 * Organisations as customers (`lib/domain/orgs/store.ts`). Admins only.
 * Adding one shows its admin link once, on the next screen; only its hash is
 * stored, as for the managers' invitation links.
 */
export default async function Orgs({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ admin?: string; org?: string; from?: string; extended?: string; seats?: string }> }) {
  const { locale } = await params;
  const query = await searchParams;
  const fresh = query.admin;
  const here = `/${locale}/manage/orgs`;
  const words = operatorWords(locale);
  const w = words.orgs;
  const dict = getDictionary(isLocale(locale) ? locale : DEFAULT_LOCALE);
  const sectorName = (id: string) => dict.situations.domains[id as keyof typeof dict.situations.domains]?.title ?? id;
  const sectors = SITUATIONS.map((pack) => pack.id);
  const nameOf = (id: string) => {
    const course = courseById(id);
    return course ? courseName(course, locale) : id;
  };

  async function create(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    if (who?.role !== "admin") return;
    const { orgs, readNewOrg } = await import("@/lib/domain/orgs/store");
    const wanted = readNewOrg({ ...Object.fromEntries(form.entries()), courses: form.getAll("courses") }, SITUATIONS.map((pack) => pack.id));
    if (!wanted) return;
    const from = String(form.get("from") ?? "");
    const { org, adminToken } = await orgs.create({ ...wanted, createdBy: who.actorId, ...(isUuid(from) ? { requestId: from } : {}) });
    redirect(`${here}?admin=${encodeURIComponent(adminToken)}&org=${org.id}${from ? `&from=${encodeURIComponent(from)}` : ""}`);
  }

  /** After the pilot, or when they pay: more days for everybody in it (`orgs.extend`). */
  async function extend(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    if ((await caller())?.role !== "admin") return;
    const { orgs } = await import("@/lib/domain/orgs/store");
    const id = String(form.get("id") ?? "");
    if (!isUuid(id)) return;
    const given = await orgs.extend(id, Number(form.get("days")), String(form.get("key") ?? ""));
    redirect(`${here}?extended=${given}&org=${id}`);
  }

  /** Nobody else joins, no more mails; or open again. */
  async function setStopped(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    if ((await caller())?.role !== "admin") return;
    const { orgs } = await import("@/lib/domain/orgs/store");
    const id = String(form.get("id") ?? "");
    if (!isUuid(id)) return;
    await orgs.setStopped(id, form.get("stop") === "1");
    redirect(here);
  }

  async function setSeats(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    if ((await caller())?.role !== "admin") return;
    const { orgs } = await import("@/lib/domain/orgs/store");
    const id = String(form.get("id") ?? "");
    if (!isUuid(id)) return;
    const saved = await orgs.setSeats(id, Number(form.get("seats")));
    redirect(`${here}?seats=${saved ? "saved" : "refused"}&org=${id}`);
  }

  return (
    <Frame locale={locale} current="orgs" lead={w.lead}>
      {async () => {
        const { orgs } = await import("@/lib/domain/orgs/store");
        const { run } = await import("@/lib/db/run");
        const { orgRequestById } = await import("@/lib/domain/orgs/request");
        const { pilotsOverview } = await import("@/lib/domain/orgs/pilots");
        const { pilotFunnel } = await import("@/lib/domain/orgs/pilot-funnel");
        const [funnel, pilots, request] = await Promise.all([pilotFunnel(run).catch(() => null), pilotsOverview(orgs, run).catch(() => []), query.from ? orgRequestById(run, query.from).catch(() => null) : null]);
        const all = pilots.map((p) => p.org);
        const ends = new Map(await Promise.all(all.map(async (org) => [org.id, [...(await orgs.seatEnds(org.id)).values()].sort((a, b) => a.getTime() - b.getTime())[0] ?? null] as const)));
        const made = fresh ? all.find((org) => org.id === query.org) : undefined;
        const adminUrl = fresh ? `${SITE_URL}/${request?.locale ?? locale}/org/admin/${encodeURIComponent(fresh)}` : "";
        // What the request says, where the form has a field for it: the area if it is one with situations of its own, and a number if they wrote one.
        const asked = !fresh && request ? request : null;
        const people = Number(/\d+/.exec(asked?.people ?? "")?.[0] ?? NaN);
        return (
          <div className="max-w-measure">
            {fresh && (
              <div className="mb-8 rounded-control border border-border-strong p-4" data-orgs-admin-link>
                <p className="mb-0 font-medium text-fg-primary">{w.adminReady}</p>
                <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{w.adminOnce}</p>
                <CopyText text={adminUrl} words={words.copy} />
                {made && (
                  <>
                    <p className="mb-0 mt-6 font-medium text-fg-primary">{w.letter}</p>
                    <CopyText text={LEAD_LETTER[wordsLocale(request?.locale ?? locale)](request?.name ?? "", made.name, adminUrl, made.passDays)} words={words.copy} />
                  </>
                )}
              </div>
            )}
            {query.extended !== undefined && (
              <p role="status" className="mb-6 font-medium text-fg-primary" data-orgs-extended>{Number(query.extended) > 0 ? w.extended(Number(query.extended)) : w.notExtended}</p>
            )}
            {query.seats && (
              <p role="status" className="mb-6 font-medium text-fg-primary">{query.seats === "saved" ? w.seatsSaved : w.seatsRefused}</p>
            )}
            {funnel && funnel.asked > 0 && (
              <section className="mb-8" data-pilot-funnel>
                <h2 className="m-0 font-heading text-lg font-semibold text-fg-primary">{w.page.funnel}</h2>
                <ol className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
                  {(["asked", "opened", "joined", "number", "result", "goOn"] as const).map((step) => (
                    <li key={step} className="flex items-center gap-3 text-base text-fg-primary">
                      <span className="w-1/2 shrink-0">{w.page.steps[step]}</span>
                      <span aria-hidden="true" className="h-3 min-w-0 flex-1 bg-surface-raised"><span className="block h-full bg-action" style={{ width: `${(100 * funnel[step]) / funnel.asked}%` }} /></span>
                      <span className="w-8 shrink-0 text-right font-semibold tabular-nums">{funnel[step]}</span>
                    </li>
                  ))}
                </ol>
                <p className="mb-0 mt-3 text-sm text-fg-secondary">{funnel.daysToNumber === null ? w.page.noDays : w.page.days(funnel.daysToNumber)}</p>
              </section>
            )}
            <p className="mb-6">
              <a href={`/${locale}/organisations/demo`} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">{w.example} →</a>
            </p>
            {all.length === 0 ? (
              <p className="text-fg-secondary">{w.none}</p>
            ) : (
              <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" data-orgs>
                {pilots.map(({ org, stage, waiting }) => (
                  <li key={org.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="mb-0 wrap-anywhere font-medium text-fg-primary">{org.name}</p>
                      <p className="mb-0 text-sm font-medium text-fg-primary" data-orgs-stage={stage}>{waiting ? w.page.waits : w.page.stage[stage]}</p>
                      <p className="mb-0 text-sm text-fg-secondary">
                        {sectorName(org.sector)} · {w.taken(org.taken, org.seats)} · {w.days(org.passDays)}
                        {org.selfStarted ? ` · ${w.self}` : ""}
                        {org.stopped ? ` · ${w.stopped}` : ""}
                      </p>
                      <p className="mb-0 text-sm text-fg-secondary">{org.courses.map(nameOf).join(", ")}</p>
                      {ends.get(org.id) && <p className="mb-0 text-sm text-fg-secondary">{w.ends(formatDate(ends.get(org.id)!.toISOString(), wordsLocale(locale)))}</p>}
                    </div>
                    <a href={`/${locale}/manage/orgs/${org.id}`} className={BUTTON}>
                      {w.open}
                    </a>
                    <details className="w-full">
                      <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary">{w.change}</summary>
                      <form action={extend} className="mt-2 flex flex-wrap items-end gap-3" data-orgs-extend>
                        <input type="hidden" name="id" value={org.id} />
                        {/* New with every page shown: the same form sent twice gives the days once. */}
                        <input type="hidden" name="key" value={randomUUID()} />
                        <label className="flex flex-col gap-1 text-sm text-fg-secondary">
                          {w.extendDays}
                          <input name="days" type="number" required min={7} max={400} defaultValue={30} className={FIELD} />
                        </label>
                        <button type="submit" className={BUTTON}>{w.extend}</button>
                      </form>
                      <p className="mb-0 mt-2 text-sm text-fg-muted">{w.extendHint}</p>
                      <form action={setSeats} className="mt-4 flex flex-wrap items-end gap-3">
                        <input type="hidden" name="id" value={org.id} />
                        <label className="flex flex-col gap-1 text-sm text-fg-secondary">
                          {w.seats}
                          <input name="seats" type="number" required min={Math.max(1, org.taken)} max={500} defaultValue={org.seats} className={FIELD} />
                        </label>
                        <button type="submit" className={BUTTON}>{w.seatsSave}</button>
                      </form>
                      <form action={setStopped} className="mt-4" data-orgs-stop>
                        <input type="hidden" name="id" value={org.id} />
                        <input type="hidden" name="stop" value={org.stopped ? "0" : "1"} />
                        <button type="submit" className={BUTTON}>{org.stopped ? w.resume : w.stop}</button>
                      </form>
                      {!org.stopped && <p className="mb-0 mt-2 text-sm text-fg-muted">{w.stopHint}</p>}
                    </details>
                  </li>
                ))}
              </ul>
            )}
            <form id="new" key={asked?.id ?? "new"} action={create} className="mt-8 flex scroll-mt-anchor flex-col gap-4" data-orgs-form>
              {asked && (
                <p className="mb-0 text-fg-primary" data-orgs-from>
                  {w.from(asked.organisation)} {asked.people ? w.asked(asked.people) : ""}
                </p>
              )}
              <input type="hidden" name="from" value={asked?.id ?? ""} />
              <label className="flex flex-col gap-1 text-sm text-fg-secondary">
                {w.name}
                <input name="name" required minLength={2} maxLength={80} defaultValue={asked?.organisation.slice(0, 80) ?? ""} className={FIELD} />
              </label>
              <label className="flex flex-col gap-1 text-sm text-fg-secondary">
                {w.sector}
                <select name="sector" defaultValue={asked ? (sectors.find((id) => id === asked.sector) ?? "everyday") : "care"} className={FIELD}>
                  {sectors.map((id) => (
                    <option key={id} value={id}>
                      {sectorName(id)}
                    </option>
                  ))}
                </select>
              </label>
              <fieldset className="m-0 flex flex-col gap-1 border-0 p-0 text-sm text-fg-secondary" data-orgs-courses>
                <legend className="p-0">{w.courses}</legend>
                {COURSES.filter(offered).map((course) => (
                  <label key={course.id} className="flex min-h-11 items-center gap-3 text-base text-fg-primary">
                    <input type="checkbox" name="courses" value={course.id} defaultChecked={course.id === DEFAULT_COURSE.id} className="size-5" />
                    {nameOf(course.id)}
                  </label>
                ))}
              </fieldset>
              <label className="flex flex-col gap-1 text-sm text-fg-secondary">
                {w.seats}
                <input name="seats" type="number" required min={1} max={500} defaultValue={people >= 1 && people <= 500 ? people : 12} className={FIELD} />
              </label>
              <label className="flex flex-col gap-1 text-sm text-fg-secondary">
                {w.passDays}
                <input name="passDays" type="number" required min={7} max={400} defaultValue={42} className={FIELD} />
              </label>
              <button type="submit" className={`${PRIMARY} self-start`}>
                {w.create}
              </button>
            </form>
          </div>
        );
      }}
    </Frame>
  );
}
