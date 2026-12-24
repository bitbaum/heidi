import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { SITE_URL } from "@/lib/config/site";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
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
export default async function Orgs({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ admin?: string }> }) {
  const { locale } = await params;
  const fresh = (await searchParams).admin;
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
    const { adminToken } = await orgs.create({ ...wanted, createdBy: who.actorId });
    redirect(`${here}?admin=${encodeURIComponent(adminToken)}`);
  }

  return (
    <Frame locale={locale} current="orgs" lead={w.lead}>
      {async () => {
        const { orgs } = await import("@/lib/domain/orgs/store");
        const all = await orgs.list().catch(() => []);
        return (
          <div className="max-w-measure">
            {fresh && (
              <div className="mb-8 rounded-control border border-border-strong p-4" data-orgs-admin-link>
                <p className="mb-0 font-medium text-fg-primary">{w.adminReady}</p>
                <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{w.adminOnce}</p>
                <CopyText text={`${SITE_URL}/${locale}/org/admin/${encodeURIComponent(fresh)}`} words={words.copy} />
              </div>
            )}
            {all.length === 0 ? (
              <p className="text-fg-secondary">{w.none}</p>
            ) : (
              <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" data-orgs>
                {all.map((org) => (
                  <li key={org.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="mb-0 wrap-anywhere font-medium text-fg-primary">{org.name}</p>
                      <p className="mb-0 text-sm text-fg-secondary">
                        {sectorName(org.sector)} · {w.taken(org.taken, org.seats)} · {w.days(org.passDays)}
                        {org.hasAdmin ? "" : ` · ${w.noAdmin}`}
                      </p>
                      <p className="mb-0 text-sm text-fg-secondary">{org.courses.map(nameOf).join(", ")}</p>
                    </div>
                    <a href={`/${locale}/org/${org.id}`} className={BUTTON}>
                      {w.open}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <form action={create} className="mt-8 flex flex-col gap-4" data-orgs-form>
              <label className="flex flex-col gap-1 text-sm text-fg-secondary">
                {w.name}
                <input name="name" required minLength={2} maxLength={80} className={FIELD} />
              </label>
              <label className="flex flex-col gap-1 text-sm text-fg-secondary">
                {w.sector}
                <select name="sector" defaultValue="care" className={FIELD}>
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
                <input name="seats" type="number" required min={1} max={500} defaultValue={12} className={FIELD} />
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
