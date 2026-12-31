import type { Metadata } from "next";
import { manageMetadata } from "@/lib/config/seo-manage";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { SITE_URL } from "@/lib/config/site";
import { ADMIN_LANGS, adminLang, isAdminLang } from "@/lib/i18n/admin-lang";
import { promoteWords } from "@/lib/i18n/dictionaries/promote";
import { LOCALE_NAMES } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { formatDate } from "@/lib/i18n/dates";
import { operatorWords, wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { CopyText } from "../copy-text";
import { BUTTON, Frame, PRIMARY } from "../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return manageMetadata((await params).locale);
}

/** Who can manage this product; invite and remove. Admins only. */
export default async function People({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ invite?: string; in?: string }> }) {
  const { locale } = await params;
  const { invite: fresh, in: asked } = await searchParams;
  const p = promoteWords(adminLang(locale));
  // The language the invited person reads the invitation in; not always the inviter's.
  const inviteIn = isAdminLang(asked) ? asked : adminLang(locale);
  const here = `/${locale}/manage/people`;
  const words = operatorWords(locale);
  const w = words.people;

  async function makeInvite(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    if (who?.role !== "admin") return;
    const { invite, isManagerRole, ManagerRefusal } = await import("@/lib/domain/admin/people");
    const role = form.get("role");
    if (!isManagerRole(role)) return;
    const { allow, accessGrant } = await import("@/lib/domain/limits");
    if (!(await allow(accessGrant, null, "invite", who.actorId)).allowed) return;
    // The package refuses by throwing; somebody who may not gets nothing, as before.
    const token = await invite(who, role, new Date()).catch((error: unknown) => {
      if (error instanceof ManagerRefusal) return null;
      throw error;
    });
    if (!token) return;
    // Shown once, on the next screen; only its hash is stored.
    redirect(`${here}?invite=${encodeURIComponent(token)}${isAdminLang(form.get("in")) ? `&in=${form.get("in")}` : ""}`);
  }

  async function cancelInvite(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    if (who?.role !== "admin") return;
    const { revoke, ManagerRefusal } = await import("@/lib/domain/admin/people");
    await revoke(who, String(form.get("id"))).catch((error: unknown) => {
      if (!(error instanceof ManagerRefusal)) throw error;
    });
    revalidatePath(here);
  }

  async function removeOne(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    if (who?.role !== "admin") return;
    const { remove, ManagerRefusal } = await import("@/lib/domain/admin/people");
    await remove(who, String(form.get("user"))).catch((error: unknown) => {
      if (!(error instanceof ManagerRefusal)) throw error;
    });
    revalidatePath(here);
  }

  return (
    <Frame locale={locale} current="people" lead={w.lead}>
      {async (who) => {
        const { managers, mayRemove, pendingInvites, recentEvents } = await import("@/lib/domain/admin/people");
        const [all, pending, events] = await Promise.all([managers().catch(() => []), pendingInvites(new Date()).catch(() => []), recentEvents(15).catch(() => [])]);
        return (
          <div className="max-w-measure">
            {fresh && (
              <div className="mb-8 rounded-control border border-border-strong p-4" data-people-invite>
                <p className="mb-0 font-medium text-fg-primary">{w.linkReady}</p>
                <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{w.linkOnce}</p>
                <CopyText text={fill(promoteWords(inviteIn).inviteMessage, { link: `${SITE_URL}/${inviteIn}/manage/join?t=${encodeURIComponent(fresh)}` })} words={words.copy} />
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
              <fieldset className="m-0 mt-4 flex flex-col gap-2 border-0 p-0" data-people-in>
                <legend className="mb-1 p-0 text-sm text-fg-secondary">{p.inviteIn}</legend>
                <div className="flex flex-wrap gap-x-6">
                  {ADMIN_LANGS.map((l) => (
                    <label key={l} className="flex min-h-11 items-center gap-3 text-fg-primary">
                      <input type="radio" name="in" value={l} defaultChecked={l === inviteIn} className="shrink-0" />
                      <span lang={l}>{LOCALE_NAMES[l]}</span>
                    </label>
                  ))}
                </div>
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
