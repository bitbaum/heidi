import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { SITE_URL } from "@/lib/config/site";
import { formatDate } from "@/lib/i18n/dates";
import { operatorWords, wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { CopyText } from "../copy-text";
import { BUTTON, Frame, PRIMARY } from "../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/** Who can manage this product; invite and remove. Admins only. */
export default async function People({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ invite?: string }> }) {
  const { locale } = await params;
  const fresh = (await searchParams).invite;
  const here = `/${locale}/manage/people`;
  const words = operatorWords(locale);
  const w = words.people;

  async function makeInvite(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    if (who?.role !== "admin") return;
    const { run } = await import("@/lib/db/run");
    const { invite, isManagerRole } = await import("@/lib/domain/admin/people");
    const role = form.get("role");
    if (!isManagerRole(role)) return;
    const { allow, accessGrant } = await import("@/lib/domain/limits");
    if (!(await allow(accessGrant, null, "invite", who.actorId)).allowed) return;
    const token = await invite(run, role, who.userId, new Date());
    // Shown once, on the next screen; only its hash is stored.
    redirect(`${here}?invite=${encodeURIComponent(token)}`);
  }

  async function cancelInvite(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    if (who?.role !== "admin") return;
    const { run } = await import("@/lib/db/run");
    const { revoke } = await import("@/lib/domain/admin/people");
    await revoke(run, String(form.get("id")), who.userId);
    revalidatePath(here);
  }

  async function removeOne(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    if (who?.role !== "admin") return;
    const { run } = await import("@/lib/db/run");
    const { remove } = await import("@/lib/domain/admin/people");
    await remove(run, who, String(form.get("user")));
    revalidatePath(here);
  }

  return (
    <Frame locale={locale} current="people" lead={w.lead}>
      {async (who) => {
        const { run } = await import("@/lib/db/run");
        const { managers, mayRemove, pendingInvites, recentEvents } = await import("@/lib/domain/admin/people");
        const [all, pending, events] = await Promise.all([managers(run).catch(() => []), pendingInvites(run, new Date()).catch(() => []), recentEvents(run, 15).catch(() => [])]);
        return (
          <div className="max-w-measure">
            {fresh && (
              <div className="mb-8 rounded-control border border-border-strong p-4" data-people-invite>
                <p className="mb-0 font-medium text-fg-primary">{w.linkReady}</p>
                <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{w.linkOnce}</p>
                <CopyText text={`${SITE_URL}/${locale}/manage/join?t=${encodeURIComponent(fresh)}`} words={words.copy} />
              </div>
            )}
            <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" data-people>
              {all.map((m) => {
                const name = m.name || (m.email && !m.email.endsWith(".invalid") ? m.email : w.orangecat);
                return (
                  <li key={m.userId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="mb-0 wrap-anywhere font-medium text-fg-primary">
                        {name}
                        {m.userId === who.userId ? ` ${w.you}` : ""}
                      </p>
                      <p className="mb-0 text-sm text-fg-secondary">{w.roles[m.role]}</p>
                    </div>
                    {mayRemove(who, m, all) && (
                      <form action={removeOne}>
                        <input type="hidden" name="user" value={m.userId} />
                        <button type="submit" className={BUTTON} aria-label={w.removeWho(name)}>{w.remove}</button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
            <form action={makeInvite} className="mt-8" data-people-form>
              <h2 className="kicker">{w.invite}</h2>
              <fieldset className="m-0 mt-2 flex flex-col gap-2 border-0 p-0">
                <legend className="mb-1 p-0 text-sm text-fg-secondary">{w.roleLegend}</legend>
                {(["staff", "admin"] as const).map((role) => (
                  <label key={role} className="flex min-h-11 items-center gap-3 text-fg-primary">
                    <input type="radio" name="role" value={role} defaultChecked={role === "staff"} className="shrink-0" />
                    <span className="min-w-0">{w.roles[role]}</span>
                  </label>
                ))}
              </fieldset>
              <button type="submit" className={`${PRIMARY} mt-3`}>{w.makeLink}</button>
            </form>
            {pending.length > 0 && (
              <div className="mt-8" data-people-pending>
                <h2 className="kicker">{w.pending}</h2>
                <ul className="m-0 mt-2 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {pending.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <p className="mb-0 min-w-0 text-sm text-fg-primary">{w.pendingUntil(w.roleName[p.role], formatDate(p.expiresAt, wordsLocale(locale)))}</p>
                      <form action={cancelInvite}>
                        <input type="hidden" name="id" value={p.id} />
                        <button type="submit" className={BUTTON}>{w.withdraw}</button>
                      </form>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {events.length > 0 && (
              <details className="mt-10" data-people-history>
                <summary className="cursor-pointer text-sm font-medium text-fg-primary underline underline-offset-4">{w.history}</summary>
                <ul className="m-0 mt-2 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {events.map((e) => (
                    <li key={e.id} className="py-2 text-sm">
                      <p className="mb-0 wrap-anywhere text-fg-primary">{w.event[e.action](e.actorName ?? w.somebody, e.targetName ?? w.somebody)}</p>
                      <p className="mb-0 text-fg-muted">{formatDate(e.at, wordsLocale(locale))}</p>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        );
      }}
    </Frame>
  );
}
