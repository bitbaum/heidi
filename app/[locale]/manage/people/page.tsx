import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { SITE_URL } from "@/lib/config/site";
import { formatDate } from "@/lib/i18n/dates";
import { CopyText } from "../copy-text";
import { BUTTON, Frame, PRIMARY } from "../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

const ROLE_WORDS = { admin: "Admin: everything, including people and money", staff: "Staff: inbox, quality and health" } as const;

/** Who can manage this product; invite and remove. Admins only. */
export default async function People({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ invite?: string }> }) {
  const { locale } = await params;
  const fresh = (await searchParams).invite;
  const here = `/${locale}/manage/people`;

  async function makeInvite(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    if (who?.role !== "admin") return;
    const { run } = await import("@/lib/db/run");
    const { invite, isManagerRole } = await import("@/lib/domain/admin/people");
    const role = form.get("role");
    if (!isManagerRole(role)) return;
    const token = await invite(run, role, who.actorId, new Date());
    // Shown once, on the next screen; only its hash is stored.
    redirect(`${here}?invite=${encodeURIComponent(token)}`);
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
    <Frame locale={locale} current="people" lead="Who can manage Heidi. Invite somebody with a link; it works once, for a week.">
      {async (who) => {
        const { run } = await import("@/lib/db/run");
        const { managers, mayRemove, pendingInvites } = await import("@/lib/domain/admin/people");
        const [all, pending] = await Promise.all([managers(run).catch(() => []), pendingInvites(run, new Date()).catch(() => [])]);
        return (
          <div className="max-w-measure">
            {fresh && (
              <div className="mb-8 rounded-control border border-border-strong p-4" data-people-invite>
                <p className="mb-0 font-medium text-fg-primary">Send this link to the person. It is shown only now.</p>
                <CopyText text={`${SITE_URL}/${locale}/manage/join?t=${encodeURIComponent(fresh)}`} />
              </div>
            )}
            <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" data-people>
              {all.map((m) => (
                <li key={m.userId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="mb-0 wrap-anywhere font-medium text-fg-primary">
                      {m.name || (m.email && !m.email.endsWith(".invalid") ? m.email : "Signed in with OrangeCat")}
                      {m.userId === who.userId ? " (you)" : ""}
                    </p>
                    <p className="mb-0 text-sm text-fg-secondary">{m.role === "admin" ? "Admin" : "Staff"}</p>
                  </div>
                  {mayRemove(who, m, all) && (
                    <form action={removeOne}>
                      <input type="hidden" name="user" value={m.userId} />
                      <button type="submit" className={BUTTON}>Remove</button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
            <form action={makeInvite} className="mt-8" data-people-form>
              <h2 className="kicker">Invite somebody</h2>
              <fieldset className="m-0 mt-2 flex flex-col gap-2 border-0 p-0">
                <legend className="sr-only">Role</legend>
                {(["staff", "admin"] as const).map((role) => (
                  <label key={role} className="flex min-h-11 items-center gap-3 text-fg-primary">
                    <input type="radio" name="role" value={role} defaultChecked={role === "staff"} />
                    {ROLE_WORDS[role]}
                  </label>
                ))}
              </fieldset>
              <button type="submit" className={`${PRIMARY} mt-3`}>Make an invitation link</button>
            </form>
            {pending.length > 0 && (
              <p className="mt-6 text-sm text-fg-secondary" data-people-pending>
                {pending.length} {pending.length === 1 ? "invitation" : "invitations"} not used yet; the newest ends {formatDate(pending[0]!.expiresAt, "en")}.
              </p>
            )}
          </div>
        );
      }}
    </Frame>
  );
}
